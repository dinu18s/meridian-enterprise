import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema } from '../validators/auth.validator';
import { createOrderSchema, validateCouponSchema } from '../validators/order.validator';
import { contactMessageSchema, newsletterSchema } from '../validators/inquiry.validator';

describe('Zod Request Validators', () => {
  it('validates user registration payloads and rejects short passwords', () => {
    const valid = registerSchema.safeParse({
      name: 'Taylor Reed',
      email: 'taylor@enterprise.io',
      password: 'Password123!',
    });
    expect(valid.success).toBe(true);

    const invalid = registerSchema.safeParse({
      name: 'T',
      email: 'not-an-email',
      password: '123',
    });
    expect(invalid.success).toBe(false);
  });

  it('validates login payloads', () => {
    expect(
      loginSchema.safeParse({ email: 'a@b.com', password: 'secret' }).success
    ).toBe(true);
    expect(loginSchema.safeParse({ email: 'bad', password: '' }).success).toBe(false);
  });

  it('requires at least one item and full shipping address for orders', () => {
    const validOrder = createOrderSchema.safeParse({
      customerName: 'Alex Morgan',
      customerEmail: 'alex@acme.io',
      shippingAddress: {
        line1: '350 Hudson St',
        city: 'New York',
        state: 'NY',
        postalCode: '10014',
        country: 'United States',
      },
      items: [{ productId: 'prod-1', quantity: 2 }],
    });
    expect(validOrder.success).toBe(true);

    const emptyOrder = createOrderSchema.safeParse({
      customerName: 'Alex Morgan',
      customerEmail: 'alex@acme.io',
      shippingAddress: {
        line1: '350 Hudson St',
        city: 'New York',
        state: 'NY',
        postalCode: '10014',
        country: 'United States',
      },
      items: [],
    });
    expect(emptyOrder.success).toBe(false);
  });

  it('validates coupon, contact, and newsletter schemas', () => {
    expect(
      validateCouponSchema.safeParse({ code: 'MERIDIAN10', subtotal: 500 }).success
    ).toBe(true);
    expect(
      contactMessageSchema.safeParse({
        name: 'Sam',
        email: 'sam@corp.com',
        subject: 'Quote',
        message: 'Need pricing for 15 units.',
      }).success
    ).toBe(true);
    expect(newsletterSchema.safeParse({ email: 'bad-email' }).success).toBe(false);
  });
});
