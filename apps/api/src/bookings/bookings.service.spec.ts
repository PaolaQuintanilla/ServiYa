import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

function makePrisma(mocks: {
  serviceFindFirst?: jest.Mock;
  bookingFindUnique?: jest.Mock;
  bookingUpdate?: jest.Mock;
  profileFindFirst?: jest.Mock;
}) {
  const prisma = {
    providerService: { findFirst: mocks.serviceFindFirst ?? jest.fn() },
    providerProfile: { findFirst: mocks.profileFindFirst ?? jest.fn() },
    booking: {
      findUnique: mocks.bookingFindUnique ?? jest.fn(),
      update: mocks.bookingUpdate ?? jest.fn(),
    },
  } as unknown as PrismaService;
  // Run transaction callbacks against the same mock client.
  (prisma as unknown as { $transaction: unknown }).$transaction = (
    cb: (tx: PrismaService) => unknown,
  ) => cb(prisma);
  const audit = { log: jest.fn() } as unknown as AuditService;
  return new BookingsService(prisma, audit);
}

const input = {
  serviceId: 's1',
  scheduledAt: new Date(Date.now() + 86_400_000),
  address: '1 Main St',
  lat: 40.7,
  lng: -74,
  note: null,
};

describe('BookingsService', () => {
  describe('create', () => {
    it('rejects booking a service that does not exist', async () => {
      const service = makePrisma({
        serviceFindFirst: jest.fn().mockResolvedValue(null),
      });
      await expect(service.create('u1', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('rejects booking your own service', async () => {
      const service = makePrisma({
        serviceFindFirst: jest.fn().mockResolvedValue({
          id: 's1',
          providerId: 'p1',
          priceAmount: null,
          currency: 'USD',
          provider: { id: 'p1', userId: 'u1' },
        }),
      });
      await expect(service.create('u1', input)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('transitions', () => {
    it('rejects an invalid source state (complete before in-progress)', async () => {
      const service = makePrisma({
        bookingFindUnique: jest.fn().mockResolvedValue({
          id: 'b1',
          providerId: 'p1',
          status: 'REQUESTED',
        }),
        profileFindFirst: jest.fn().mockResolvedValue({ id: 'p1' }), // owner
      });
      await expect(service.complete('u1', 'b1')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects accept from a non-owner provider', async () => {
      const service = makePrisma({
        bookingFindUnique: jest.fn().mockResolvedValue({
          id: 'b1',
          providerId: 'p1',
          status: 'REQUESTED',
        }),
        profileFindFirst: jest.fn().mockResolvedValue(null), // not owner
      });
      await expect(service.accept('u1', 'b1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('cancel', () => {
    it('rejects cancelling a booking the caller did not request', async () => {
      const service = makePrisma({
        bookingFindUnique: jest.fn().mockResolvedValue({
          id: 'b1',
          seekerId: 'other',
          status: 'REQUESTED',
        }),
      });
      await expect(service.cancel('u1', 'b1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('getOne', () => {
    it('hides a booking from a non-participant', async () => {
      const service = makePrisma({
        bookingFindUnique: jest
          .fn()
          .mockResolvedValue({ id: 'b1', seekerId: 'other', providerId: 'p1' }),
        profileFindFirst: jest.fn().mockResolvedValue(null), // not the provider
      });
      await expect(service.getOne('u1', 'b1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
