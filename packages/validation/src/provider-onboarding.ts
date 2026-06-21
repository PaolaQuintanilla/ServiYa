import { z } from 'zod';
import { latitudeSchema, longitudeSchema } from './geo';
import { priceTypeSchema } from './provider-service';

/** Input for creating/updating the signed-in provider's own profile. */
export const providerProfileInputSchema = z.object({
  displayName: z.string().min(1, 'Please enter a display name'),
  bio: z.string().max(1000).default(''),
  serviceRadiusKm: z.coerce.number().int().positive().max(100),
  isAvailable: z.boolean().default(true),
  lat: latitudeSchema,
  lng: longitudeSchema,
});

export type ProviderProfileInput = z.infer<typeof providerProfileInputSchema>;

// Base fields shared by create + update (kept separate so .partial() works —
// .refine() produces a ZodEffects which has no .partial()).
const providerServiceFields = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(1, 'Please enter a title'),
  description: z.string().max(2000).default(''),
  priceType: priceTypeSchema,
  priceAmount: z.number().nonnegative().nullable().default(null),
  currency: z.string().length(3).default('USD'),
  isActive: z.boolean().default(true),
});

const requirePriceForNonQuote = (
  s: { priceType: string; priceAmount: number | null | undefined },
) => s.priceType === 'QUOTE' || s.priceAmount != null;

/** Input for creating a service listing. */
export const providerServiceInputSchema = providerServiceFields.refine(
  requirePriceForNonQuote,
  { message: 'Price is required for fixed and hourly services', path: ['priceAmount'] },
);

export type ProviderServiceInput = z.infer<typeof providerServiceInputSchema>;

/** Input for updating a service listing (all fields optional). */
export const providerServiceUpdateSchema = providerServiceFields.partial();

export type ProviderServiceUpdate = z.infer<typeof providerServiceUpdateSchema>;
