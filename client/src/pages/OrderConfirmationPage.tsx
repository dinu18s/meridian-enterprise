import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { OrderTimeline } from '../components/checkout/OrderTimeline';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder || null);
  const [loading, setLoading] = useState(!stateOrder);

  useDocumentTitle(`Order ${orderNumber || 'Confirmation'}`);

  useEffect(() => {
    if (stateOrder || !orderNumber) return;
    apiRequest<{ order: Order }>(`/orders/${orderNumber}`)
      .then((res) => setOrder(res.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderNumber, stateOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-slate-500">
        Loading order confirmation...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Order confirmation not found
        </h1>
        <Link to="/track-order" className="mt-6 inline-block">
          <Button variant="primary">Track an Order</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <Badge variant="emerald" className="mt-4">
            Procurement Confirmed
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-navy-900">
            Thank you, {order.customerName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Order <strong className="text-navy-900">{order.orderNumber}</strong> was placed on{' '}
            {formatDate(order.createdAt)}. Tracking ID:{' '}
            <strong className="text-blue-600">{order.trackingNumber}</strong>
          </p>
        </Card>

        <Card className="p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Fulfillment Progress
          </h2>
          <OrderTimeline status={order.status} />
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-navy-900">
            Order Details
          </h2>
          <ul className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-12 w-12 rounded-lg object-cover border border-slate-200"
                    />
                  ) : (
                    <Package className="h-10 w-10 text-slate-400" />
                  )}
                  <div>
                    <p className="font-semibold text-navy-900">{item.productName}</p>
                    <p className="text-xs text-slate-500">
                      {item.productSku} • Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-navy-900">
                  {formatCurrency(item.totalPrice)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-slate-200 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Tax</span>
              <span>{formatCurrency(order.taxAmount)}</span>
            </div>
            <div className="flex justify-between font-display text-lg font-bold text-navy-900 pt-2">
              <span>Total Paid ({order.paymentStatus})</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/track-order">
            <Button variant="outline">Track Another Order</Button>
          </Link>
          <Link to="/products">
            <Button variant="accent" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
