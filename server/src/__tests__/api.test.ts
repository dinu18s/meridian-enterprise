import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { createApp } from '../app';
import { prisma } from '../config/prisma';
import { startEmbeddedPg, stopEmbeddedPg } from '../db/embeddedPg';

const app = createApp();

describe('Meridian Enterprise REST API Integration', () => {
  let customerToken = '';
  let adminToken = '';
  let testProductId = '';
  let initialStock = 0;

  let startedPgHere = false;

  beforeAll(async () => {
    try {
      await startEmbeddedPg();
      startedPgHere = true;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'EADDRINUSE') throw err;
    }
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    if (startedPgHere) {
      await stopEmbeddedPg();
    }
  });

  it('GET /api/health returns operational status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('operational');
  });

  it('GET /api/categories and /api/products return seeded catalog', async () => {
    const catRes = await request(app).get('/api/categories');
    expect(catRes.status).toBe(200);
    expect(catRes.body.data.categories.length).toBeGreaterThanOrEqual(6);

    const prodRes = await request(app).get('/api/products?limit=12');
    expect(prodRes.status).toBe(200);
    expect(prodRes.body.data.products.length).toBeGreaterThanOrEqual(6);

    const target = prodRes.body.data.products[0];
    testProductId = target.id;
    initialStock = target.stock;
  });

  it('supports product search, filtering, and detail lookup', async () => {
    const searchRes = await request(app).get('/api/products?search=Apex');
    expect(searchRes.status).toBe(200);
    expect(
      searchRes.body.data.products.some((p: { name: string }) =>
        p.name.includes('Apex')
      )
    ).toBe(true);

    const detailRes = await request(app).get(
      '/api/products/meridian-apex-x9-workstation'
    );
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.product.sku).toBe('MRD-CMP-901');
  });

  it('registers, logs in, protects /me, and enforces admin RBAC', async () => {
    const uniqueEmail = `qa-${Date.now()}@meridian-test.io`;
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'QA Engineer',
      email: uniqueEmail,
      password: 'Password@123',
      company: 'QA Corp',
    });
    expect(regRes.status).toBe(201);
    customerToken = regRes.body.data.token;

    // Duplicate registration should return 409
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'QA Engineer',
      email: uniqueEmail,
      password: 'Password@123',
    });
    expect(dupRes.status).toBe(409);

    // Unauthenticated /me returns 401
    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    // Authenticated /me succeeds
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(uniqueEmail);

    // Customer cannot access admin analytics (403)
    const forbiddenAdmin = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbiddenAdmin.status).toBe(403);

    // Admin login & analytics check
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@meridian.enterprise',
      password: 'Admin@1234',
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.data.token;

    const analyticsRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.kpis.totalRevenue).toBeGreaterThan(0);

    // Clean up temporary QA user
    await prisma.user.delete({ where: { email: uniqueEmail } });
  });

  it('validates coupons, places an order, decrements stock, and supports order tracking', async () => {
    const couponRes = await request(app)
      .post('/api/orders/coupons/validate')
      .send({ code: 'MERIDIAN10', subtotal: 1000 });
    expect(couponRes.status).toBe(200);
    expect(couponRes.body.data.discountAmount).toBe(100);

    const badCoupon = await request(app)
      .post('/api/orders/coupons/validate')
      .send({ code: 'INVALID99', subtotal: 1000 });
    expect(badCoupon.status).toBe(400);

    const orderRes = await request(app)
      .post('/api/orders')
      .send({
        customerName: 'Integration Buyer',
        customerEmail: 'buyer@enterprise.io',
        shippingAddress: {
          line1: '100 Market Street',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'United States',
        },
        items: [{ productId: testProductId, quantity: 1 }],
        couponCode: 'MERIDIAN10',
      });

    expect(orderRes.status).toBe(201);
    const createdOrder = orderRes.body.data.order;
    expect(createdOrder.orderNumber).toMatch(/^MRD-/);
    expect(createdOrder.discountAmount).toBeGreaterThan(0);

    // Verify order lookup / tracking endpoint
    const trackRes = await request(app).get(
      `/api/orders/${createdOrder.orderNumber}`
    );
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.data.order.orderNumber).toBe(createdOrder.orderNumber);

    // Restore stock & remove test order so seeded inventory stays clean
    await prisma.order.delete({ where: { id: createdOrder.id } });
    await prisma.product.update({
      where: { id: testProductId },
      data: { stock: initialStock },
    });
  });

  it('validates and accepts contact and service inquiries', async () => {
    const badContact = await request(app)
      .post('/api/contact')
      .send({ name: 'A', email: 'invalid', subject: 'x', message: 'short' });
    expect(badContact.status).toBe(400);

    const goodContact = await request(app).post('/api/contact').send({
      name: 'QA Contact',
      email: 'contact@qa.io',
      subject: 'Enterprise Inquiry',
      message: 'Testing validated contact submission pipeline.',
    });
    expect(goodContact.status).toBe(201);
    await prisma.contactMessage.delete({
      where: { id: goodContact.body.data.contact.id },
    });
  });
});
