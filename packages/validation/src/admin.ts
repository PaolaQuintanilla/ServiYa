import { z } from 'zod';
import { userRoleSchema } from './auth';

/** A user row in the admin panel. */
export const adminUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleSchema,
  onboardingComplete: z.boolean(),
  twoFactorEnabled: z.boolean(),
  createdAt: z.string(),
});

export type AdminUser = z.infer<typeof adminUserSchema>;

/** A provider row in the admin panel. */
export const adminProviderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string(),
  ownerEmail: z.string().email(),
  displayName: z.string(),
  avgRating: z.number(),
  totalJobs: z.number().int(),
  serviceRadiusKm: z.number().int(),
  isAvailable: z.boolean(),
  createdAt: z.string(),
});

export type AdminProvider = z.infer<typeof adminProviderSchema>;

/** An audit-log row. */
export const auditLogSchema = z.object({
  id: z.string().uuid(),
  actorId: z.string().nullable(),
  action: z.string(),
  targetType: z.string(),
  targetId: z.string(),
  ip: z.string().nullable(),
  createdAt: z.string(),
});

export type AuditLog = z.infer<typeof auditLogSchema>;

/** Toggle a provider's availability. */
export const providerAvailabilityInputSchema = z.object({
  isAvailable: z.boolean(),
});

export type ProviderAvailabilityInput = z.infer<
  typeof providerAvailabilityInputSchema
>;
