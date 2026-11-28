import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Check,
  CreditCard,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { planApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: RefreshCw,
    title: 'Automated Recurring Billing',
    desc: 'Scheduled lifecycle checks handle renewals, expiry transitions, and period-end cancellations without manual intervention.',
  },
  {
    icon: CreditCard,
    title: 'Mock Payment Gateway',
    desc: 'Test UPI, Credit Card, Debit Card, and Wallet authorizations with built-in success, failure, insufficient balance, and timeout modes.',
  },
  {
    icon: ShieldCheck,
    title: 'JWT & Role-Based Security',
    desc: 'BCrypt password hashing, HMAC-SHA256 JWT tokens, API Gateway validation, and strict USER vs ADMIN access controls.',
  },
  {
    icon: Layers,
    title: 'Microservices & Eureka Discovery',
    desc: 'Decoupled Spring Boot services registered in Netflix Eureka and orchestrated via Spring Cloud Gateway & OpenFeign.',
  },
  {
    icon: Activity,
    title: 'Real-Time Revenue Analytics',
    desc: 'Track active subscriptions, churn, monthly recurring revenue, and transaction statuses in an executive admin console.',
  },
  {
    icon: Zap,
    title: 'Flexible Cancellation Modes',
    desc: 'Empower customers to cancel immediately with optional refund simulation or schedule cancellation at period end.',
  },
];

const STEPS = [
  { num: '01', title: 'Create Your Account', desc: 'Register with BCrypt-protected credentials and receive a signed JWT session via API Gateway.' },
  { num: '02', title: 'Pick a Subscription Plan', desc: 'Compare BASIC, PRO, and PREMIUM tiers with device limits and transparent monthly billing.' },
  { num: '03', title: 'Authorize Mock Payment', desc: 'Simulate UPI, Card, or Wallet checkout and watch instant transaction persistence.' },
  { num: '04', title: 'Manage Full Lifecycle', desc: 'Toggle auto-renew, upgrade tiers, renew early, or test scheduled expiry automation.' },
];

const TESTIMONIALS = [
  {
    quote: 'RecurringFlex cut our subscription billing reconciliation time by 80% and gave our finance team complete clarity.',
    name: 'Ananya Rao',
    role: 'VP Engineering, FinStack India',
  },
  {
    quote: 'Having immediate vs end-of-period cancellation built cleanly into the lifecycle engine saved us weeks of custom logic.',
    name: 'Rohan Mehta',
    role: 'Product Lead, CloudPulse',
  },
  {
    quote: 'The microservice separation with Eureka discovery and Gateway JWT validation makes scaling effortless.',
    name: 'Siddharth Nair',
    role: 'Principal Architect, SaaSGrid',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    planApi
      .getActivePlans()
      .then((res) => setPlans(res.data || []))
      .catch(() => setPlans([]))
      .finally(() => setLoadingPlans(false));
  }, []);

  const handleSelectPlan = (plan) => {
    if (isAuthenticated) {
      navigate('/dashboard/plans', { state: { selectedPlanId: plan.id } });
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-extrabold shadow-md shadow-indigo-500/25">
              R
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">RecurringFlex</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">
              Features
            </a>
            <a href="#plans" className="hover:text-indigo-600 transition-colors">
              Pricing
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">
              How It Works
            </a>
            <a href="#testimonials" className="hover:text-indigo-600 transition-colors">
              Testimonials
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-navy-900 to-indigo-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.28),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-8 py-20 sm:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Enterprise Recurring Revenue &amp; Subscription Lifecycle Engine
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Manage Your Subscriptions. Simplify Your Revenue.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                RecurringFlex unifies plan orchestration, mock payment authorization, automated renewal &amp; expiry
                lifecycles, and real-time SaaS revenue analytics behind a secure Spring Cloud API Gateway.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400 transition-all"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#plans"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-all"
                >
                  Explore Plans
                </a>
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-indigo-300 hover:text-white transition-colors"
                  >
                    <Lock className="h-4 w-4" />
                    Login
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                      Live Architecture
                    </p>
                    <h3 className="text-base font-bold text-white mt-0.5">Microservices Topology</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Eureka Online
                  </span>
                </div>
                <div className="space-y-3 text-xs">
                  {[
                    { name: 'API Gateway', port: '8080', role: 'JWT Validation & Routing' },
                    { name: 'Eureka Discovery Server', port: '8761', role: 'Service Registry' },
                    { name: 'User Service', port: '8081', role: 'BCrypt Auth & Profiles' },
                    { name: 'Subscription Service', port: '8082', role: 'Plans, Renewals & Scheduler' },
                    { name: 'Payment Service', port: '8083', role: 'Mock Authorization & Refunds' },
                  ].map((svc) => (
                    <div
                      key={svc.name}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3"
                    >
                      <div>
                        <p className="font-semibold text-white">{svc.name}</p>
                        <p className="text-slate-400">{svc.role}</p>
                      </div>
                      <span className="rounded-lg bg-indigo-500/15 px-2.5 py-1 font-mono text-indigo-300">
                        :{svc.port}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Platform Capabilities</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Built for Modern Subscription Businesses
          </h2>
          <p className="mt-3 text-slate-600">
            Every lifecycle transition—from initial checkout to scheduled auto-renewal—is tracked across isolated
            PostgreSQL databases.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="plans" className="bg-slate-50 border-y border-slate-200/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Transparent Pricing</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Choose the Right Plan for Your Team
            </h2>
            <p className="mt-3 text-slate-600">
              Live plans synchronized directly from the Subscription Service. Switch, upgrade, or cancel anytime.
            </p>
          </div>

          {loadingPlans ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse p-6" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6 items-stretch">
              {plans.map((plan) => {
                const featureList = (plan.features || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const isRec = Boolean(plan.recommended);

                return (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col rounded-2xl p-7 transition-all ${
                      isRec
                        ? 'bg-navy-900 text-white shadow-2xl ring-2 ring-indigo-500 scale-[1.01]'
                        : 'bg-white text-slate-900 border border-slate-200 shadow-sm'
                    }`}
                  >
                    {isRec && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow">
                        Recommended
                      </span>
                    )}
                    <div className="mb-6">
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      <p className={`mt-1.5 text-sm ${isRec ? 'text-slate-300' : 'text-slate-600'}`}>
                        {plan.description}
                      </p>
                      <div className="mt-5 flex items-baseline gap-1.5">
                        <span className="text-4xl font-extrabold">₹{plan.price}</span>
                        <span className={`text-sm ${isRec ? 'text-slate-400' : 'text-slate-500'}`}>
                          / {plan.billingCycle?.toLowerCase() || 'month'}
                        </span>
                      </div>
                      <p className={`mt-2 text-xs font-semibold ${isRec ? 'text-indigo-300' : 'text-indigo-600'}`}>
                        Up to {plan.deviceLimit} {plan.deviceLimit === 1 ? 'device' : 'devices'} · {plan.durationDays} days
                      </p>
                    </div>

                    <ul className="space-y-3 flex-1 mb-7">
                      {featureList.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm">
                          <Check className={`h-4 w-4 shrink-0 mt-0.5 ${isRec ? 'text-indigo-400' : 'text-indigo-600'}`} />
                          <span className={isRec ? 'text-slate-200' : 'text-slate-700'}>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className={`w-full rounded-xl py-3 text-sm font-semibold transition-all ${
                        isRec
                          ? 'bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/25'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isAuthenticated ? `Subscribe to ${plan.name}` : `Get Started with ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {plans.length > 0 && (
            <div className="mt-14 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Comparison Metric</th>
                    {plans.map((p) => (
                      <th key={p.id} className="px-6 py-4 font-bold text-slate-900">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-700">Monthly Price</td>
                    {plans.map((p) => (
                      <td key={p.id} className="px-6 py-4 font-semibold text-slate-900">
                        ₹{p.price}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-700">Device Limit</td>
                    {plans.map((p) => (
                      <td key={p.id} className="px-6 py-4 text-slate-700">
                        {p.deviceLimit} {p.deviceLimit === 1 ? 'Device' : 'Devices'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-700">Billing Cycle</td>
                    {plans.map((p) => (
                      <td key={p.id} className="px-6 py-4 text-slate-700">
                        {p.billingCycle} ({p.durationDays} days)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-700">Auto-Renew &amp; Lifecycle Control</td>
                    {plans.map((p) => (
                      <td key={p.id} className="px-6 py-4 text-emerald-600 font-medium">
                        Included
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Workflow</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">How RecurringFlex Works</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((st) => (
            <div key={st.num} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-extrabold text-indigo-600">
                STEP {st.num}
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{st.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="testimonials" className="bg-slate-50 border-t border-slate-200/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Customer Stories</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Trusted by Engineering &amp; Finance Teams
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-900 text-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-8 text-center space-y-5">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Ready to Automate Your Subscription Lifecycle?
          </h2>
          <p className="text-slate-300 text-base">
            Sign in with demo credentials or create a fresh account to explore plans, mock payment scenarios, and
            real-time revenue analytics.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Sign In Now
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800 bg-navy-950 text-slate-400 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} RecurringFlex Systems. PS009 Subscription Lifecycle Engine.</p>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#plans" className="hover:text-white">Plans</a>
            <Link to="/login" className="hover:text-white">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
