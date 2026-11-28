import React from 'react';

export function StatusDistributionChart({ active = 0, expired = 0, cancelled = 0 }) {
  const total = active + expired + cancelled;
  const segments = [
    { label: 'Active', value: active, color: '#10b981', bg: 'bg-emerald-500' },
    { label: 'Expired', value: expired, color: '#f59e0b', bg: 'bg-amber-500' },
    { label: 'Cancelled', value: cancelled, color: '#f43f5e', bg: 'bg-rose-500' },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="18" />
          {total > 0 &&
            segments.map((seg) => {
              const dash = (seg.value / total) * circumference;
              const currentOffset = offset;
              offset += dash;
              return (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-currentOffset}
                  className="transition-all duration-500"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-slate-900">{total}</span>
          <span className="text-[11px] font-medium text-slate-500">Total Subs</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.label}>
              <div className="flex items-center justify-between text-xs font-medium mb-1">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className={`h-2.5 w-2.5 rounded-full ${seg.bg}`} />
                  {seg.label}
                </span>
                <span className="font-semibold text-slate-900">
                  {seg.value} ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full ${seg.bg} transition-all duration-500`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MonthlyRevenueChart({ data = [] }) {
  const points = data.length > 0 ? data : [{ month: 'No Data', revenue: 0, transactions: 0 }];
  const maxRevenue = Math.max(...points.map((d) => d.revenue || 0), 100);

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3 h-44 pt-4">
        {points.map((pt) => {
          const heightPct = Math.max(6, Math.round(((pt.revenue || 0) / maxRevenue) * 100));
          return (
            <div key={pt.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
              <div className="text-[11px] font-semibold text-slate-700 opacity-90">
                ₹{Math.round(pt.revenue || 0)}
              </div>
              <div className="w-full max-w-[44px] flex-1 flex items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-500 group-hover:from-indigo-500 group-hover:to-violet-400 transition-all duration-300 shadow-sm"
                  style={{ height: `${heightPct}%` }}
                  title={`${pt.month}: ₹${pt.revenue} (${pt.transactions} txns)`}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">{pt.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SubscriptionGrowthChart({ data = [] }) {
  const points = data.length > 0 ? data : [{ month: 'No Data', newSubscriptions: 0, activeTotal: 0 }];
  const maxVal = Math.max(...points.map((d) => Math.max(d.newSubscriptions || 0, d.activeTotal || 0)), 1);

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3 h-40 pt-4">
        {points.map((pt) => {
          const newPct = Math.max(8, Math.round(((pt.newSubscriptions || 0) / maxVal) * 100));
          const activePct = Math.max(8, Math.round(((pt.activeTotal || 0) / maxVal) * 100));
          return (
            <div key={pt.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="flex items-end gap-1 h-28 w-full justify-center">
                <div
                  className="w-3.5 rounded-t-md bg-blue-500 transition-all duration-300"
                  style={{ height: `${newPct}%` }}
                  title={`New: ${pt.newSubscriptions}`}
                />
                <div
                  className="w-3.5 rounded-t-md bg-emerald-500 transition-all duration-300"
                  style={{ height: `${activePct}%` }}
                  title={`Active cumulative: ${pt.activeTotal}`}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">{pt.month}</span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-5 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
          New Subscriptions
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Cumulative Active
        </span>
      </div>
    </div>
  );
}
