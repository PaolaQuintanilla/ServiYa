import { NotFoundException } from '@nestjs/common';
import { ProvidersService } from './providers.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProvidersRepository } from './providers.repository';

function makeService(opts: { findUnique?: jest.Mock; search?: jest.Mock }) {
  const prisma = {
    providerProfile: { findUnique: opts.findUnique ?? jest.fn() },
  } as unknown as PrismaService;
  const repo = {
    search: opts.search ?? jest.fn(),
  } as unknown as ProvidersRepository;
  return { service: new ProvidersService(prisma, repo), prisma, repo };
}

describe('ProvidersService', () => {
  describe('search', () => {
    it('wraps repository results with pagination metadata', async () => {
      const search = jest.fn().mockResolvedValue({
        items: [{ id: 'a', distanceKm: 1 }],
        total: 5,
      });
      const { service } = makeService({ search });

      const result = await service.search({
        lat: 40,
        lng: -74,
        radiusKm: 10,
        page: 2,
        pageSize: 20,
      });

      expect(search).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        items: [{ id: 'a', distanceKm: 1 }],
        total: 5,
        page: 2,
        pageSize: 20,
      });
    });
  });

  describe('findById', () => {
    it('throws NotFoundException when the provider is missing', async () => {
      const findUnique = jest.fn().mockResolvedValue(null);
      const { service } = makeService({ findUnique });

      await expect(service.findById('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('coerces Decimal fields to numbers and maps services', async () => {
      const findUnique = jest.fn().mockResolvedValue({
        id: 'p1',
        displayName: 'Ana',
        bio: 'bio',
        avgRating: { toString: () => '4.90' }, // Prisma.Decimal-like
        totalJobs: 10,
        serviceRadiusKm: 15,
        isAvailable: true,
        lat: 40.7,
        lng: -74,
        services: [
          {
            id: 's1',
            categoryId: 'c1',
            title: 'Cleaning',
            description: 'desc',
            priceType: 'HOURLY',
            priceAmount: { toString: () => '35' },
            currency: 'USD',
            isActive: true,
          },
          {
            id: 's2',
            categoryId: 'c1',
            title: 'Quote job',
            description: '',
            priceType: 'QUOTE',
            priceAmount: null,
            currency: 'USD',
            isActive: true,
          },
        ],
      });
      const { service } = makeService({ findUnique });

      const result = await service.findById('p1');

      expect(result.avgRating).toBe(4.9);
      expect(typeof result.avgRating).toBe('number');
      expect(result.services[0].priceAmount).toBe(35);
      expect(result.services[1].priceAmount).toBeNull();
    });
  });
});

describe('ProvidersService onboarding ownership', () => {
  function makeOwnershipService(parts: {
    profile?: { id: string } | null;
    ownedService?: { id: string } | null;
  }) {
    const prisma = {
      providerProfile: {
        findUnique: jest.fn().mockResolvedValue(parts.profile ?? null),
      },
      providerService: {
        findFirst: jest.fn().mockResolvedValue(parts.ownedService ?? null),
        update: jest.fn(),
        delete: jest.fn(),
      },
    } as unknown as PrismaService;
    const repo = {} as unknown as ProvidersRepository;
    return new ProvidersService(prisma, repo);
  }

  it('addService rejects when the caller has no profile', async () => {
    const service = makeOwnershipService({ profile: null });
    await expect(
      service.addService('u1', {
        categoryId: 'c1',
        title: 'x',
        description: '',
        priceType: 'QUOTE',
        priceAmount: null,
        currency: 'USD',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updateService rejects a service the caller does not own', async () => {
    const service = makeOwnershipService({
      profile: { id: 'p1' },
      ownedService: null,
    });
    await expect(
      service.updateService('u1', 'someones-service', { title: 'hax' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deleteService rejects a service the caller does not own', async () => {
    const service = makeOwnershipService({
      profile: { id: 'p1' },
      ownedService: null,
    });
    await expect(
      service.deleteService('u1', 'someones-service'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
