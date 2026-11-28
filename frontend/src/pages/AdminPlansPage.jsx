import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Power, Trash2, X } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, planApi } from '../services/api';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  billingCycle: 'MONTHLY',
  durationDays: '30',
  features: '',
  deviceLimit: '1',
  active: true,
  recommended: false,
};

export default function AdminPlansPage() {
  const toast = useToast();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await planApi.getAllPlans();
      setPlans(data || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load plans'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const openCreate = () => {
    setEditingPlan(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      description: plan.description || '',
      price: String(plan.price),
      billingCycle: plan.billingCycle || 'MONTHLY',
      durationDays: String(plan.durationDays || 30),
      features: plan.features || '',
      deviceLimit: String(plan.deviceLimit || 1),
      active: Boolean(plan.active),
      recommended: Boolean(plan.recommended),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      billingCycle: form.billingCycle,
      durationDays: Number(form.durationDays),
      features: form.features.trim(),
      deviceLimit: Number(form.deviceLimit),
      active: form.active,
      recommended: form.recommended,
    };

    try {
      if (editingPlan) {
        await planApi.updatePlan(editingPlan.id, payload);
        toast.success('Plan updated successfully');
      } else {
        await planApi.createPlan(payload);
        toast.success('Plan created successfully');
      }
      setModalOpen(false);
      await loadPlans();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save plan'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (plan) => {
    try {
      await planApi.togglePlan(plan.id);
      toast.success(`${plan.name} is now ${plan.active ? 'inactive' : 'active'}`);
      await loadPlans();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to toggle plan status'));
    }
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete plan ${plan.name}?`)) return;
    try {
      await planApi.deletePlan(plan.id);
      toast.success(`Deleted plan ${plan.name}`);
      await loadPlans();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete plan'));
    }
  };

  return (
    <DashboardLayout
      title="Plan Management"
      subtitle="Create, edit, activate/deactivate, and delete subscription plans"
      adminMode
    >
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create Plan
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading plans...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Plan</th>
                    <th className="px-6 py-3.5">Price</th>
                    <th className="px-6 py-3.5">Cycle</th>
                    <th className="px-6 py-3.5">Devices</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {plans.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{p.name}</span>
                          {p.recommended && (
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 max-w-md truncate">{p.description}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">₹{p.price}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {p.billingCycle} ({p.durationDays}d)
                      </td>
                      <td className="px-6 py-4 text-slate-600">{p.deviceLimit}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={p.active ? 'ACTIVE' : 'EXPIRED'} label={p.active ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                            title="Edit plan"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(p)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                            title={p.active ? 'Deactivate' : 'Activate'}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50"
                            title="Delete plan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingPlan ? `Edit Plan: ${editingPlan.name}` : 'Create Subscription Plan'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Plan Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="ENTERPRISE"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Cycle</label>
                  <select
                    value={form.billingCycle}
                    onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="MONTHLY">MONTHLY</option>
                    <option value="QUARTERLY">QUARTERLY</option>
                    <option value="YEARLY">YEARLY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.durationDays}
                    onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Device Limit</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.deviceLimit}
                    onChange={(e) => setForm({ ...form, deviceLimit: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Features (comma-separated)
                </label>
                <textarea
                  rows="3"
                  value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Unlimited webhooks,Priority support,Custom SLA"
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  Active
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.recommended}
                    onChange={(e) => setForm({ ...form, recommended: e.target.checked })}
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  Recommended Badge
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingPlan ? 'Save Changes' : 'Create Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
