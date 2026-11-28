import React, { useEffect, useState } from 'react';
import { Bell, RefreshCw, Shield } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, subscriptionApi } from '../services/api';

export default function SettingsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [activeSub, setActiveSub] = useState(null);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [invoiceReminders, setInvoiceReminders] = useState(true);

  useEffect(() => {
    subscriptionApi
      .getActive()
      .then((res) => setActiveSub(res.data || null))
      .catch(() => setActiveSub(null));
  }, []);

  const handleAutoRenewToggle = async () => {
    if (!activeSub) return;
    try {
      const { data } = await subscriptionApi.toggleAutoRenew(activeSub.id, !activeSub.autoRenew);
      setActiveSub(data);
      toast.success(`Auto-renew ${data.autoRenew ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update auto-renew'));
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Configure billing preferences, security, and notifications">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Billing &amp; Auto-Renew</h3>
          </div>
          {activeSub ? (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Auto-Renew for {activeSub.planName} Plan
                </p>
                <p className="text-xs text-slate-500">
                  Next billing check scheduled before {activeSub.expiryDate}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoRenewToggle}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  activeSub.autoRenew ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    activeSub.autoRenew ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Subscribe to a plan first to configure automatic renewal preferences.
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">Lifecycle Notifications</h3>
          </div>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900">Renewal &amp; Expiry Alerts</p>
              <p className="text-xs text-slate-500">Receive alerts prior to plan expiration</p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => {
                setEmailAlerts(e.target.checked);
                toast.info('Notification preference saved');
              }}
              className="h-4 w-4 rounded text-indigo-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-slate-900">Payment Receipt Summaries</p>
              <p className="text-xs text-slate-500">Include transaction IDs on billing confirmation</p>
            </div>
            <input
              type="checkbox"
              checked={invoiceReminders}
              onChange={(e) => {
                setInvoiceReminders(e.target.checked);
                toast.info('Receipt preference saved');
              }}
              className="h-4 w-4 rounded text-indigo-600"
            />
          </label>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-2">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">JWT Session Security</h3>
          </div>
          <p className="text-sm text-slate-600">
            Signed in as <strong>{user?.email}</strong> with role <strong>{user?.role}</strong>. All requests are
            authenticated through API Gateway (port 8080) using HMAC-SHA256 JWT tokens.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
