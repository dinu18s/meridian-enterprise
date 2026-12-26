import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { uploadProductImage } from '../utils/cloudinary';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getProducts(req: AuthRequest, res: Response): Promise<void> {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    minRating,
    featured,
    includeInactive,
    sort = 'featured',
    page = '1',
    limit = '12',
  } = req.query as Record<string, string | undefined>;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const where: Prisma.ProductWhereInput = {};

  if (!(includeInactive === 'true' && req.user?.role === 'ADMIN')) {
    where.isActive = true;
  }

  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { shortDescription: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
      { tags: { has: q.toLowerCase() } },
    ];
  }

  if (category && category !== 'all') {
    where.category = {
      OR: [{ slug: category }, { id: category }],
    };
  }

  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      where.price.gte = Number(minPrice);
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      where.price.lte = Number(maxPrice);
    }
  }

  if (inStock === 'true') {
    where.stock = { gt: 0 };
  }

  if (minRating && !Number.isNaN(Number(minRating))) {
    where.rating = { gte: Number(minRating) };
  }

  if (featured === 'true') {
    where.isFeatured = true;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { isFeatured: 'desc' },
    { createdAt: 'desc' },
  ];
  switch (sort) {
    case 'newest':
      orderBy = [{ createdAt: 'desc' }];
      break;
    case 'price_asc':
      orderBy = [{ price: 'asc' }];
      break;
    case 'price_desc':
      orderBy = [{ price: 'desc' }];
      break;
    case 'rating':
      orderBy = [{ rating: 'desc' }, { reviewCount: 'desc' }];
      break;
    default:
      orderBy = [{ isFeatured: 'desc' }, { rating: 'desc' }];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limitNum,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    }),
    prisma.product.count({ where }),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
}

export async function getProductBySlug(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug);
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, company: true } },
        },
      },
    },
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    take: 4,
    orderBy: { rating: 'desc' },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  res.json({
    success: true,
    data: { product, relatedProducts },
  });
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  const payload = req.body;
  const slug = payload.slug || `${slugify(payload.name)}-${Date.now().toString(36)}`;

  const processedImages = await Promise.all(
    (payload.images as string[]).map((img) => uploadProductImage(img))
  );

  const product = await prisma.product.create({
    data: {
      ...payload,
      slug,
      images: processedImages.map((img) => img.url),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: { product },
  });
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  const data = { ...req.body };
  if (Array.isArray(data.images)) {
    const processed = await Promise.all(
      data.images.map((img: string) => uploadProductImage(img))
    );
    data.images = processed.map((img) => img.url);
  }

  const product = await prisma.product.update({
    where: { id },
    data,
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  res.json({
    success: true,
    message: 'Product updated successfully.',
    data: { product },
  });
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  const orderItemsCount = await prisma.orderItem.count({
    where: { productId: id },
  });

  if (orderItemsCount > 0) {
    // Archive product instead of breaking historical order integrity
    await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    res.json({
      success: true,
      message: 'Product archived because it has existing order history.',
    });
    return;
  }

  await prisma.product.delete({ where: { id } });
  res.json({ success: true, message: 'Product deleted successfully.' });
}

export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError('Please sign in to submit a review.', 401);
  }
  const productId = String(req.params.id);
  const { rating, title, comment } = req.body;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const verifiedOrder = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: { userId: req.user.userId },
    },
  });

  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.review.upsert({
      where: {
        userId_productId: {
          userId: req.user!.userId,
          productId,
        },
      },
      update: {
        rating,
        title,
        comment,
        isVerifiedPurchase: Boolean(verifiedOrder),
      },
      create: {
        rating,
        title,
        comment,
        userId: req.user!.userId,
        productId,
        isVerifiedPurchase: Boolean(verifiedOrder),
      },
      include: {
        user: { select: { id: true, name: true, company: true } },
      },
    });

    const stats = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        rating: Number((stats._avg.rating || 0).toFixed(2)),
        reviewCount: stats._count.rating,
      },
    });

    return review;
  });

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: { review: result },
  });
}
