import { Router } from 'express';
import {
  submitServiceInquiry,
  submitContactMessage,
  subscribeNewsletter,
} from '../controllers/inquiry.controller';
import { validateBody } from '../middleware/validate';
import {
  serviceInquirySchema,
  contactMessageSchema,
  newsletterSchema,
} from '../validators/inquiry.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post(
  '/services/inquire',
  validateBody(serviceInquirySchema),
  asyncHandler(submitServiceInquiry)
);
router.post(
  '/contact',
  validateBody(contactMessageSchema),
  asyncHandler(submitContactMessage)
);
router.post(
  '/newsletter',
  validateBody(newsletterSchema),
  asyncHandler(subscribeNewsletter)
);

export default router;
