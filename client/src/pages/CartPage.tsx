import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageTransition } from '../components/ui/Motion';

export function CartPage() {
  useDocumentTitle('Procurement Cart', 'Review your Meridian hardware and software selection.');
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  const estimatedShipping = subtotal >= 500 || subtotal === 0 ? 0 : 25;
  const estimatedTax = Number((subtotal * 0.08).toFixed(2));
  const estimatedTotal = Number((subtotal + estimatedShipping + estimatedTax).toFixed(2));

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-navy-900">
              Procurement Cart
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review quantities and prepare your enterprise order.
            </p>
          </div>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              Clear Cart
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <Card className="mt-8 p-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              Your procurement cart is empty
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore our enterprise hardware and software systems to get started.
            </p>
            <Link to="/products" className="mt-6 inline-block">
              <Button variant="primary">Explore Catalog</Button>
            </Link>
          </Card>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {items.map(({ product, quantity }) => (
                <Card key={product.id} className="p-5">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <Link
                      to={`/products/${product.slug}`}
                      className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/products/${product.slug}`}
                            className="font-display text-base font-bold text-navy-900 hover:text-blue-600"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5">
                            SKU: {product.sku} • Unit Price: {formatCurrency(product.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-2 text-slate-600 hover:text-navy-900"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-[36px] text-center text-sm font-bold text-navy-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-2 text-slate-600 hover:text-navy-900"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <span className="font-display text-lg font-bold text-navy-900">
                          {formatCurrency(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-4">
              <Card className="p-6 space-y-5 sticky top-24">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Order Estimate
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-navy-900">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Insured Freight</span>
                    <span className="font-semibold text-emerald-700">
                      {estimatedShipping === 0 ? 'Complimentary' : formatCurrency(estimatedShipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Tax (8%)</span>
                    <span className="font-semibold text-navy-900">
                      {formatCurrency(estimatedTax)}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-navy-900">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(estimatedTotal)}</span>
                  </div>
                </div>

                <Link to="/checkout" className="block">
                  <Button
                    variant="accent"
                    size="lg"
                    fullWidth
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Proceed to Checkout
                  </Button>
                </Link>

                <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  Apply enterprise promo codes at checkout
                </p>
              </Card>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
