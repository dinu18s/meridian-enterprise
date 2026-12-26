import { z } from 'zod';

export const shippingAddressSchema = z.object({
  line1: z.string().trim().min(3, 'Street address is required').max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().min(2, 'State / Province is required').max(100),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(30),
  country: z.string().trim().min(2, 'Country is required').max(100),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Customer name is required').max(100),
  customerEmail: z.string().trim().email('Valid email is required'),
  customerPhone: z.string().trim().max(30).optional(),
  shippingAddress: shippingAddressSchema,
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(100),
      })
    )
    .min(1, 'Order must contain at least one item'),
  couponCode: z.string().trim().max(40).optional(),
  paymentMethod: z.string().trim().min(2).max(80).default('Demo Enterprise Card'),
  notes: z.string().trim().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ]),
  trackingNumber: z.string().trim().max(80).optional(),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(2, 'Coupon code is required').max(40),
  subtotal: z.coerce.number().min(0),
});
