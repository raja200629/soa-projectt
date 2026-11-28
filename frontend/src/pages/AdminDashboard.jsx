import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CreditCard,
  IndianRupee,
  Play,
  Repeat,
  Users,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
  SubscriptionGrowthChart,
} from '../components/Charts';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, paymentApi, subscriptionApi, userApi } from '../services/api';

export default function AdminDashboard() {
  const toast = useToast();
  const [userStats, setUserStats] = useState(null);
  const [subStats, setSubStats] = useState(null);
  const [payStats, setPayStats] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningJob, setRunningJob] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, sRes, pRes, allPayRes] = await Promise.all([
        userApi.getStats(),
        subscriptionApi.getStats(),
        paymentApi.getStats(),
        paymentApi.getAllPayments(),
      ]);
      setUserStats(uRes.data);
      setSubStats(sRes.data);
      setPayStats(pRes.data);
      setRecentPayments((allPayRes.data || []).slice(0, 6));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load admin analytics'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRunLifecycle = async () => {
    setRunningJob(true);
    try {
      const { data } = await subscriptionApi.processExpirations();
      toast.success(
        `Lifecycle job complete: ${data.processedCount} checked (${data.autoRenewedCount} renewed, ${data.expiredCount} expired, ${data.cancelledCount} cancelled)`
      );
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to run expiration job'));
    } finally {
      setRunningJob(false);
    }
  };

  const kpis = [
    { label: 'Total Users', value: userStats?.totalUsers ?? 0, icon: Users, color: 'text-indigo-600' },
    { label: 'Total Subscriptions', value: subStats?.totalSubscriptions ?? 0, icon: Repeat, color: 'text-blue-600' },
    { label: 'Active Subscriptions', value: subStats?.activeSubscriptions ?? 0, icon: Activity, color: 'text-emerald-600' },
    { label: 'Expired Subscriptions', value: subStats?.expiredSubscriptions ?? 0, icon: CreditCard, color: 'text-amber-600' },
    { label: 'Cancelled Subscriptions', value: subStats?.cancelledSubscriptions ?? 0, icon: XCircle, color: 'text-rose-600' },
    { label: 'Total Revenue', value: `₹${(payStats?.totalRevenue ?? 0).toFixed(0)}`, icon: IndianRupee, color: 'text-violet-600' },
  ];

  return (
    <DashboardLayout
      title="Admin Analytics Console"
      subtitle="Platform-wide recurring revenue, subscription distribution, and lifecycle operations"
      adminMode
    >
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 text-white px-6 py-4 shadow-sm">
            <div>
              <h2 className="text-base font-bold">Lifecycle Automation Control</h2>
              <p className="text-xs text-slate-300">
                Background scheduler runs every 60s. You can also trigger immediate expiry &amp; auto-renewal processing.
              </p>
            </div>
            <button
              type="button"
              disabled={runningJob}
              onClick={handleRunLifecycle}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {runningJob ? 'Processing...' : 'Run Expiry & Auto-Renew Job'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {kpis.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{k.label}</p>
                    <Icon className={`h-4 w-4 ${k.color}`} />
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-slate-900">{k.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Subscription Status Distribution</h3>
              <StatusDistributionChart
                active={subStats?.activeSubscriptions ?? 0}
                expired={subStats?.expiredSubscriptions ?? 0}
                cancelled={subStats?.cancelledSubscriptions ?? 0}
              />
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Monthly Revenue (₹)</h3>
              <MonthlyRevenueChart data={payStats?.monthlyRevenue || []} />
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Subscription Growth</h3>
              <SubscriptionGrowthChart data={subStats?.growth || []} />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Recent Platform Payments</h3>
            </div>
            {recentPayments.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No payments recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Transaction ID</th>
                      <th className="px-6 py-3">User ID</th>
                      <th className="px-6 py-3">Plan</th>
                      <th className="px-6 py-3">Amount</th>
                      <th className="px-6 py-3">Method</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentPayments.map((tx) => (
                      <tr key={tx.transactionId}>
                        <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900">
                          {tx.transactionId}
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">#{tx.userId}</td>
                        <td className="px-6 py-3.5 font-medium text-slate-800">{tx.planName || '—'}</td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">₹{tx.amount}</td>
                        <td className="px-6 py-3.5 text-slate-600">{tx.paymentMethod}</td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={tx.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
