import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Play, Repeat } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, subscriptionApi } from '../services/api';

export default function AdminSubscriptionsPage() {
  const toast = useToast();
  const [subscriptions, setSubscriptions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await subscriptionApi.getAllSubscriptions();
      setSubscriptions(data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load subscriptions'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return subscriptions;
    return subscriptions.filter((s) => s.status === statusFilter);
  }, [subscriptions, statusFilter]);

  const handleRunScheduler = async () => {
    try {
      const { data } = await subscriptionApi.processExpirations();
      toast.success(
        `Processed ${data.processedCount} due subscriptions (renewed=${data.autoRenewedCount}, expired=${data.expiredCount}, cancelled=${data.cancelledCount})`
      );
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Scheduler run failed'));
    }
  };

  return (
    <DashboardLayout
      title="Subscription Management"
      subtitle="Monitor every customer subscription across the lifecycle"
      adminMode
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            {['ALL', 'ACTIVE', 'EXPIRED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRunScheduler}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Play className="h-3.5 w-3.5" />
            Trigger Expiry Check
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading subscriptions...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Repeat className="h-9 w-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No subscriptions match this filter</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Sub ID</th>
                    <th className="px-6 py-3.5">User ID</th>
                    <th className="px-6 py-3.5">Plan</th>
                    <th className="px-6 py-3.5">Start Date</th>
                    <th className="px-6 py-3.5">Expiry Date</th>
                    <th className="px-6 py-3.5">Auto-Renew</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">#{s.id}</td>
                      <td className="px-6 py-4 text-slate-700">User #{s.userId}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        {s.planName} (₹{s.price})
                      </td>
                      <td className="px-6 py-4 text-slate-600">{s.startDate}</td>
                      <td className="px-6 py-4 text-slate-600">{s.expiryDate}</td>
                      <td className="px-6 py-4 text-slate-600">{s.autoRenew ? 'Enabled' : 'Disabled'}</td>
                      <td className="px-6 py-4">
                        <StatusBadge
                          status={s.status}
                          label={s.cancelAtPeriodEnd && s.status === 'ACTIVE' ? 'CANCELLING' : s.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
