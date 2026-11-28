import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Clock,
  Cpu,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import PaymentModal from '../components/PaymentModal';
import CancelModal from '../components/CancelModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, planApi, subscriptionApi } from '../services/api';

export default function MySubscriptionPage() {
  const toast = useToast();
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [renewTarget, setRenewTarget] = useState(null);
  const [upgradeTarget, setUpgradeTarget] = useState(null);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [subsRes, plansRes] = await Promise.all([
        subscriptionApi.getMyHistory(),
        planApi.getActivePlans(),
      ]);
      setSubscriptions(subsRes.data || []);
      setPlans(plansRes.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load subscriptions'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeSub = subscriptions.find((s) => s.status === 'ACTIVE') || subscriptions[0] || null;

  const handleToggleAutoRenew = async (sub) => {
    try {
      const updated = await subscriptionApi.toggleAutoRenew(sub.id, !sub.autoRenew);
      toast.success(`Auto-renew ${updated.data.autoRenew ? 'enabled' : 'disabled'}`);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update auto-renew'));
    }
  };

  const handleRenewConfirm = async ({ paymentMethod, scenario }) => {
    if (!renewTarget) return;
    setSubmitting(true);
    try {
      await subscriptionApi.renew(renewTarget.id, { paymentMethod, scenario });
      toast.success('Subscription renewed successfully!');
      setRenewTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Renewal failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpgradeConfirm = async ({ paymentMethod, scenario }) => {
    if (!upgradeTarget || !selectedUpgradePlan) return;
    setSubmitting(true);
    try {
      await subscriptionApi.upgrade(upgradeTarget.id, {
        newPlanId: selectedUpgradePlan.id,
        paymentMethod,
        scenario,
      });
      toast.success(`Upgraded to ${selectedUpgradePlan.name} plan!`);
      setUpgradeTarget(null);
      setSelectedUpgradePlan(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Upgrade failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelConfirm = async ({ immediate, requestRefund }) => {
    if (!cancelTarget) return;
    setSubmitting(true);
    try {
      await subscriptionApi.cancel(cancelTarget.id, { immediate, requestRefund });
      toast.success(
        immediate
          ? 'Subscription cancelled immediately.'
          : 'Subscription scheduled to cancel at the end of the billing period.'
      );
      setCancelTarget(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Cancellation failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForceExpireDemo = async (sub) => {
    try {
      await subscriptionApi.forceExpire(sub.id);
      const res = await subscriptionApi.processExpirations();
      toast.info(
        `Lifecycle job ran: processed=${res.data.processedCount}, autoRenewed=${res.data.autoRenewedCount}, expired=${res.data.expiredCount}, cancelled=${res.data.cancelledCount}`
      );
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Lifecycle simulation failed'));
    }
  };

  const activePlanObj = activeSub ? plans.find((p) => p.id === activeSub.planId) : null;
  const upgradeOptions = activeSub ? plans.filter((p) => p.id !== activeSub.planId) : [];

  return (
    <DashboardLayout
      title="My Subscription"
      subtitle="Manage renewals, plan upgrades, auto-renew settings, and cancellation behavior"
    >
      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : !activeSub ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-indigo-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">You don&apos;t have a subscription yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Explore our BASIC, PRO, and PREMIUM tiers to activate a subscription using our mock payment gateway.
          </p>
          <Link
            to="/dashboard/plans"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Explore Plans
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-extrabold text-slate-900">{activeSub.planName} Plan</h2>
                  <StatusBadge status={activeSub.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Subscription #{activeSub.id} · ₹{activeSub.price} / {activeSub.billingCycle?.toLowerCase()} ·{' '}
                  {activeSub.deviceLimit} {activeSub.deviceLimit === 1 ? 'device' : 'devices'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {activeSub.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    onClick={() => setRenewTarget(activeSub)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Renew Plan
                  </button>
                )}

                {activeSub.status === 'ACTIVE' && upgradeOptions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setUpgradeTarget(activeSub);
                      setSelectedUpgradePlan(upgradeOptions[0]);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                    Upgrade Plan
                  </button>
                )}

                {activeSub.status === 'ACTIVE' && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(activeSub)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Subscription
                  </button>
                )}
              </div>
            </div>

            {activeSub.cancelAtPeriodEnd && activeSub.status === 'ACTIVE' && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Scheduled Cancellation Active</p>
                  <p className="text-xs mt-0.5 text-amber-800">
                    Your access remains active until <strong>{activeSub.expiryDate}</strong>. Auto-renew is disabled and
                    your subscription will transition to CANCELLED after that date.
                  </p>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Start Date
                </p>
                <p className="mt-1.5 text-base font-bold text-slate-900">{activeSub.startDate}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Expiry Date
                </p>
                <p className="mt-1.5 text-base font-bold text-slate-900">{activeSub.expiryDate}</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <p className="text-xs font-semibold text-slate-500">Days Remaining</p>
                <p className="mt-1.5 text-base font-bold text-slate-900">{activeSub.daysRemaining} days</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Auto-Renew</p>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {activeSub.autoRenew ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                {activeSub.status === 'ACTIVE' && (
                  <button
                    type="button"
                    onClick={() => handleToggleAutoRenew(activeSub)}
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
                )}
              </div>
            </div>

            {activeSub.status === 'ACTIVE' && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <Cpu className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span>
                    <strong>Lifecycle Scheduler Demo:</strong> Test automatic expiry checking or auto-renewal right now.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleForceExpireDemo(activeSub)}
                  className="rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Simulate Expiry &amp; Run Scheduler
                </button>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">All My Subscriptions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">ID</th>
                    <th className="px-6 py-3.5">Plan</th>
                    <th className="px-6 py-3.5">Price</th>
                    <th className="px-6 py-3.5">Start Date</th>
                    <th className="px-6 py-3.5">Expiry Date</th>
                    <th className="px-6 py-3.5">Auto-Renew</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subscriptions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-mono text-xs text-slate-600">#{sub.id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{sub.planName}</td>
                      <td className="px-6 py-4 text-slate-700">₹{sub.price}</td>
                      <td className="px-6 py-4 text-slate-600">{sub.startDate}</td>
                      <td className="px-6 py-4 text-slate-600">{sub.expiryDate}</td>
                      <td className="px-6 py-4 text-slate-600">{sub.autoRenew ? 'Yes' : 'No'}</td>
                      <td className="px-6 py-4">
                        <StatusBadge
                          status={sub.status}
                          label={sub.cancelAtPeriodEnd && sub.status === 'ACTIVE' ? 'CANCELLING AT PERIOD END' : sub.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {upgradeTarget && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Choose Plan to Upgrade</h3>
            <div className="space-y-2.5">
              {upgradeOptions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedUpgradePlan(p)}
                  className={`w-full flex items-center justify-between rounded-xl border p-4 text-left ${
                    selectedUpgradePlan?.id === p.id
                      ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.deviceLimit} devices</p>
                  </div>
                  <p className="text-lg font-extrabold text-slate-900">₹{p.price}</p>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setUpgradeTarget(null);
                  setSelectedUpgradePlan(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <PaymentModal
        isOpen={Boolean(renewTarget)}
        onClose={() => setRenewTarget(null)}
        onConfirm={handleRenewConfirm}
        plan={
          renewTarget
            ? activePlanObj || {
                name: renewTarget.planName,
                price: renewTarget.price,
                deviceLimit: renewTarget.deviceLimit,
                billingCycle: renewTarget.billingCycle,
                durationDays: 30,
              }
            : null
        }
        title="Renew Subscription"
        confirmLabel="Renew & Pay"
        showAutoRenew={false}
        submitting={submitting}
      />

      <PaymentModal
        isOpen={Boolean(upgradeTarget && selectedUpgradePlan)}
        onClose={() => {
          setUpgradeTarget(null);
          setSelectedUpgradePlan(null);
        }}
        onConfirm={handleUpgradeConfirm}
        plan={selectedUpgradePlan}
        title="Upgrade Subscription Plan"
        confirmLabel="Confirm Upgrade & Pay"
        showAutoRenew={false}
        submitting={submitting}
      />

      <CancelModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        subscription={cancelTarget}
        submitting={submitting}
      />
    </DashboardLayout>
  );
}
