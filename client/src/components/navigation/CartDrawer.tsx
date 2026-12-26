import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/format';
import { Button } from '../ui/Button';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const freeShippingThreshold = 500;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[75] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-navy-950/55 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="Shopping cart"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-enterprise-lg"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-blue-600" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Procurement Cart ({itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <Truck className="h-4 w-4 text-blue-600 shrink-0" />
                  {remainingForFreeShipping === 0 ? (
                    <span className="text-emerald-700 font-semibold">
                      Complimentary insured enterprise freight unlocked
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> for complimentary freight
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                    Your cart is empty
                  </h3>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    Explore workstations, zero-trust hardware, and workspace suites to begin procurement.
                  </p>
                  <Link to="/products" onClick={closeDrawer} className="mt-6">
                    <Button variant="primary">Browse Catalog</Button>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex gap-4 py-4">
                      <Link
                        to={`/products/${product.slug}`}
                        onClick={closeDrawer}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/products/${product.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-semibold text-navy-900 hover:text-blue-600 line-clamp-2"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">{product.sku}</p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-slate-600 hover:text-navy-900"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-semibold text-navy-900">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-slate-600 hover:text-navy-900"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-navy-900">
                            {formatCurrency(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Subtotal</span>
                  <span className="font-display text-xl font-bold text-navy-900">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/cart" onClick={closeDrawer}>
                    <Button variant="outline" fullWidth>
                      View Cart
                    </Button>
                  </Link>
                  <Link to="/checkout" onClick={closeDrawer}>
                    <Button
                      variant="accent"
                      fullWidth
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Checkout
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
