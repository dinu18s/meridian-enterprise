import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/category.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/', asyncHandler(getCategories));
router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createCategorySchema),
  asyncHandler(createCategory)
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updateCategorySchema),
  asyncHandler(updateCategory)
);
router.delete('/:id', authenticate, requireAdmin, asyncHandler(deleteCategory));

export default router;
