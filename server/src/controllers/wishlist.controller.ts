import { Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export async function getWishlist(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  res.json({
    success: true,
    data: {
      items: items.map((item) => item.product),
    },
  });
}

export async function toggleWishlist(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  const productId = String(req.params.productId);
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: {
      userId_productId: {
        userId: req.user.userId,
        productId,
      },
    },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    res.json({
      success: true,
      message: 'Removed from wishlist.',
      data: { wishlisted: false },
    });
    return;
  }

  await prisma.wishlistItem.create({
    data: {
      userId: req.user.userId,
      productId,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Added to wishlist.',
    data: { wishlisted: true },
  });
}
