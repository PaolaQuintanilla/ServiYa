import { z } from 'zod';

/** A reviewer's rating + comment about the other booking participant. */
export const reviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(1000).default(''),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;

/** A review as returned by the API (createdAt is an ISO string). */
export const reviewSchema = z.object({
  id: z.string().uuid(),
  bookingId: z.string().uuid(),
  reviewerId: z.string(),
  reviewerName: z.string(),
  revieweeId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  createdAt: z.string(),
});

export type Review = z.infer<typeof reviewSchema>;
