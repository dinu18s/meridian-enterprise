import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Review title is required').max(120),
  comment: z.string().trim().min(10, 'Review must be at least 10 characters').max(1200),
});
