import React from 'react';
import { clsx } from 'clsx';

export function Card({
  variant = 'default',
  hover = false,
  className,
  children,
}: {
  variant?: 'default' | 'glass' | 'navy' | 'elevated';
  hover?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    default: 'bg-white border border-slate-200/90 shadow-enterprise-sm',
    glass: 'glass-surface border border-white/60 shadow-glass',
    navy: 'bg-navy-900 border border-navy-700/80 text-white shadow-enterprise-md',
    elevated: 'bg-white border border-slate-200/80 shadow-enterprise-md',
  };

  return (
    <div
      className={clsx(
        'rounded-2xl',
        styles[variant],
        hover &&
          'transition-all duration-300 hover:-translate-y-1 hover:shadow-enterprise-lg',
        className
      )}
    >
      {children}
    </div>
  );
}
