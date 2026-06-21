import { createZodDto } from 'nestjs-zod';
import { reviewInputSchema, reviewSchema } from '@a-la-orden/validation';

export class ReviewInputDto extends createZodDto(reviewInputSchema) {}

export class ReviewDto extends createZodDto(reviewSchema) {}
