import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { Product } from '../types';
import { useAuth } from './AuthContext';

const GUEST_WISHLIST_KEY = 'meridian_wishlist_v1';

interface WishlistContextValue {
  items: Product[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<boolean>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

function loadGuestWishlist(): Product[] {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<Product[]>(loadGuestWishlist);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems(loadGuestWishlist());
      return;
    }

    let cancelled = false;
    setLoading(true);
    apiRequest<{ items: Product[] }>('/wishlist')
      .then((res) => {
        if (!cancelled) setItems(res.items);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const isWishlisted = useCallback(
    (productId: string) => items.some((p) => p.id === productId),
    [items]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const currentlyIn = items.some((p) => p.id === product.id);
      if (isAuthenticated) {
        const res = await apiRequest<{ wishlisted: boolean }>(
          `/wishlist/${product.id}`,
          { method: 'POST' }
        );
        setItems((prev) =>
          res.wishlisted
            ? [product, ...prev.filter((p) => p.id !== product.id)]
            : prev.filter((p) => p.id !== product.id)
        );
        return res.wishlisted;
      }

      const next = currentlyIn
        ? items.filter((p) => p.id !== product.id)
        : [product, ...items];
      setItems(next);
      try {
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      } catch {
        // ignore storage error
      }
      return !currentlyIn;
    },
    [isAuthenticated, items]
  );

  return (
    <WishlistContext.Provider
      value={{ items, isWishlisted, toggleWishlist, loading }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
