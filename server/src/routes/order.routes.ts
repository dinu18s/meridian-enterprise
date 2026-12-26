import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderByNumber,
  validateCoupon,
} from '../controllers/order.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createOrderSchema,
  validateCouponSchema,
} from '../validators/order.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post(
  '/',
  optionalAuthenticate,
  validateBody(createOrderSchema),
  asyncHandler(createOrder)
);
router.get('/my', authenticate, asyncHandler(getMyOrders));
router.get('/:orderNumber', optionalAuthenticate, asyncHandler(getOrderByNumber));
router.post(
  '/coupons/validate',
  validateBody(validateCouponSchema),
  asyncHandler(validateCoupon)
);

export default router;
