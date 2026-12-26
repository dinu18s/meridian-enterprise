import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  description: z.string().trim().max(400).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

export const updateCategorySchema = createCategorySchema.partial();
