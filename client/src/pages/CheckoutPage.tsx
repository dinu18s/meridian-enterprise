import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck, Tag, Lock, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { formatCurrency } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Full name is required'),
  customerEmail: z.string().email('Valid email address is required'),
  customerPhone: z.string().optional(),
  line1: z.string().min(3, 'Street address is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State / Province is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
  paymentMethod: z.string().min(2),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  useDocumentTitle('Enterprise Checkout', 'Complete your Meridian procurement order.');
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description?: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: user?.name || '',
      customerEmail: user?.email || '',
      customerPhone: user?.phone || '',
      line1: user?.addressLine1 || '',
      line2: user?.addressLine2 || '',
      city: user?.city || '',
      state: user?.state || '',
      postalCode: user?.postalCode || '',
      country: user?.country || 'United States',
      paymentMethod: 'Demo Enterprise Corporate Card',
      notes: '',
    },
  });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products before proceeding to enterprise checkout.
        </p>
        <Link to="/products" className="mt-6 inline-block">
          <Button variant="primary">Browse Catalog</Button>
        </Link>
      </div>
    );
  }

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number((taxableAmount * 0.08).toFixed(2));
  const shippingCost = taxableAmount >= 500 ? 0 : 25;
  const totalAmount = Number((taxableAmount + taxAmount + shippingCost).toFixed(2));

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const data = await apiRequest<{
        code: string;
        discountAmount: number;
        description?: string;
      }>('/orders/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      setAppliedCoupon(data);
      showToast(`Coupon ${data.code} applied`, {
        description: `Saved ${formatCurrency(data.discountAmount)}`,
      });
    } catch (err) {
      setAppliedCoupon(null);
      showToast('Coupon unavailable', {
        description: err instanceof Error ? err.message : 'Invalid code',
        variant: 'error',
      });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    try {
      const data = await apiRequest<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: values.customerName,
          customerEmail: values.customerEmail,
          customerPhone: values.customerPhone,
          shippingAddress: {
            line1: values.line1,
            line2: values.line2,
            city: values.city,
            state: values.state,
            postalCode: values.postalCode,
            country: values.country,
          },
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
          couponCode: appliedCoupon?.code,
          paymentMethod: values.paymentMethod,
          notes: values.notes,
        }),
      });

      clearCart();
      showToast('Order Confirmed', {
        description: `Reference ${data.order.orderNumber}`,
      });
      navigate(`/orders/confirmation/${data.order.orderNumber}`, {
        state: { order: data.order },
      });
    } catch (err) {
      showToast('Checkout failed', {
        description: err instanceof Error ? err.message : 'Please review your order.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="bg-slate-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-navy-900">
              Enterprise Checkout
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Secure procurement fulfillment and automated tracking provisioning.
            </p>
          </div>
          <Badge variant="blue">
            <Lock className="h-3.5 w-3.5" /> Safe Test / Demo Payment Mode
          </Badge>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-navy-900">
                1. Contact &amp; Organization Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  {...register('customerName')}
                  error={errors.customerName?.message}
                  placeholder="Alex Morgan"
                />
                <Input
                  label="Work Email"
                  type="email"
                  {...register('customerEmail')}
                  error={errors.customerEmail?.message}
                  placeholder="alex@company.com"
                />
              </div>
              <Input
                label="Phone Number (Optional)"
                {...register('customerPhone')}
                placeholder="+1 (415) 555-0199"
              />
            </Card>

            <Card className="p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-navy-900">
                2. Delivery &amp; Receiving Address
              </h2>
              <Input
                label="Street Address"
                {...register('line1')}
                error={errors.line1?.message}
                placeholder="350 Hudson Street, Suite 900"
              />
              <Input
                label="Building / Floor / Dock (Optional)"
                {...register('line2')}
                placeholder="Receiving Dock B"
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="City"
                  {...register('city')}
                  error={errors.city?.message}
                />
                <Input
                  label="State / Region"
                  {...register('state')}
                  error={errors.state?.message}
                />
                <Input
                  label="Postal Code"
                  {...register('postalCode')}
                  error={errors.postalCode?.message}
                />
              </div>
              <Input
                label="Country"
                {...register('country')}
                error={errors.country?.message}
              />
              <Textarea
                label="Deployment / Receiving Notes (Optional)"
                rows={2}
                {...register('notes')}
                placeholder="Specify asset tagging or dock appointment notes..."
              />
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  3. Payment Authorization (Demo Mode)
                </h2>
                <Badge variant="emerald">Zero Card Storage</Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                For security and evaluation, Meridian runs in safe Demo Payment Mode unless live Stripe credentials are configured. No credit card numbers are collected or stored.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  'Demo Enterprise Corporate Card',
                  'Demo Net-30 Purchase Order',
                ].map((method) => (
                  <label
                    key={method}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3.5 cursor-pointer hover:border-blue-400"
                  >
                    <input
                      type="radio"
                      value={method}
                      {...register('paymentMethod')}
                      className="text-blue-600 focus:ring-blue-600"
                    />
                    <span className="text-sm font-medium text-navy-900">{method}</span>
                  </label>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <Card className="p-6 space-y-5 sticky top-24">
              <h2 className="font-display text-lg font-bold text-navy-900">
                Order Summary
              </h2>

              <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-3 py-3">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-14 w-14 rounded-lg object-cover border border-slate-200"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Qty {quantity} × {formatCurrency(product.price)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-navy-900">
                      {formatCurrency(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Coupon Box */}
              <div className="border-t border-slate-200 pt-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Promo / Enterprise Code
                </label>
                <div className="mt-2 flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try MERIDIAN10 or ENTERPRISE20"
                      className="h-10 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm uppercase focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-10"
                    isLoading={validatingCoupon}
                    onClick={handleApplyCoupon}
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {appliedCoupon.code} applied (-{formatCurrency(appliedCoupon.discountAmount)})
                  </p>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-navy-900">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Insured Freight</span>
                  <span className="font-semibold text-emerald-700">
                    {shippingCost === 0 ? 'Complimentary' : formatCurrency(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-semibold text-navy-900">
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between font-display text-xl font-extrabold text-navy-900">
                  <span>Total</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
              >
                Place Enterprise Order
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Protected by Meridian 5-Year Hardware SLA
              </p>
            </Card>
          </div>
        </form>
      </div>
    </div>
  );
}
