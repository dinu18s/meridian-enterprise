import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
} from '../controllers/product.controller';
import {
  authenticate,
  optionalAuthenticate,
  requireAdmin,
} from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createProductSchema,
  updateProductSchema,
} from '../validators/product.validator';
import { createReviewSchema } from '../validators/review.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/', optionalAuthenticate, asyncHandler(getProducts));
router.get('/:slug', asyncHandler(getProductBySlug));
router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createProductSchema),
  asyncHandler(createProduct)
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updateProductSchema),
  asyncHandler(updateProduct)
);
router.delete('/:id', authenticate, requireAdmin, asyncHandler(deleteProduct));
router.post(
  '/:id/reviews',
  authenticate,
  validateBody(createReviewSchema),
  asyncHandler(createReview)
);

export default router;
