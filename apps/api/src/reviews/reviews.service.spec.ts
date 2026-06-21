import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';

function makePrisma(mocks: {
  bookingFindUnique?: jest.Mock;
  reviewFindUnique?: jest.Mock;
  reviewCreate?: jest.Mock;
  reviewAggregate?: jest.Mock;
  profileUpdate?: jest.Mock;
}) {
  const prisma = {
    booking: { findUnique: mocks.bookingFindUnique ?? jest.fn() },
    review: {
      findUnique: mocks.reviewFindUnique ?? jest.fn().mockResolvedValue(null),
      create: mocks.reviewCreate ?? jest.fn(),
      aggregate:
        mocks.reviewAggregate ??
        jest.fn().mockResolvedValue({ _avg: { rating: 0 } }),
    },
    providerProfile: { update: mocks.profileUpdate ?? jest.fn() },
  } as unknown as PrismaService;
  (prisma as unknown as { $transaction: unknown }).$transaction = (
    cb: (tx: PrismaService) => unknown,
  ) => cb(prisma);
  return prisma;
}

const completedBooking = {
  id: 'b1',
  seekerId: 'seeker',
  providerId: 'p1',
  status: 'COMPLETED',
  provider: { id: 'p1', userId: 'prov' },
};
const input = { rating: 5, comment: 'Great work' };

describe('ReviewsService', () => {
  it('404s when the booking is not found', async () => {
    const prisma = makePrisma({
      bookingFindUnique: jest.fn().mockResolvedValue(null),
    });
    await expect(
      new ReviewsService(prisma).create('seeker', 'b1', input),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('404s for a non-participant', async () => {
    const prisma = makePrisma({
      bookingFindUnique: jest.fn().mockResolvedValue(completedBooking),
    });
    await expect(
      new ReviewsService(prisma).create('stranger', 'b1', input),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('400s when the booking is not completed', async () => {
    const prisma = makePrisma({
      bookingFindUnique: jest
        .fn()
        .mockResolvedValue({ ...completedBooking, status: 'ACCEPTED' }),
    });
    await expect(
      new ReviewsService(prisma).create('seeker', 'b1', input),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('400s on a duplicate review by the same reviewer', async () => {
    const prisma = makePrisma({
      bookingFindUnique: jest.fn().mockResolvedValue(completedBooking),
      reviewFindUnique: jest.fn().mockResolvedValue({ id: 'existing' }),
    });
    await expect(
      new ReviewsService(prisma).create('seeker', 'b1', input),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('recomputes the provider avgRating when a seeker reviews', async () => {
    const profileUpdate = jest.fn();
    const prisma = makePrisma({
      bookingFindUnique: jest.fn().mockResolvedValue(completedBooking),
      reviewCreate: jest.fn().mockResolvedValue({
        id: 'r1',
        bookingId: 'b1',
        reviewerId: 'seeker',
        revieweeId: 'prov',
        rating: 5,
        comment: 'Great work',
        createdAt: new Date('2026-06-20T00:00:00Z'),
        reviewer: { name: 'Seeker One' },
      }),
      reviewAggregate: jest.fn().mockResolvedValue({ _avg: { rating: 4.5 } }),
      profileUpdate,
    });

    const result = await new ReviewsService(prisma).create(
      'seeker',
      'b1',
      input,
    );

    expect(profileUpdate).toHaveBeenCalledWith({
      where: { id: 'p1' },
      data: { avgRating: 4.5 },
    });
    expect(result.reviewerName).toBe('Seeker One');
    expect(result.rating).toBe(5);
  });
});
