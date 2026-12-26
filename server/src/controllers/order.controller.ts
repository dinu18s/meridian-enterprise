import crypto from 'crypto';
import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MRD-${datePart}-${randPart}`;
}

function generateTrackingNumber(): string {
  return `TRK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

async function resolveCoupon(code: string | undefined, subtotal: number) {
  if (!code || !code.trim()) {
    return { coupon: null, discountAmount: 0 };
  }

  const normalized = code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });

  if (!coupon || !coupon.isActive) {
    throw new AppError('Coupon code is invalid or inactive.', 400);
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    throw new AppError('This coupon code has expired.', 400);
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new AppError('This coupon has reached its usage limit.', 400);
  }
  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(
      `Minimum order of $${coupon.minOrderAmount.toFixed(2)} required for this coupon.`,
      400
    );
  }

  const rawDiscount =
    coupon.discountType === 'PERCENT'
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  const discountAmount = Number(Math.min(subtotal, rawDiscount).toFixed(2));
  return { coupon, discountAmount };
}

export async function validateCoupon(req: Request, res: Response): Promise<void> {
  const { code, subtotal } = req.body;
  const { coupon, discountAmount } = await resolveCoupon(code, Number(subtotal));

  res.json({
    success: true,
    data: {
      code: coupon?.code,
      discountType: coupon?.discountType,
      discountValue: coupon?.discountValue,
      discountAmount,
      description: coupon?.description,
    },
  });
}

export async function createOrder(req: AuthRequest, res: Response): Promise<void> {
  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    items,
    couponCode,
    paymentMethod,
    notes,
  } = req.body as {
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    shippingAddress: Record<string, string>;
    items: Array<{ productId: string; quantity: number }>;
    couponCode?: string;
    paymentMethod?: string;
    notes?: string;
  };

  const productIds = items.map((i) => i.productId);
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
  });

  if (dbProducts.length !== productIds.length) {
    throw new AppError('One or more selected products are unavailable.', 400);
  }

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  let subtotal = 0;
  const orderItemsPayload = items.map((item) => {
    const product = productMap.get(item.productId)!;
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient inventory for "${product.name}". Only ${product.stock} remaining.`,
        400
      );
    }
    const lineTotal = Number((product.price * item.quantity).toFixed(2));
    subtotal += lineTotal;
    return {
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      productImage: product.images[0] || null,
      unitPrice: product.price,
      quantity: item.quantity,
      totalPrice: lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const { coupon, discountAmount } = await resolveCoupon(couponCode, subtotal);

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number((taxableAmount * 0.08).toFixed(2));
  const shippingCost = taxableAmount >= 500 ? 0 : 25;
  const totalAmount = Number((taxableAmount + taxAmount + shippingCost).toFixed(2));

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });
      if (updated.count === 0) {
        throw new AppError('Inventory changed during checkout. Please retry.', 409);
      }
    }

    if (coupon) {
      await tx.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        trackingNumber: generateTrackingNumber(),
        userId: req.user?.userId || null,
        customerName,
        customerEmail,
        customerPhone: customerPhone || null,
        shippingAddress,
        status: 'CONFIRMED',
        paymentStatus: 'PAID_DEMO',
        paymentMethod: paymentMethod || 'Demo Enterprise Card',
        subtotal,
        discountAmount,
        taxAmount,
        shippingCost,
        totalAmount,
        couponCode: coupon?.code || null,
        notes: notes || null,
        items: {
          create: orderItemsPayload,
        },
      },
      include: {
        items: true,
      },
    });
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: { order },
  });
}

export async function getMyOrders(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  const orders = await prisma.order.findMany({
    where: { userId: req.user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
    },
  });

  res.json({ success: true, data: { orders } });
}

export async function getOrderByNumber(req: AuthRequest, res: Response): Promise<void> {
  const orderNumber = String(req.params.orderNumber).trim().toUpperCase();
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
    },
  });

  if (!order) {
    throw new AppError(`Order "${orderNumber}" was not found.`, 404);
  }

  res.json({ success: true, data: { order } });
}
