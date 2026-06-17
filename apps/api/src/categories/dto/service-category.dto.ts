import { createZodDto } from 'nestjs-zod';
import { serviceCategorySchema } from '@a-la-orden/validation';

/**
 * Flat category DTO for OpenAPI. The endpoint returns a nested tree (each node
 * carries a `children` array); the recursive shape is documented in the
 * controller description to keep schema generation simple.
 */
export class ServiceCategoryDto extends createZodDto(serviceCategorySchema) {}
