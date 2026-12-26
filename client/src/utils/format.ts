import { OrderStatus } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateInput: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateInput));
}

export function getDiscountPercent(price: number, compareAtPrice?: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; step: number }
> = {
  PENDING: {
    label: 'Pending',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    step: 0,
  },
  CONFIRMED: {
    label: 'Confirmed',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    step: 1,
  },
  PROCESSING: {
    label: 'Provisioning',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    step: 2,
  },
  SHIPPED: {
    label: 'In Transit',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    step: 3,
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    step: 4,
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    step: -1,
  },
};
