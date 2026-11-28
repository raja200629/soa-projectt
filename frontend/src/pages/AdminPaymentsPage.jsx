import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CreditCard, RotateCcw, Search } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, paymentApi } from '../services/api';

export default function AdminPaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await paymentApi.getAllPayments();
      setPayments(data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load transactions'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRefund = async (transactionId) => {
    try {
      await paymentApi.refund(transactionId);
      toast.success(`Transaction ${transactionId} refunded`);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Refund failed'));
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesQ =
        !q ||
        (p.transactionId || '').toLowerCase().includes(q) ||
        (p.planName || '').toLowerCase().includes(q) ||
        String(p.userId).includes(q);
      return matchesStatus && matchesQ;
    });
  }, [payments, search, statusFilter]);

  return (
    <DashboardLayout
      title="All Transactions"
      subtitle="Audit payment authorizations, failures, and issue simulated refunds"
      adminMode
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transaction ID, plan, or user ID..."
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILED">FAILED</option>
            <option value="PENDING">PENDING</option>
            <option value="REFUNDED">REFUNDED</option>
          </select>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading transactions...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CreditCard className="h-9 w-9 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No transactions found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Transaction ID</th>
                    <th className="px-6 py-3.5">User</th>
                    <th className="px-6 py-3.5">Plan</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Method</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => (
                    <tr key={p.transactionId} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900">
                        {p.transactionId}
                      </td>
                      <td className="px-6 py-4 text-slate-600">#{p.userId}</td>
                      <td className="px-6 py-4 font-medium text-slate-800">{p.planName || '—'}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">₹{p.amount}</td>
                      <td className="px-6 py-4 text-slate-600">{p.paymentMethod}</td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {p.createdAt ? new Date(p.createdAt).toLocaleString() : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        {p.status === 'SUCCESS' ? (
                          <button
                            type="button"
                            onClick={() => handleRefund(p.transactionId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Refund
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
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
