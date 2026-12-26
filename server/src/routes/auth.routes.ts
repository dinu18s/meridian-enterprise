import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/register', validateBody(registerSchema), asyncHandler(register));
router.post('/login', validateBody(loginSchema), asyncHandler(login));
router.post('/logout', asyncHandler(logout));
router.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  asyncHandler(forgotPassword)
);
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  asyncHandler(resetPassword)
);
router.get('/me', authenticate, asyncHandler(getMe));
router.put(
  '/profile',
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(updateProfile)
);
router.put('/password', authenticate, asyncHandler(changePassword));

export default router;
