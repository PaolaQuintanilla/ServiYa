import { createZodDto } from 'nestjs-zod';
import {
  paginatedProviderSummarySchema,
  providerDetailSchema,
  providerSearchQuerySchema,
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
