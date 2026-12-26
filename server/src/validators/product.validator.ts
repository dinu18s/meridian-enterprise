import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
  sku: z.string().trim().min(2, 'SKU is required').max(60),
  shortDescription: z.string().trim().min(10).max(320),
  description: z.string().trim().min(20),
  price: z.coerce.number().positive('Price must be greater than 0'),
  compareAtPrice: z.coerce.number().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z.array(z.string().min(1)).min(1, 'At least one image URL is required'),
  specifications: z.record(z.string()).default({}),
  tags: z.array(z.string().trim()).default([]),
  categoryId: z.string().min(1, 'Category is required'),
});

export const updateProductSchema = createProductSchema.partial();
