import { z } from 'zod';

/** A single service category node (no children). */
export const serviceCategorySchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1),
  name: z.string().min(1),
  parentId: z.string().uuid().nullable(),
});

export type ServiceCategoryNode = z.infer<typeof serviceCategorySchema>;

/** A category with its (recursive) children — the shape returned by GET /categories. */
export type ServiceCategoryTree = ServiceCategoryNode & {
  children: ServiceCategoryTree[];
};

export const serviceCategoryTreeSchema: z.ZodType<ServiceCategoryTree> =
  serviceCategorySchema.extend({
    children: z.lazy(() => z.array(serviceCategoryTreeSchema)),
  });
