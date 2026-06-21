import { createZodDto } from 'nestjs-zod';
import {
  bookingRequestInputSchema,
  bookingSchema,
} from '@a-la-orden/validation';

export class BookingRequestInputDto extends createZodDto(
  bookingRequestInputSchema,
) {}

export class BookingDto extends createZodDto(bookingSchema) {}
