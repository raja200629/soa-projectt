import React, { useState } from 'react';
import { AlertTriangle, Calendar, X, Zap } from 'lucide-react';

export default function CancelModal({ isOpen, onClose, onConfirm, subscription, submitting = false }) {
  const [immediate, setImmediate] = useState(false);
  const [requestRefund, setRequestRefund] = useState(true);

  if (!isOpen || !subscription) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Cancel Subscription</h3>
              <p className="text-xs text-slate-500">{subscription.planName} Plan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600">
            Choose how you would like to cancel your <strong>{subscription.planName}</strong> subscription:
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setImmediate(false)}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                !immediate
                  ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/15'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                <Calendar className="h-4 w-4 text-indigo-600" />
                Cancel at End of Billing Period (Recommended)
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Keep full access until <strong>{subscription.expiryDate}</strong>. Auto-renew is turned off and your
                plan transitions to CANCELLED after expiry.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setImmediate(true)}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                immediate
                  ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-600/15'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                <Zap className="h-4 w-4 text-rose-600" />
                Cancel Immediately
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Revokes plan access right away and marks the subscription as CANCELLED today.
              </p>
            </button>
          </div>

          {immediate && (
            <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={requestRefund}
                onChange={(e) => setRequestRefund(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <p className="text-xs font-semibold text-slate-900">Simulate Refund for Last Payment</p>
                <p className="text-[11px] text-slate-500">Marks the latest transaction as REFUNDED in Payment Service</p>
              </div>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Keep Subscription
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => onConfirm({ immediate, requestRefund: immediate && requestRefund })}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
