import { z } from 'zod';

export const priceTypeSchema = z.enum(['FIXED', 'HOURLY', 'QUOTE']);

export type PriceType = z.infer<typeof priceTypeSchema>;

/** A service offered by a provider, attached to a category. */
export const providerServiceSchema = z.object({
  id: z.string().uuid(),
  categoryId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string(),
  priceType: priceTypeSchema,
  /** Null when priceType is QUOTE (price is negotiated). */
  priceAmount: z.number().nonnegative().nullable(),
  currency: z.string().length(3),
  isActive: z.boolean(),
});

export type ProviderService = z.infer<typeof providerServiceSchema>;
