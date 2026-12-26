import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ProductCard } from '../components/products/ProductCard';
import { OrderTimeline } from '../components/checkout/OrderTimeline';
import { LoginPage } from '../pages/LoginPage';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import { Product } from '../types';

function AllProviders({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

const sampleProduct: Product = {
  id: 'p-100',
  name: 'Vanguard Edge Gateway',
  slug: 'vanguard-edge-gateway',
  sku: 'MRD-NET-404',
  shortDescription: '40Gbps zero-trust firewall appliance.',
  description: 'Full description of gateway appliance.',
  price: 1800,
  compareAtPrice: 2000,
  stock: 15,
  lowStockThreshold: 5,
  rating: 4.8,
  reviewCount: 6,
  isFeatured: true,
  isActive: true,
  images: ['https://example.com/gw.jpg'],
  specifications: {},
  tags: ['security'],
  categoryId: 'cat-net',
  category: { id: 'cat-net', name: 'Networking', slug: 'networking' },
  createdAt: new Date().toISOString(),
};

describe('Enterprise UI Components', () => {
  it('renders Button loading state and disables clicks', () => {
    render(<Button isLoading>Processing</Button>);
    const btn = screen.getByRole('button', { name: /processing/i });
    expect(btn).toBeDisabled();
  });

  it('renders Input accessibility attributes and error feedback', () => {
    render(<Input label="Work Email" error="Valid email is required" />);
    const input = screen.getByLabelText('Work Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Valid email is required')).toBeInTheDocument();
  });

  it('renders ProductCard pricing, discount badge, and triggers add to cart', async () => {
    const user = userEvent.setup();
    render(
      <AllProviders>
        <ProductCard product={sampleProduct} />
      </AllProviders>
    );

    expect(screen.getByText('Vanguard Edge Gateway')).toBeInTheDocument();
    expect(screen.getByText('Save 10%')).toBeInTheDocument();

    const addBtn = screen.getByRole('button', { name: /add/i });
    await user.click(addBtn);
    expect(screen.getByText('Added to procurement cart')).toBeInTheDocument();
  });

  it('renders OrderTimeline milestones and cancelled state', () => {
    const { rerender } = render(<OrderTimeline status="SHIPPED" />);
    expect(screen.getByText('In Transit')).toBeInTheDocument();

    rerender(<OrderTimeline status="CANCELLED" />);
    expect(screen.getByText('Order Cancelled')).toBeInTheDocument();
  });

  it('validates LoginPage form and fills demo credentials', async () => {
    const user = userEvent.setup();
    render(
      <AllProviders>
        <LoginPage />
      </AllProviders>
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('Valid email is required')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fill Admin' }));
    expect(screen.getByLabelText('Work Email')).toHaveValue(
      'admin@meridian.enterprise'
    );
  });
});
