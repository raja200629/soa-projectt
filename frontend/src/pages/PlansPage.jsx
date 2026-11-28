import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Laptop, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import PaymentModal from '../components/PaymentModal';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, planApi, subscriptionApi } from '../services/api';

export default function PlansPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [activeSub, setActiveSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [plansRes, activeRes] = await Promise.all([
        planApi.getActivePlans(),
        subscriptionApi.getActive().catch(() => ({ data: null })),
      ]);
      setPlans(plansRes.data || []);
      setActiveSub(activeRes?.data || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load plans'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCheckoutConfirm = async ({ paymentMethod, scenario, autoRenew }) => {
    if (!checkoutPlan) return;
    setSubmitting(true);
    try {
      if (activeSub && activeSub.status === 'ACTIVE') {
        await subscriptionApi.upgrade(activeSub.id, {
          newPlanId: checkoutPlan.id,
          paymentMethod,
          scenario,
        });
        toast.success(`Successfully switched to ${checkoutPlan.name}!`);
      } else {
        await subscriptionApi.subscribe({
          planId: checkoutPlan.id,
          autoRenew,
          paymentMethod,
          scenario,
        });
        toast.success(`${checkoutPlan.name} plan activated!`);
      }
      setCheckoutPlan(null);
      navigate('/dashboard/subscription');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Subscription activation failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Explore Plans"
      subtitle="Select a subscription tier and test mock payment authorization"
    >
      {loading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-slate-500">
          No active plans available right now.
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const isCurrent = activeSub?.status === 'ACTIVE' && activeSub?.planId === plan.id;
            const isRec = Boolean(plan.recommended);
            const featureList = (plan.features || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-7 transition-all ${
                  isRec
                    ? 'bg-navy-900 text-white shadow-xl ring-2 ring-indigo-500'
                    : 'bg-white text-slate-900 border border-slate-200 shadow-sm'
                }`}
              >
                {isRec && (
                  <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-indigo-500 px-3 py-0.5 text-xs font-bold text-white shadow">
                    <Sparkles className="h-3 w-3" />
                    Recommended PRO
                  </span>
                )}

                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                        Current Plan
                      </span>
                    )}
                  </div>
                  <p className={`mt-2 text-sm ${isRec ? 'text-slate-300' : 'text-slate-600'}`}>
                    {plan.description}
                  </p>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold">₹{plan.price}</span>
                    <span className={`text-sm ${isRec ? 'text-slate-400' : 'text-slate-500'}`}>
                      / {plan.billingCycle?.toLowerCase()}
                    </span>
                  </div>
                  <div
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      isRec ? 'bg-slate-800 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                    }`}
                  >
                    <Laptop className="h-3.5 w-3.5" />
                    {plan.deviceLimit} {plan.deviceLimit === 1 ? 'Device' : 'Devices'} · {plan.durationDays} days
                  </div>
                </div>

                <ul className="space-y-3 flex-1 mb-7">
                  {featureList.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <Check className={`h-4 w-4 shrink-0 mt-0.5 ${isRec ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <span className={isRec ? 'text-slate-200' : 'text-slate-700'}>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => setCheckoutPlan(plan)}
                  className={`w-full rounded-xl py-3 text-sm font-semibold transition-all disabled:opacity-50 ${
                    isCurrent
                      ? 'bg-emerald-600 text-white cursor-default'
                      : isRec
                      ? 'bg-indigo-500 text-white hover:bg-indigo-400'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {isCurrent
                    ? 'Active Plan'
                    : activeSub?.status === 'ACTIVE'
                    ? `Switch to ${plan.name}`
                    : `Subscribe to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <PaymentModal
        isOpen={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        onConfirm={handleCheckoutConfirm}
        plan={checkoutPlan}
        title={activeSub?.status === 'ACTIVE' ? 'Switch Subscription Plan' : 'Activate Subscription'}
        confirmLabel={activeSub?.status === 'ACTIVE' ? 'Switch & Pay' : 'Subscribe & Pay'}
        showAutoRenew={activeSub?.status !== 'ACTIVE'}
        submitting={submitting}
      />
    </DashboardLayout>
  );
}
