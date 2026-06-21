import { createZodDto } from 'nestjs-zod';
import {
  paginatedProviderSummarySchema,
  providerDetailSchema,
  providerProfileInputSchema,
  providerSearchQuerySchema,
  providerServiceInputSchema,
  providerServiceUpdateSchema,
  providerSummarySchema,
} from '@a-la-orden/validation';

/** Query params for GET /providers (geo radius search). */
export class ProviderSearchQueryDto extends createZodDto(
  providerSearchQuerySchema,
) {}

export class ProviderSummaryDto extends createZodDto(providerSummarySchema) {}

export class PaginatedProviderSummaryDto extends createZodDto(
  paginatedProviderSummarySchema,
) {}

export class ProviderDetailDto extends createZodDto(providerDetailSchema) {}

// --- "My provider" onboarding inputs ---

export class ProviderProfileInputDto extends createZodDto(
  providerProfileInputSchema,
) {}

export class ProviderServiceInputDto extends createZodDto(
  providerServiceInputSchema,
) {}

export class ProviderServiceUpdateDto extends createZodDto(
  providerServiceUpdateSchema,
) {}
