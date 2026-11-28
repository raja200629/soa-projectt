import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CreditCard,
  Layers,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { paymentApi, subscriptionApi } from '../services/api';

export default function UserDashboard() {
  const { user } = useAuth();
  const [activeSub, setActiveSub] = useState(null);
  const [history, setHistory] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [activeRes, histRes, payRes] = await Promise.all([
          subscriptionApi.getActive().catch(() => ({ data: null })),
          subscriptionApi.getMyHistory().catch(() => ({ data: [] })),
          paymentApi.getMyPayments().catch(() => ({ data: [] })),
        ]);
        setActiveSub(activeRes?.data || null);
        setHistory(histRes?.data || []);
        setPayments(payRes?.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalPaid = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'User'}`}
      subtitle="Monitor your active plan, renewal schedule, and payment ledger"
    >
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current Plan</p>
                <Layers className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">
                {activeSub ? activeSub.planName : 'No Active Plan'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {activeSub ? `₹${activeSub.price} / ${activeSub.billingCycle?.toLowerCase()}` : 'Choose a plan to activate'}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Days Remaining</p>
                <Calendar className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">
                {activeSub ? `${activeSub.daysRemaining} days` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {activeSub ? `Expires on ${activeSub.expiryDate}` : 'No expiry scheduled'}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Auto-Renew</p>
                <RefreshCw className="h-4 w-4 text-violet-600" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">
                {activeSub ? (activeSub.autoRenew ? 'Enabled' : 'Disabled') : 'Off'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {activeSub?.cancelAtPeriodEnd ? 'Cancels at period end' : 'Automated billing preference'}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Payments</p>
                <CreditCard className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">₹{totalPaid.toFixed(0)}</p>
              <p className="mt-1 text-xs text-slate-500">{payments.length} recorded transactions</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-navy-900 via-slate-900 to-indigo-950 text-white p-6 shadow-lg">
              {activeSub ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                        <ShieldCheck className="h-4 w-4" />
                        Active Subscription
                      </span>
                      <h2 className="mt-1 text-2xl font-extrabold">{activeSub.planName} Plan</h2>
                      <p className="text-sm text-slate-300">
                        Started {activeSub.startDate} · Expires {activeSub.expiryDate}
                      </p>
                    </div>
                    <StatusBadge status={activeSub.status} />
                  </div>

                  {activeSub.cancelAtPeriodEnd && (
                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-4 py-3 text-xs text-amber-200">
                      Scheduled for cancellation at end of billing period ({activeSub.expiryDate}). You retain full access until then.
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>Billing Cycle Progress</span>
                      <span>{activeSub.daysRemaining} days left</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                        style={{ width: `${Math.min(100, Math.max(8, Math.round((activeSub.daysRemaining / 30) * 100)))}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/dashboard/subscription"
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors"
                    >
                      Manage Subscription
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/dashboard/plans"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      Upgrade Plan
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 py-4">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      <Sparkles className="h-4 w-4" />
                      Get Started
                    </span>
                    <h2 className="text-2xl font-extrabold">No Active Subscription</h2>
                    <p className="text-sm text-slate-300 max-w-md">
                      Choose between BASIC (₹99), PRO (₹299), or PREMIUM (₹599) to unlock full platform capabilities.
                    </p>
                  </div>
                  <Link
                    to="/dashboard/plans"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-400 shrink-0 transition-colors"
                  >
                    Explore Plans
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Quick Actions</h3>
              <div className="space-y-2.5">
                <Link
                  to="/dashboard/plans"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all"
                >
                  <span>Browse &amp; Subscribe to Plans</span>
                  <ArrowRight className="h-4 w-4 text-indigo-600" />
                </Link>
                <Link
                  to="/dashboard/subscription"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all"
                >
                  <span>Renew or Configure Auto-Renew</span>
                  <ArrowRight className="h-4 w-4 text-indigo-600" />
                </Link>
                <Link
                  to="/dashboard/payments"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all"
                >
                  <span>View Payment Receipts</span>
                  <ArrowRight className="h-4 w-4 text-indigo-600" />
                </Link>
                <Link
                  to="/dashboard/profile"
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all"
                >
                  <span>Update Account Profile</span>
                  <ArrowRight className="h-4 w-4 text-indigo-600" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Subscription History</h3>
                <Link to="/dashboard/subscription" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Manage
                </Link>
              </div>
              {history.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No subscription records yet.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {history.slice(0, 5).map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{sub.planName}</p>
                        <p className="text-xs text-slate-500">
                          {sub.startDate} → {sub.expiryDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">₹{sub.price}</span>
                        <StatusBadge status={sub.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Recent Transactions</h3>
                <Link to="/dashboard/payments" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  View all
                </Link>
              </div>
              {payments.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No transactions yet.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {payments.slice(0, 5).map((tx) => (
                    <div key={tx.transactionId} className="flex items-center justify-between px-6 py-3.5 text-sm">
                      <div>
                        <p className="font-mono text-xs font-semibold text-slate-900">{tx.transactionId}</p>
                        <p className="text-xs text-slate-500">
                          {tx.planName || 'Subscription'} · {tx.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-900">₹{tx.amount}</span>
                        <StatusBadge status={tx.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
