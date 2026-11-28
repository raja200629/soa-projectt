import React from 'react';

const STYLE_MAP = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  SUCCESS: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  EXPIRED: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  FAILED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  REFUNDED: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  ADMIN: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  USER: 'bg-slate-100 text-slate-700 ring-slate-600/20',
};

const DOT_MAP = {
  ACTIVE: 'bg-emerald-500',
  SUCCESS: 'bg-emerald-500',
  EXPIRED: 'bg-amber-500',
  PENDING: 'bg-amber-500',
  CANCELLED: 'bg-rose-500',
  FAILED: 'bg-rose-500',
  REFUNDED: 'bg-indigo-500',
  ADMIN: 'bg-violet-500',
  USER: 'bg-slate-500',
};

export default function StatusBadge({ status, label }) {
  const key = (status || 'USER').toUpperCase();
  const style = STYLE_MAP[key] || 'bg-slate-100 text-slate-700 ring-slate-600/20';
  const dot = DOT_MAP[key] || 'bg-slate-500';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label || key}
    </span>
  );
}
