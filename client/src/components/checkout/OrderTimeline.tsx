import { CheckCircle2, Clock, Cpu, Truck, PackageCheck, XCircle } from 'lucide-react';
import { OrderStatus } from '../../types';

const STAGES: Array<{
  key: OrderStatus;
  label: string;
  description: string;
  icon: typeof CheckCircle2;
}> = [
  {
    key: 'CONFIRMED',
    label: 'Order Confirmed',
    description: 'Procurement verified & inventory allocated',
    icon: CheckCircle2,
  },
  {
    key: 'PROCESSING',
    label: 'Hardware Provisioning',
    description: 'Imaging, QA burn-in & security serialization',
    icon: Cpu,
  },
  {
    key: 'SHIPPED',
    label: 'In Transit',
    description: 'Dispatched via insured enterprise carrier',
    icon: Truck,
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
    description: 'Signed & commissioned at destination hub',
    icon: PackageCheck,
  },
];

const STAGE_INDEX: Record<OrderStatus, number> = {
  PENDING: 0,
  CONFIRMED: 0,
  PROCESSING: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: -1,
};

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
        <XCircle className="h-5 w-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">Order Cancelled</p>
          <p className="text-xs text-rose-700">
            This procurement order has been cancelled and inventory released.
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = STAGE_INDEX[status] ?? 0;

  return (
    <div className="grid gap-4 sm:grid-cols-4">
      {STAGES.map((stage, idx) => {
        const completed = idx <= currentIdx;
        const active = idx === currentIdx;
        const Icon = stage.icon;
        return (
          <div
            key={stage.key}
            className={`relative rounded-xl border p-4 transition-colors ${
              active
                ? 'border-blue-500 bg-blue-50/70 shadow-enterprise-sm'
                : completed
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-slate-200 bg-slate-50/60 opacity-75'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  active
                    ? 'bg-blue-600 text-white'
                    : completed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {completed ? <Icon className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
              </div>
              <span className="text-xs font-semibold text-slate-400">
                0{idx + 1}
              </span>
            </div>
            <h4 className="mt-3 text-sm font-bold text-navy-900">{stage.label}</h4>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              {stage.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
