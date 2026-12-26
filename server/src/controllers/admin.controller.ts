import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';

export async function getAdminAnalytics(_req: Request, res: Response): Promise<void> {
  const [
    orders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    categories,
    pendingInquiries,
    unreadContacts,
    newsletterCount,
  ] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        items: {
          include: {
            product: {
              select: {
                category: { select: { name: true } },
              },
            },
          },
        },
      },
    }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 15 } },
      orderBy: { stock: 'asc' },
      take: 10,
      include: { category: { select: { name: true } } },
    }),
    prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
    }),
    prisma.serviceInquiry.count({ where: { status: 'NEW' } }),
    prisma.contactMessage.count({ where: { status: 'UNREAD' } }),
    prisma.newsletterSubscriber.count(),
  ]);

  const validOrders = orders.filter((o) => o.status !== 'CANCELLED');
  const totalRevenue = Number(
    validOrders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)
  );
  const totalOrders = orders.length;
  const averageOrderValue =
    validOrders.length > 0 ? Number((totalRevenue / validOrders.length).toFixed(2)) : 0;

  // Monthly / chronological sales chart series
  const monthMap = new Map<string, { month: string; revenue: number; orders: number }>();
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  for (const order of validOrders) {
    const d = new Date(order.createdAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = `${monthNames[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`;
    const prev = monthMap.get(key) || { month: label, revenue: 0, orders: 0 };
    prev.revenue = Number((prev.revenue + order.totalAmount).toFixed(2));
    prev.orders += 1;
    monthMap.set(key, prev);
  }

  // Category revenue distribution
  const catRevMap = new Map<string, number>();
  for (const order of validOrders) {
    for (const item of order.items) {
      const catName = item.product?.category?.name || 'Enterprise';
      catRevMap.set(catName, Number(((catRevMap.get(catName) || 0) + item.totalPrice).toFixed(2)));
    }
  }

  const categoryBreakdown = categories.map((c) => ({
    name: c.name,
    products: c._count.products,
    revenue: catRevMap.get(c.name) || 0,
  }));

  // Status breakdown
  const statusMap = new Map<string, number>();
  for (const order of orders) {
    statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
  }
  const orderStatusBreakdown = Array.from(statusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  const recentOrders = [...orders].reverse().slice(0, 8);

  res.json({
    success: true,
    data: {
      kpis: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        averageOrderValue,
        lowStockCount: lowStockProducts.length,
        pendingInquiries,
        unreadContacts,
        newsletterCount,
      },
      salesSeries: Array.from(monthMap.values()),
      categoryBreakdown,
      orderStatusBreakdown,
      lowStockProducts,
      recentOrders,
    },
  });
}

export async function getAdminOrders(req: Request, res: Response): Promise<void> {
  const status = req.query.status ? String(req.query.status) : undefined;
  const orders = await prisma.order.findMany({
    where: status && status !== 'ALL' ? { status: status as never } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true, company: true } },
    },
  });

  res.json({ success: true, data: { orders } });
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status, trackingNumber } = req.body;

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Order not found.', 404);
  }

  const order = await prisma.order.update({
    where: { id },
    data: {
      status,
      ...(trackingNumber !== undefined ? { trackingNumber } : {}),
    },
    include: { items: true },
  });

  res.json({
    success: true,
    message: `Order ${order.orderNumber} updated to ${status}.`,
    data: { order },
  });
}

export async function getAdminCustomers(_req: Request, res: Response): Promise<void> {
  const customers = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      company: true,
      phone: true,
      city: true,
      country: true,
      createdAt: true,
      _count: {
        select: { orders: true, reviews: true },
      },
      orders: {
        select: { totalAmount: true, status: true },
      },
    },
  });

  const formatted = customers.map((c) => {
    const totalSpent = c.orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const { orders: _orders, ...rest } = c;
    return {
      ...rest,
      totalSpent: Number(totalSpent.toFixed(2)),
    };
  });

  res.json({ success: true, data: { customers: formatted } });
}

export async function updateCustomerRole(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { role } = req.body as { role: 'CUSTOMER' | 'ADMIN' };
  if (role !== 'CUSTOMER' && role !== 'ADMIN') {
    throw new AppError('Invalid role specified.', 400);
  }

  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  res.json({
    success: true,
    message: `Updated role for ${user.name} to ${user.role}.`,
    data: { user },
  });
}

export async function getAdminInquiries(_req: Request, res: Response): Promise<void> {
  const [inquiries, contacts] = await Promise.all([
    prisma.serviceInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
  ]);

  res.json({ success: true, data: { inquiries, contacts } });
}

export async function updateInquiryStatus(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status } = req.body;
  const inquiry = await prisma.serviceInquiry.update({
    where: { id },
    data: { status },
  });
  res.json({ success: true, data: { inquiry } });
}

export async function updateContactStatus(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { status } = req.body;
  const contact = await prisma.contactMessage.update({
    where: { id },
    data: { status },
  });
  res.json({ success: true, data: { contact } });
}

export async function getAdminCoupons(_req: Request, res: Response): Promise<void> {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: { coupons } });
}
