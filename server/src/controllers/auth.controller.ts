import crypto from 'crypto';
import { Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { comparePassword, hashPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { isProduction } from '../config/env';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  company: true,
  phone: true,
  avatarUrl: true,
  addressLine1: true,
  addressLine2: true,
  city: true,
  state: true,
  postalCode: true,
  country: true,
  createdAt: true,
} as const;

function attachAuthCookie(res: Response, token: string): void {
  res.cookie('meridian_token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function register(req: AuthRequest, res: Response): Promise<void> {
  const { name, email, password, company, phone } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      company: company || null,
      phone: phone || null,
      role: 'CUSTOMER',
    },
    select: USER_PUBLIC_SELECT,
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  attachAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { user, token },
  });
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  const { email, password } = req.body;

  const userRecord = await prisma.user.findUnique({ where: { email } });
  if (!userRecord) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await comparePassword(password, userRecord.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({
    userId: userRecord.id,
    email: userRecord.email,
    role: userRecord.role,
  });
  attachAuthCookie(res, token);

  const { passwordHash: _pw, resetToken: _rt, resetTokenExp: _rte, ...user } = userRecord;
  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: { user, token },
  });
}

export async function logout(_req: AuthRequest, res: Response): Promise<void> {
  res.clearCookie('meridian_token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
  });
  res.json({ success: true, message: 'Signed out successfully.' });
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: USER_PUBLIC_SELECT,
  });
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  res.json({ success: true, data: { user } });
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  const user = await prisma.user.update({
    where: { id: req.user.userId },
    data: req.body,
    select: USER_PUBLIC_SELECT,
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
}

export async function changePassword(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    throw new AppError('Valid current password and new password (8+ chars) required.', 400);
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 401);
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  res.json({ success: true, message: 'Password updated successfully.' });
}

export async function forgotPassword(req: AuthRequest, res: Response): Promise<void> {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  let demoResetToken: string | undefined;
  if (user) {
    const token = crypto.randomBytes(24).toString('hex');
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExp },
    });
    if (!process.env.SMTP_HOST) {
      demoResetToken = token;
    }
  }

  res.json({
    success: true,
    message:
      'If an account exists for that email, password reset instructions have been issued.',
    ...(demoResetToken ? { demoResetToken } : {}),
  });
}

export async function resetPassword(req: AuthRequest, res: Response): Promise<void> {
  const { token, password } = req.body;
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExp: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError('Reset token is invalid or has expired.', 400);
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExp: null,
    },
  });

  res.json({
    success: true,
    message: 'Password has been reset successfully. You may now sign in.',
  });
}
