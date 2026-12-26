import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Heart,
  User as UserIcon,
  ShieldCheck,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { Order, User } from '../types';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { OrderTimeline } from '../components/checkout/OrderTimeline';

type TabKey = 'orders' | 'wishlist' | 'profile';

export function DashboardPage() {
  useDocumentTitle('Customer Portal', 'Manage your Meridian orders, tracking, wishlist, and profile.');
  const { user, setUser, isAdmin } = useAuth();
  const { items: wishlistItems, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabKey>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [company, setCompany] = useState(user?.company || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addressLine1, setAddressLine1] = useState(user?.addressLine1 || '');
  const [city, setCity] = useState(user?.city || '');
  const [state, setState] = useState(user?.state || '');
  const [postalCode, setPostalCode] = useState(user?.postalCode || '');
  const [country, setCountry] = useState(user?.country || 'United States');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    apiRequest<{ orders: Order[] }>('/orders/my')
      .then((res) => {
        setOrders(res.orders);
        if (res.orders.length > 0) setSelectedOrder(res.orders[0]);
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, []);

  const totalSpend = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await apiRequest<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          company: company || null,
          phone: phone || null,
          addressLine1: addressLine1 || null,
          city: city || null,
          state: state || null,
          postalCode: postalCode || null,
          country: country || null,
        }),
      });
      setUser(data.user);
      showToast('Profile saved');
    } catch (err) {
      showToast('Update failed', {
        description: err instanceof Error ? err.message : 'Unable to save profile.',
        variant: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      showToast('Password updated');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast('Password error', {
        description: err instanceof Error ? err.message : 'Check current password.',
        variant: 'error',
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[82vh] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="blue">Client Portal</Badge>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              Welcome, {user?.name}
            </h1>
            <p className="text-sm text-slate-600">
              {user?.company || user?.email}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin">
                <Button
                  variant="accent"
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                >
                  Open Admin Console
                </Button>
              </Link>
            )}
            <Link to="/products">
              <Button variant="outline">Browse Catalog</Button>
            </Link>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Orders
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              {orders.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Procurement Spend
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              {formatCurrency(totalSpend)}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Saved Shortlist Items
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              {wishlistItems.length}
            </p>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { key: 'orders' as const, label: 'Order History & Tracking', icon: Package },
            { key: 'wishlist' as const, label: 'Saved Wishlist', icon: Heart },
            { key: 'profile' as const, label: 'Profile & Security', icon: UserIcon },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tab === item.key
                    ? 'bg-navy-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'orders' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              {loadingOrders ? (
                <Card className="p-6 text-sm text-slate-500">Loading orders...</Card>
              ) : orders.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    You have not placed any orders yet.
                  </p>
                  <Link to="/products" className="mt-4 inline-block">
                    <Button variant="primary" size="sm">
                      Explore Products
                    </Button>
                  </Link>
                </Card>
              ) : (
                orders.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      selectedOrder?.id === order.id
                        ? 'border-blue-500 bg-white shadow-enterprise-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-navy-900">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          ORDER_STATUS_META[order.status]?.badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[order.status]?.label || order.status}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>{formatDate(order.createdAt)}</span>
                      <span className="font-bold text-navy-900">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-7">
              {selectedOrder ? (
                <Card className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-navy-900">
                        {selectedOrder.orderNumber}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Tracking ID: {selectedOrder.trackingNumber || 'Assigned at dispatch'}
                      </p>
                    </div>
                    <Link to={`/orders/confirmation/${selectedOrder.orderNumber}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        Receipt
                      </Button>
                    </Link>
                  </div>

                  <OrderTimeline status={selectedOrder.status} />

                  <div className="border-t border-slate-100 pt-4">
                    <h3 className="text-sm font-bold text-navy-900 mb-3">
                      Line Items
                    </h3>
                    <ul className="space-y-2 text-sm">
                      {selectedOrder.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                        >
                          <span>
                            {item.quantity} × <strong>{item.productName}</strong>
                          </span>
                          <span className="font-semibold text-navy-900">
                            {formatCurrency(item.totalPrice)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              ) : (
                <Card className="p-10 text-center text-sm text-slate-500">
                  Select an order to inspect fulfillment milestones.
                </Card>
              )}
            </div>
          </div>
        )}

        {tab === 'wishlist' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistItems.length === 0 ? (
              <Card className="col-span-full p-10 text-center text-sm text-slate-500">
                Your shortlist is empty. Save products from the catalog to compare them here.
              </Card>
            ) : (
              wishlistItems.map((product) => (
                <Card key={product.id} className="p-5 space-y-3">
                  <Link
                    to={`/products/${product.slug}`}
                    className="block font-display font-bold text-navy-900 hover:text-blue-600"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm font-bold text-blue-600">
                    {formatCurrency(product.price)}
                  </p>
                  <div className="flex gap-2">
                    <Link to={`/products/${product.slug}`} className="flex-1">
                      <Button variant="primary" size="sm" fullWidth>
                        View System
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleWishlist(product)}
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 p-6">
              <h2 className="font-display text-lg font-bold text-navy-900">
                Organization &amp; Shipping Profile
              </h2>
              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Input
                    label="Street Address"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <Input
                    label="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                  <Input
                    label="Postal Code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
                <Input
                  label="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
                <Button type="submit" variant="primary" isLoading={savingProfile}>
                  Save Profile
                </Button>
              </form>
            </Card>

            <Card className="lg:col-span-5 p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
                <Lock className="h-4 w-4 text-violet-600" />
                Security &amp; Password
              </h2>
              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Input
                  label="New Password"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Button type="submit" variant="accent" isLoading={savingPw}>
                  Update Password
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
