import { z } from 'zod';
import { latitudeSchema, longitudeSchema, radiusKmSchema } from './geo';
import { paginationQuerySchema } from './pagination';
import { providerSummarySchema } from './provider';
import { paginatedSchema } from './pagination';

/** Query params for GET /providers (geo radius search). */
export const providerSearchQuerySchema = paginationQuerySchema.extend({
  categoryId: z.string().uuid().optional(),
  lat: latitudeSchema,
  lng: longitudeSchema,
  radiusKm: radiusKmSchema,
});

export type ProviderSearchQuery = z.infer<typeof providerSearchQuerySchema>;

/** Paginated provider-summary response for the search endpoint. */
export const paginatedProviderSummarySchema = paginatedSchema(
  providerSummarySchema,
);

export type PaginatedProviderSummary = z.infer<
  typeof paginatedProviderSummarySchema
>;
