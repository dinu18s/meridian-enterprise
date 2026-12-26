import React, { useState } from 'react';
import { Search, PackageSearch } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { OrderTimeline } from '../components/checkout/OrderTimeline';

const SAMPLE_ORDERS = ['MRD-261224-F631', 'MRD-261118-E527', 'MRD-261022-D418'];

export function OrderTrackingPage() {
  useDocumentTitle('Track Order', 'Check live hardware provisioning and freight status.');
  const [query, setQuery] = useState('MRD-261118-E527');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookupOrder = async (orderNumber: string) => {
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest<{ order: Order }>(
        `/orders/${encodeURIComponent(orderNumber.trim())}`
      );
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupOrder(query);
  };

  return (
    <div className="bg-slate-50 py-14 min-h-[75vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white">
            <PackageSearch className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900">
            Enterprise Order Tracking
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter your Meridian order reference to inspect provisioning, QA burn-in, and carrier milestones.
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. MRD-261118-E527"
                aria-label="Order reference number"
                className="h-12 w-full rounded-xl border border-slate-300 pl-10 pr-4 text-sm uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" isLoading={loading}>
              Track Order
            </Button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Demo references:</span>
            {SAMPLE_ORDERS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  lookupOrder(sample);
                }}
                className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono font-semibold text-navy-800 hover:bg-blue-50 hover:text-blue-700"
              >
                {sample}
              </button>
            ))}
          </div>
        </Card>

        {error && (
          <Card className="p-6 border-rose-200 bg-rose-50 text-rose-800 text-sm font-medium">
            {error}
          </Card>
        )}

        {order && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Order Reference
                </p>
                <h2 className="font-display text-2xl font-bold text-navy-900">
                  {order.orderNumber}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Placed {formatDate(order.createdAt)} • Tracking:{' '}
                  <span className="font-mono font-semibold text-navy-800">
                    {order.trackingNumber || 'Pending'}
                  </span>
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_META[order.status]?.badgeClass
                }`}
              >
                {ORDER_STATUS_META[order.status]?.label || order.status}
              </span>
            </div>

            <OrderTimeline status={order.status} />

            <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2 text-sm">
              <div>
                <h3 className="font-semibold text-navy-900">Destination</h3>
                <p className="mt-1 text-slate-600">
                  {order.customerName}
                  <br />
                  {order.shippingAddress.line1}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.country}
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-navy-900">Items ({order.items.length})</h3>
                <ul className="mt-1 space-y-1 text-slate-600">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.quantity} × {item.productName}
                      </span>
                      <span className="font-semibold text-navy-900">
                        {formatCurrency(item.totalPrice)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
