export type Role = 'CUSTOMER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  company?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  _count?: {
    products: number;
  };
}

export interface Review {
  id: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    company?: string | null;
  };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  lowStockThreshold: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  images: string[];
  specifications: Record<string, string>;
  tags: string[];
  categoryId: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  reviews?: Review[];
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  trackingNumber?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingCost: number;
  totalAmount: number;
  couponCode?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  user?: {
    id: string;
    name: string;
    email: string;
    company?: string | null;
  } | null;
}

export interface AdminAnalytics {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    averageOrderValue: number;
    lowStockCount: number;
    pendingInquiries: number;
    unreadContacts: number;
    newsletterCount: number;
  };
  salesSeries: Array<{ month: string; revenue: number; orders: number }>;
  categoryBreakdown: Array<{ name: string; products: number; revenue: number }>;
  orderStatusBreakdown: Array<{ status: string; count: number }>;
  lowStockProducts: Product[];
  recentOrders: Order[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  role: Role;
  company?: string | null;
  phone?: string | null;
  city?: string | null;
  country?: string | null;
  createdAt: string;
  totalSpent: number;
  _count: {
    orders: number;
    reviews: number;
  };
}
