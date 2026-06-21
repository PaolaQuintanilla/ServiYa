import { createZodDto } from 'nestjs-zod';
import {
  adminUserSchema,
  adminProviderSchema,
  auditLogSchema,
  bookingSchema,
  providerAvailabilityInputSchema,
} from '@a-la-orden/validation';

export class AdminUserDto extends createZodDto(adminUserSchema) {}
export class AdminProviderDto extends createZodDto(adminProviderSchema) {}
export class AuditLogDto extends createZodDto(auditLogSchema) {}
export class AdminBookingDto extends createZodDto(bookingSchema) {}
export class ProviderAvailabilityInputDto extends createZodDto(
  providerAvailabilityInputSchema,
) {}
