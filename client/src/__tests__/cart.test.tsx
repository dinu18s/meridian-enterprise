import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { CartProvider, useCart } from '../context/CartContext';
import { Product } from '../types';

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Meridian Apex X9',
  slug: 'meridian-apex-x9',
  sku: 'MRD-CMP-901',
  shortDescription: 'Enterprise workstation',
  description: 'Full description for workstation',
  price: 2500,
  compareAtPrice: 2800,
  stock: 10,
  lowStockThreshold: 3,
  rating: 4.9,
  reviewCount: 4,
  isFeatured: true,
  isActive: true,
  images: ['https://example.com/apex.jpg'],
  specifications: {},
  tags: ['workstation'],
  categoryId: 'cat-1',
  createdAt: new Date().toISOString(),
};

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(CartProvider, null, children);

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds items, updates quantities, computes subtotal, and removes items', () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    expect(result.current.itemCount).toBe(0);
    expect(result.current.subtotal).toBe(0);

    act(() => {
      result.current.addItem(mockProduct, 2, false);
    });

    expect(result.current.itemCount).toBe(2);
    expect(result.current.subtotal).toBe(5000);

    act(() => {
      result.current.updateQuantity('prod-1', 3);
    });
    expect(result.current.itemCount).toBe(3);
    expect(result.current.subtotal).toBe(7500);

    act(() => {
      result.current.removeItem('prod-1');
    });
    expect(result.current.itemCount).toBe(0);
    expect(result.current.subtotal).toBe(0);
  });

  it('caps added quantity at available product stock', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.addItem(mockProduct, 99, false);
    });
    expect(result.current.items[0].quantity).toBe(10);
  });
});
