import React, { useCallback, useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  Package,
  Layers,
  ShoppingCart,
  Users,
  MessageSquare,
  UserCog,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  DollarSign,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  AdminAnalytics,
  AdminCustomer,
  Category,
  Order,
  OrderStatus,
  Product,
  User,
} from '../types';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'inquiries'
  | 'profile';

interface InquiryItem {
  id: string;
  name: string;
  email: string;
  company: string;
  serviceType: string;
  budgetRange?: string;
  status: string;
  message: string;
  createdAt: string;
}

interface ContactItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  message: string;
  createdAt: string;
}

export function AdminDashboardPage() {
  useDocumentTitle('Admin Console', 'Meridian Enterprise executive analytics and operations.');
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    description: '',
    price: '',
    compareAtPrice: '',
    stock: '',
    categoryId: '',
    imageUrl: '',
    isFeatured: false,
  });
  const [savingProduct, setSavingProduct] = useState(false);

  // Category modal state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  // Admin profile state
  const [adminName, setAdminName] = useState(user?.name || '');
  const [adminCompany, setAdminCompany] = useState(user?.company || '');
  const [adminPhone, setAdminPhone] = useState(user?.phone || '');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ana, prodRes, catRes, ordRes, custRes, inqRes] = await Promise.all([
        apiRequest<AdminAnalytics>('/admin/analytics'),
        apiRequest<{ products: Product[] }>('/products', {
          params: { limit: 50, includeInactive: 'true' },
        }),
        apiRequest<{ categories: Category[] }>('/categories'),
        apiRequest<{ orders: Order[] }>('/admin/orders'),
        apiRequest<{ customers: AdminCustomer[] }>('/admin/customers'),
        apiRequest<{ inquiries: InquiryItem[]; contacts: ContactItem[] }>(
          '/admin/inquiries'
        ),
      ]);
      setAnalytics(ana);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
      setOrders(ordRes.orders);
      setCustomers(custRes.customers);
      setInquiries(inqRes.inquiries);
      setContacts(inqRes.contacts);
    } catch (err) {
      showToast('Failed to load admin console', {
        description: err instanceof Error ? err.message : 'Check permissions.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      sku: `MRD-${Math.floor(1000 + Math.random() * 9000)}`,
      shortDescription: '',
      description: '',
      price: '999',
      compareAtPrice: '',
      stock: '25',
      categoryId: categories[0]?.id || '',
      imageUrl:
        'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=85',
      isFeatured: false,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      stock: String(p.stock),
      categoryId: p.categoryId,
      imageUrl: p.images[0] || '',
      isFeatured: p.isFeatured,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        name: prodForm.name,
        sku: prodForm.sku,
        shortDescription: prodForm.shortDescription,
        description: prodForm.description,
        price: Number(prodForm.price),
        compareAtPrice: prodForm.compareAtPrice ? Number(prodForm.compareAtPrice) : null,
        stock: Number(prodForm.stock),
        categoryId: prodForm.categoryId,
        images: [prodForm.imageUrl],
        isFeatured: prodForm.isFeatured,
      };

      if (editingProduct) {
        await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product created');
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast('Save failed', {
        description: err instanceof Error ? err.message : 'Check product fields.',
        variant: 'error',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await apiRequest(`/products/${product.id}`, { method: 'DELETE' });
      showToast('Product removed / archived');
      await loadAll();
    } catch (err) {
      showToast('Delete failed', {
        description: err instanceof Error ? err.message : 'Error deleting product.',
        variant: 'error',
      });
    }
  };

  const handleAdjustStock = async (product: Product, nextStock: number) => {
    if (nextStock < 0) return;
    try {
      await apiRequest(`/products/${product.id}`, {
        method: 'PUT',
        body: JSON.stringify({ stock: nextStock }),
      });
      showToast(`Stock updated for ${product.sku}`, {
        description: `${nextStock} units available`,
      });
      await loadAll();
    } catch (err) {
      showToast('Stock update failed', { variant: 'error' });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSavingCategory(true);
    try {
      await apiRequest('/categories', {
        method: 'POST',
        body: JSON.stringify({ name: catName, description: catDesc }),
      });
      showToast('Category added');
      setCatName('');
      setCatDesc('');
      await loadAll();
    } catch (err) {
      showToast('Category error', {
        description: err instanceof Error ? err.message : 'Unable to create.',
        variant: 'error',
      });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      showToast('Category deleted');
      await loadAll();
    } catch (err) {
      showToast('Cannot delete category', {
        description: err instanceof Error ? err.message : 'Category has products.',
        variant: 'error',
      });
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Order marked ${status}`);
      await loadAll();
    } catch {
      showToast('Status update failed', { variant: 'error' });
    }
  };

  const handleToggleRole = async (c: AdminCustomer) => {
    const nextRole = c.role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
    try {
      await apiRequest(`/admin/customers/${c.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      showToast(`Updated ${c.name} to ${nextRole}`);
      await loadAll();
    } catch {
      showToast('Role update failed', { variant: 'error' });
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: adminName,
          company: adminCompany,
          phone: adminPhone,
        }),
      });
      setUser(res.user);
      showToast('Admin profile updated');
    } catch {
      showToast('Update failed', { variant: 'error' });
    }
  };

  const navItems: Array<{ key: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { key: 'overview', label: 'Analytics', icon: BarChart3 },
    { key: 'products', label: 'Products & Inventory', icon: Package },
    { key: 'categories', label: 'Categories', icon: Layers },
    { key: 'orders', label: 'Orders', icon: ShoppingCart },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'inquiries', label: 'Inquiries', icon: MessageSquare },
    { key: 'profile', label: 'Admin Profile', icon: UserCog },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-950 p-6 text-white shadow-enterprise-md">
          <div>
            <Badge variant="violet" className="bg-violet-500/20 text-violet-200 border-violet-400/30">
              Enterprise Operations Console
            </Badge>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Meridian Executive Dashboard
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>
          <Button variant="accent" onClick={openCreateProduct} leftIcon={<Plus className="h-4 w-4" />}>
            New Product
          </Button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tab === item.key
                    ? 'bg-navy-900 text-white shadow-enterprise-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loading && !analytics ? (
          <Card className="p-12 text-center text-sm text-slate-500">
            Loading live enterprise telemetry...
          </Card>
        ) : (
          <>
            {/* OVERVIEW ANALYTICS */}
            {tab === 'overview' && analytics && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Total Revenue
                      </span>
                      <DollarSign className="h-4 w-4 text-blue-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {formatCurrency(analytics.kpis.totalRevenue)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Avg Order: {formatCurrency(analytics.kpis.averageOrderValue)}
                    </p>
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Total Orders
                      </span>
                      <ShoppingCart className="h-4 w-4 text-violet-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {analytics.kpis.totalOrders}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Active catalog: {analytics.kpis.totalProducts} SKUs
                    </p>
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Enterprise Customers
                      </span>
                      <Users className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {analytics.kpis.totalCustomers}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Newsletter: {analytics.kpis.newsletterCount} subscribers
                    </p>
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Inventory &amp; Desk Alerts
                      </span>
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                      {analytics.kpis.lowStockCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {analytics.kpis.pendingInquiries} new service inquiries
                    </p>
                  </Card>
                </div>

                {/* Charts */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <Card className="lg:col-span-7 p-6">
                    <h2 className="font-display text-lg font-bold text-navy-900">
                      Monthly Revenue Trajectory
                    </h2>
                    <div className="mt-5 h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.salesSeries}>
                          <defs>
                            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip
                            formatter={(val: number) => formatCurrency(val)}
                          />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#2563EB"
                            strokeWidth={2.5}
                            fill="url(#revGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="lg:col-span-5 p-6">
                    <h2 className="font-display text-lg font-bold text-navy-900">
                      Revenue by Category
                    </h2>
                    <div className="mt-5 h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.categoryBreakdown}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 10 }}
                            interval={0}
                            angle={-15}
                            textAnchor="end"
                            height={55}
                          />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip
                            formatter={(val: number) => formatCurrency(val)}
                          />
                          <Bar dataKey="revenue" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>

                {/* Low Stock & Recent Orders */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="p-6">
                    <h3 className="font-display text-base font-bold text-navy-900">
                      Low Stock Inventory Watch
                    </h3>
                    <div className="mt-4 divide-y divide-slate-100">
                      {analytics.lowStockProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-navy-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.sku}</p>
                          </div>
                          <Badge variant={p.stock <= 5 ? 'rose' : 'amber'}>
                            {p.stock} units
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="font-display text-base font-bold text-navy-900">
                      Recent Enterprise Orders
                    </h3>
                    <div className="mt-4 divide-y divide-slate-100">
                      {analytics.recentOrders.slice(0, 5).map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between py-3 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-navy-900">{o.orderNumber}</p>
                            <p className="text-xs text-slate-500">{o.customerName}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-navy-900">
                              {formatCurrency(o.totalAmount)}
                            </p>
                            <p className="text-[11px] text-slate-500">{o.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* PRODUCTS & INVENTORY */}
            {tab === 'products' && (
              <Card className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Products &amp; Stock Control ({products.length})
                  </h2>
                  <Button size="sm" onClick={openCreateProduct} leftIcon={<Plus className="h-4 w-4" />}>
                    Add Product
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3">System</th>
                        <th className="px-4 py-3">SKU</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Inventory</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80">
                          <td className="px-6 py-3.5 font-semibold text-navy-900">
                            {p.name}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                            {p.sku}
                          </td>
                          <td className="px-4 py-3.5 font-bold">
                            {formatCurrency(p.price)}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p, p.stock - 1)}
                                className="rounded border border-slate-200 px-2 py-0.5 text-xs hover:bg-slate-100"
                              >
                                -
                              </button>
                              <span className="min-w-[28px] text-center font-semibold">
                                {p.stock}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p, p.stock + 5)}
                                className="rounded border border-slate-200 px-2 py-0.5 text-xs hover:bg-slate-100"
                              >
                                +5
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant={p.isActive ? 'emerald' : 'slate'}>
                              {p.isActive ? 'Active' : 'Archived'}
                            </Badge>
                          </td>
                          <td className="px-6 py-3.5 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              aria-label={`Edit ${p.name}`}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              aria-label={`Delete ${p.name}`}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* CATEGORIES */}
            {tab === 'categories' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-4 p-6">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Add Category
                  </h2>
                  <form onSubmit={handleCreateCategory} className="mt-4 space-y-4">
                    <Input
                      label="Category Name"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Edge AI Appliances"
                    />
                    <Textarea
                      label="Description"
                      rows={3}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                    />
                    <Button type="submit" variant="primary" fullWidth isLoading={savingCategory}>
                      Create Category
                    </Button>
                  </form>
                </Card>

                <Card className="lg:col-span-8 p-6">
                  <h2 className="font-display text-lg font-bold text-navy-900 mb-4">
                    Product Categories ({categories.length})
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between py-3.5"
                      >
                        <div>
                          <p className="font-semibold text-navy-900">{cat.name}</p>
                          <p className="text-xs text-slate-500">
                            /{cat.slug} • {cat._count?.products ?? 0} products
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <Card className="overflow-hidden">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Order Management ({orders.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Order #</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-6 py-3">Update Fulfillment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-6 py-3.5 font-mono font-bold text-navy-900">
                            {o.orderNumber}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-navy-900">{o.customerName}</p>
                            <p className="text-xs text-slate-500">{o.customerEmail}</p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500">
                            {formatDate(o.createdAt)}
                          </td>
                          <td className="px-4 py-3.5 font-bold">
                            {formatCurrency(o.totalAmount)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                                ORDER_STATUS_META[o.status]?.badgeClass
                              }`}
                            >
                              {ORDER_STATUS_META[o.status]?.label || o.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <select
                              value={o.status}
                              onChange={(e) =>
                                handleUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                              }
                              aria-label={`Update status for ${o.orderNumber}`}
                              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold"
                            >
                              <option value="PENDING">Pending</option>
                              <option value="CONFIRMED">Confirmed</option>
                              <option value="PROCESSING">Provisioning</option>
                              <option value="SHIPPED">Shipped</option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* CUSTOMERS */}
            {tab === 'customers' && (
              <Card className="overflow-hidden">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Customer &amp; Account Directory ({customers.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-6 py-3">User</th>
                        <th className="px-4 py-3">Organization</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Lifetime Spend</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-6 py-3 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-navy-900">{c.name}</p>
                            <p className="text-xs text-slate-500">{c.email}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">
                            {c.company || '—'}
                          </td>
                          <td className="px-4 py-3.5">{c._count.orders}</td>
                          <td className="px-4 py-3.5 font-bold">
                            {formatCurrency(c.totalSpent)}
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant={c.role === 'ADMIN' ? 'violet' : 'slate'}>
                              {c.role}
                            </Badge>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleRole(c)}
                            >
                              Toggle Role
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* INQUIRIES */}
            {tab === 'inquiries' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Enterprise Service Inquiries ({inquiries.length})
                  </h2>
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900 text-sm">
                          {inq.company} — {inq.name}
                        </span>
                        <Badge variant="blue">{inq.status}</Badge>
                      </div>
                      <p className="text-xs font-semibold text-violet-700">
                        {inq.serviceType} ({inq.budgetRange || 'Custom'})
                      </p>
                      <p className="text-xs text-slate-600">{inq.message}</p>
                    </div>
                  ))}
                </Card>

                <Card className="p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Contact Messages ({contacts.length})
                  </h2>
                  {contacts.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900 text-sm">
                          {msg.subject}
                        </span>
                        <Badge variant="slate">{msg.status}</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {msg.name} ({msg.email})
                      </p>
                      <p className="text-xs text-slate-600">{msg.message}</p>
                    </div>
                  ))}
                </Card>
              </div>
            )}

            {/* ADMIN PROFILE */}
            {tab === 'profile' && (
              <Card className="max-w-xl p-6">
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Administrator Profile
                </h2>
                <form onSubmit={handleSaveAdminProfile} className="mt-5 space-y-4">
                  <Input
                    label="Administrator Name"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                  />
                  <Input
                    label="Organization"
                    value={adminCompany}
                    onChange={(e) => setAdminCompany(e.target.value)}
                  />
                  <Input
                    label="Direct Phone"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                  />
                  <Button type="submit" variant="primary">
                    Save Administrator Profile
                  </Button>
                </form>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Create New Product'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              required
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
            />
            <Input
              label="SKU"
              required
              value={prodForm.sku}
              onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Price (USD)"
              type="number"
              required
              value={prodForm.price}
              onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
            />
            <Input
              label="Compare-At Price"
              type="number"
              value={prodForm.compareAtPrice}
              onChange={(e) =>
                setProdForm({ ...prodForm, compareAtPrice: e.target.value })
              }
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              value={prodForm.stock}
              onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                value={prodForm.categoryId}
                onChange={(e) =>
                  setProdForm({ ...prodForm, categoryId: e.target.value })
                }
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Primary Image URL"
              required
              value={prodForm.imageUrl}
              onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
            />
          </div>

          <Input
            label="Short Summary"
            required
            value={prodForm.shortDescription}
            onChange={(e) =>
              setProdForm({ ...prodForm, shortDescription: e.target.value })
            }
          />
          <Textarea
            label="Full Technical Description"
            required
            rows={3}
            value={prodForm.description}
            onChange={(e) =>
              setProdForm({ ...prodForm, description: e.target.value })
            }
          />

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={prodForm.isFeatured}
              onChange={(e) =>
                setProdForm({ ...prodForm, isFeatured: e.target.checked })
              }
            />
            Feature on Home Page
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setProductModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" isLoading={savingProduct}>
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
