import { z } from 'zod';
import { providerServiceSchema } from './provider-service';

/** A provider as it appears in a search-result row. */
export const providerSummarySchema = z.object({
  id: z.string().uuid(),
  displayName: z.string().min(1),
  bio: z.string(),
  avgRating: z.number().min(0).max(5),
  totalJobs: z.number().int().nonnegative(),
  serviceRadiusKm: z.number().int().positive(),
  isAvailable: z.boolean(),
  lat: z.number(),
  lng: z.number(),
  /** Distance from the search origin, in kilometres (computed by the API). */
  distanceKm: z.number().nonnegative(),
});

export type ProviderSummary = z.infer<typeof providerSummarySchema>;

/** Full provider profile with its active services. */
export const providerDetailSchema = providerSummarySchema
  .omit({ distanceKm: true })
  .extend({
    services: z.array(providerServiceSchema),
  });

export type ProviderDetail = z.infer<typeof providerDetailSchema>;
