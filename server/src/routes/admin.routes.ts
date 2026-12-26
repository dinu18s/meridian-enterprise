import { Router } from 'express';
import {
  getAdminAnalytics,
  getAdminOrders,
  updateOrderStatus,
  getAdminCustomers,
  updateCustomerRole,
  getAdminInquiries,
  updateInquiryStatus,
  updateContactStatus,
  getAdminCoupons,
} from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { updateOrderStatusSchema } from '../validators/order.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/analytics', asyncHandler(getAdminAnalytics));
router.get('/orders', asyncHandler(getAdminOrders));
router.patch(
  '/orders/:id/status',
  validateBody(updateOrderStatusSchema),
  asyncHandler(updateOrderStatus)
);
router.get('/customers', asyncHandler(getAdminCustomers));
router.patch('/customers/:id/role', asyncHandler(updateCustomerRole));
router.get('/inquiries', asyncHandler(getAdminInquiries));
router.patch('/inquiries/:id/status', asyncHandler(updateInquiryStatus));
router.patch('/contacts/:id/status', asyncHandler(updateContactStatus));
router.get('/coupons', asyncHandler(getAdminCoupons));

export default router;
