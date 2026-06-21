import { NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

function makeService(mocks: {
  providerFindUnique?: jest.Mock;
  providerUpdate?: jest.Mock;
  userFindMany?: jest.Mock;
}) {
  const prisma = {
    user: { findMany: mocks.userFindMany ?? jest.fn() },
    providerProfile: {
      findUnique: mocks.providerFindUnique ?? jest.fn(),
      update: mocks.providerUpdate ?? jest.fn(),
    },
  } as unknown as PrismaService;
  const log = jest.fn();
  const audit = { log } as unknown as AuditService;
  return { service: new AdminService(prisma, audit), log };
}

const providerRow = {
  id: 'p1',
  userId: 'u1',
  user: { email: 'pro@example.com' },
  displayName: 'Pro One',
  avgRating: { toString: () => '4.50' }, // Prisma Decimal-ish
  totalJobs: 3,
  serviceRadiusKm: 10,
  isAvailable: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

describe('AdminService', () => {
  describe('listUsers', () => {
    it('maps onboardedAt to onboardingComplete and serialises dates', async () => {
      const { service } = makeService({
        userFindMany: jest.fn().mockResolvedValue([
          {
            id: 'u1',
            email: 'a@example.com',
            name: 'A',
            role: 'SEEKER',
            onboardedAt: null,
            twoFactorEnabled: false,
            createdAt: new Date('2026-01-02T00:00:00Z'),
          },
          {
            id: 'u2',
            email: 'b@example.com',
            name: 'B',
            role: 'PROVIDER',
            onboardedAt: new Date('2026-01-03T00:00:00Z'),
            twoFactorEnabled: true,
            createdAt: new Date('2026-01-04T00:00:00Z'),
          },
        ]),
      });
      const users = await service.listUsers();
      expect(users[0].onboardingComplete).toBe(false);
      expect(users[1].onboardingComplete).toBe(true);
      expect(users[1].createdAt).toBe('2026-01-04T00:00:00.000Z');
    });
  });

  describe('setProviderAvailability', () => {
    it('throws NotFound when the provider does not exist', async () => {
      const { service } = makeService({
        providerFindUnique: jest.fn().mockResolvedValue(null),
      });
      await expect(
        service.setProviderAvailability('admin', 'missing', false),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('updates availability and writes an audit log', async () => {
      const update = jest
        .fn()
        .mockResolvedValue({ ...providerRow, isAvailable: false });
      const { service, log } = makeService({
        providerFindUnique: jest.fn().mockResolvedValue({ id: 'p1' }),
        providerUpdate: update,
      });
      const result = await service.setProviderAvailability(
        'admin',
        'p1',
        false,
      );
      expect(result.isAvailable).toBe(false);
      expect(result.avgRating).toBe(4.5);
      expect(update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'p1' },
          data: { isAvailable: false },
        }),
      );
      expect(log).toHaveBeenCalledWith(
        'admin',
        'PROVIDER_AVAILABILITY_SET',
        'ProviderProfile',
        'p1',
        { isAvailable: false },
      );
    });
  });
});
