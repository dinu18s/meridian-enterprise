import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });

  res.json({ success: true, data: { categories } });
}

export async function createCategory(req: Request, res: Response): Promise<void> {
  const { name, slug, description, imageUrl } = req.body;
  const finalSlug = slug || slugify(name);

  const category = await prisma.category.create({
    data: {
      name,
      slug: finalSlug,
      description: description || null,
      imageUrl: imageUrl || null,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { category },
  });
}

export async function updateCategory(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Category not found.', 404);
  }

  const data = { ...req.body };
  if (data.name && !data.slug) {
    data.slug = slugify(data.name);
  }

  const category = await prisma.category.update({
    where: { id },
    data,
  });

  res.json({
    success: true,
    message: 'Category updated successfully.',
    data: { category },
  });
}

export async function deleteCategory(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    throw new AppError(
      'Cannot delete a category that still has assigned products.',
      400
    );
  }

  await prisma.category.delete({ where: { id } });
  res.json({ success: true, message: 'Category deleted successfully.' });
}
