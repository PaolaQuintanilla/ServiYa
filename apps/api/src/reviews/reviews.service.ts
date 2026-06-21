import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  Review as ReviewResponse,
  ReviewInput,
} from '@a-la-orden/validation';
import { PrismaService } from '../prisma/prisma.service';

const REVIEW_INCLUDE = {
  reviewer: { select: { name: true } },
} satisfies Prisma.ReviewInclude;

type ReviewRow = Prisma.ReviewGetPayload<{ include: typeof REVIEW_INCLUDE }>;

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Leave a review for a completed booking. Reviewee is derived from the booking. */
  async create(
    userId: string,
    bookingId: string,
    input: ReviewInput,
  ): Promise<ReviewResponse> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { provider: { select: { id: true, userId: true } } },
    });
    const isSeeker = booking?.seekerId === userId;
    const isProvider = booking?.provider.userId === userId;
    if (!booking || (!isSeeker && !isProvider)) {
      throw new NotFoundException(`Booking ${bookingId} not found`);
    }
    if (booking.status !== 'COMPLETED') {
      throw new BadRequestException('You can only review completed bookings');
    }

    const existing = await this.prisma.review.findUnique({
      where: { bookingId_reviewerId: { bookingId, reviewerId: userId } },
      select: { id: true },
    });
    if (existing) {
      throw new BadRequestException('You already reviewed this booking');
    }

    // Reviewer reviews the OTHER party. Tag provider-directed reviews so the
    // provider's avgRating can be recomputed.
    const revieweeId = isSeeker ? booking.provider.userId : booking.seekerId;
    const revieweeProviderId = isSeeker ? booking.providerId : null;

    const review = await this.prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          bookingId,
          reviewerId: userId,
          revieweeId,
          revieweeProviderId,
          rating: input.rating,
          comment: input.comment,
        },
        include: REVIEW_INCLUDE,
      });
      if (revieweeProviderId) {
        const agg = await tx.review.aggregate({
          _avg: { rating: true },
          where: { revieweeProviderId },
        });
        await tx.providerProfile.update({
          where: { id: revieweeProviderId },
          data: { avgRating: agg._avg.rating ?? 0 },
        });
      }
      return created;
    });
    return this.toDto(review);
  }

  /** Public: reviews about a provider, newest first. */
  async listByProvider(providerId: string): Promise<ReviewResponse[]> {
    const rows = await this.prisma.review.findMany({
      where: { revieweeProviderId: providerId },
      orderBy: { createdAt: 'desc' },
      include: REVIEW_INCLUDE,
    });
    return rows.map((r) => this.toDto(r));
  }

  private toDto(r: ReviewRow): ReviewResponse {
    return {
      id: r.id,
      bookingId: r.bookingId,
      reviewerId: r.reviewerId,
      reviewerName: r.reviewer.name,
      revieweeId: r.revieweeId,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    };
  }
}
