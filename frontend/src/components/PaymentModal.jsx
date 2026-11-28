import React, { useState } from 'react';
import { CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X, AlertTriangle } from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI Instant', sub: 'Google Pay / PhonePe / BHIM', icon: Smartphone },
  { id: 'CREDIT_CARD', label: 'Credit Card', sub: 'Visa / Mastercard / RuPay', icon: CreditCard },
  { id: 'DEBIT_CARD', label: 'Debit Card', sub: 'Instant bank debit', icon: CreditCard },
  { id: 'WALLET', label: 'Digital Wallet', sub: 'Paytm / Amazon Pay', icon: Wallet },
];

const SCENARIOS = [
  { id: 'SUCCESS', label: 'Successful Payment', desc: 'Simulates an approved authorization' },
  { id: 'FAILED', label: 'Failed Payment', desc: 'Simulates bank decline' },
  { id: 'INSUFFICIENT_BALANCE', label: 'Insufficient Balance', desc: 'Simulates low account funds' },
  { id: 'TIMEOUT', label: 'Payment Timeout', desc: 'Simulates gateway timeout delay' },
];

export default function PaymentModal({
  isOpen,
  onClose,
  onConfirm,
  plan,
  title = 'Complete Mock Payment',
  confirmLabel = 'Authorize & Pay',
  showAutoRenew = true,
  submitting = false,
}) {
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [scenario, setScenario] = useState('SUCCESS');
  const [autoRenew, setAutoRenew] = useState(true);
  const [upiHandle, setUpiHandle] = useState('demo@okaxis');

  if (!isOpen || !plan) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      paymentMethod,
      scenario,
      autoRenew,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="text-xs text-slate-400">RecurringFlex Mock Payment Gateway</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="flex items-center justify-between rounded-xl bg-indigo-50/70 border border-indigo-100 px-4 py-3.5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Selected Plan
              </p>
              <p className="text-base font-bold text-slate-900">{plan.name}</p>
              <p className="text-xs text-slate-600">
                {plan.deviceLimit} {plan.deviceLimit === 1 ? 'device' : 'devices'} · {plan.billingCycle || 'MONTHLY'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-slate-900">₹{plan.price}</p>
              <p className="text-xs text-slate-500">per {plan.durationDays || 30} days</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Payment Method (Simulated — No real card stored)
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PAYMENT_METHODS.map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/15'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{m.label}</p>
                      <p className="text-[11px] text-slate-500">{m.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {paymentMethod === 'UPI' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mock UPI VPA</label>
              <input
                type="text"
                value={upiHandle}
                onChange={(e) => setUpiHandle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="username@bank"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                Using sandboxed tokenized {paymentMethod.replace('_', ' ').toLowerCase()} (no actual credentials stored).
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Mock Gateway Test Scenario
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SCENARIOS.map((s) => {
                const active = scenario === s.id;
                const isFail = s.id !== 'SUCCESS';
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScenario(s.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? isFail
                          ? 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-500/15'
                          : 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/15'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold">{s.label}</p>
                    <p className="text-[11px] opacity-75">{s.desc}</p>
                  </button>
                );
              })}
            </div>
            {scenario !== 'SUCCESS' && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Failure simulation active: payment will be recorded as FAILED and subscription will NOT activate.
              </p>
            )}
          </div>

          {showAutoRenew && (
            <label className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 cursor-pointer hover:bg-slate-50">
              <div>
                <p className="text-sm font-medium text-slate-900">Enable Auto-Renew</p>
                <p className="text-xs text-slate-500">Automatically renew before expiry date</p>
              </div>
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {confirmLabel} (₹{plan.price})
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
