import { z } from 'zod';
import { latitudeSchema, longitudeSchema } from './geo';

export const bookingStatusSchema = z.enum([
  'REQUESTED',
  'ACCEPTED',
  'REJECTED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'DISPUTED',
]);

export type BookingStatus = z.infer<typeof bookingStatusSchema>;

/** Seeker's booking request for a specific service. */
export const bookingRequestInputSchema = z.object({
  serviceId: z.string().uuid(),
  scheduledAt: z.coerce.date().refine((d) => d.getTime() > Date.now(), {
    message: 'Pick a future date and time',
  }),
  address: z.string().min(1, 'Please enter an address').max(500),
  lat: latitudeSchema,
  lng: longitudeSchema,
  note: z.string().max(1000).nullable().default(null),
});

export type BookingRequestInput = z.infer<typeof bookingRequestInputSchema>;

/**
 * Booking as returned by the API. Dates are ISO strings (JSON), and a few
 * display fields are denormalised so lists don't need extra round-trips.
 */
export const bookingSchema = z.object({
  id: z.string().uuid(),
  status: bookingStatusSchema,
  scheduledAt: z.string(),
  address: z.string(),
  lat: z.number(),
  lng: z.number(),
  note: z.string().nullable(),
  quotedAmount: z.number().nonnegative().nullable(),
  currency: z.string().length(3),
  createdAt: z.string(),
  acceptedAt: z.string().nullable(),
  completedAt: z.string().nullable(),

  serviceId: z.string().uuid(),
  serviceTitle: z.string(),
  providerId: z.string().uuid(),
  providerDisplayName: z.string(),
  seekerId: z.string(),
  seekerName: z.string(),
});

export type Booking = z.infer<typeof bookingSchema>;
