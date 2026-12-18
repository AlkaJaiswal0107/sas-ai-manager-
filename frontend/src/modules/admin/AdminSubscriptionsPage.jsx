import { useState } from 'react';
import { CheckCircle2, Edit3, Eye } from 'lucide-react';
import {
  INITIAL_BUSINESSES,
  INITIAL_PLANS,
} from '@/mock-data/adminMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR, formatShortDate } from '@/utils/formatters';

const STATUS_TONE = {
  Active: 'success',
  Trial: 'info',
  Suspended: 'danger',
};

export default function AdminSubscriptionsPage() {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [tenantSubs, setTenantSubs] = useState(INITIAL_BUSINESSES);
  const [billingToggle, setBillingToggle] = useState('Monthly');
  const [planFilter, setPlanFilter] = useState('');

  const [detailPlan, setDetailPlan] = useState(null);
  const [editPlan, setEditPlan] = useState(null);
  const [editForm, setEditForm] = useState({
    monthlyPrice: 0,
    annualPrice: 0,
    staffLimit: 1,
    branchLimit: 1,
    aiCreditQuota: 300,
    status: 'Active',
  });

  const openEditPlan = (plan) => {
    setEditPlan(plan);
    setEditForm({
      monthlyPrice: plan.monthlyPrice,
      annualPrice: plan.annualPrice,
      staffLimit: plan.staffLimit,
      branchLimit: plan.branchLimit,
      aiCreditQuota: plan.aiCreditQuota,
      status: plan.status,
    });
  };

  const handleSavePlan = (e) => {
    e.preventDefault();
    if (!editPlan) return;
    setPlans((prev) =>
      prev.map((p) =>
        p.id === editPlan.id
          ? {
              ...p,
              monthlyPrice: Number(editForm.monthlyPrice),
              annualPrice: Number(editForm.annualPrice),
              staffLimit: Number(editForm.staffLimit),
              branchLimit: Number(editForm.branchLimit),
              aiCreditQuota: Number(editForm.aiCreditQuota),
              status: editForm.status,
            }
          : p
      )
    );
    setEditPlan(null);
  };

  const handleManualStatusUpdate = (bizId, nextStatus) => {
    setTenantSubs((prev) =>
      prev.map((b) => (b.id === bizId ? { ...b, status: nextStatus } : b))
    );
  };

  const filteredTenants = tenantSubs.filter(
    (b) => !planFilter || b.plan === planFilter
  );

  const subColumns = [
    {
      key: 'businessName',
      header: 'Business',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.businessName}</p>
          <p className="text-xs text-slate-500">{row.billingCycle} Billing</p>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (row) => (
        <StatusBadge
          tone={
            row.plan === 'Pro'
              ? 'primary'
              : row.plan === 'Paid'
              ? 'success'
              : 'neutral'
          }
        >
          {row.plan}
        </StatusBadge>
      ),
    },
    {
      key: 'trialStatus',
      header: 'Trial Status',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.trialStatus}
        </span>
      ),
    },
    {
      key: 'renewalDate',
      header: 'Renewal Date',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {formatShortDate(row.renewalDate)}
        </span>
      ),
    },
    {
      key: 'expiryDate',
      header: 'Expiry Date',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {formatShortDate(row.expiryDate)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Subscription Status',
      render: (row) => (
        <StatusBadge tone={STATUS_TONE[row.status] || 'neutral'} dot>
          {row.status}
        </StatusBadge>
      ),
    },
    {
      key: 'manualControl',
      header: 'Manual Status',
      align: 'right',
      render: (row) => (
        <select
          aria-label={`Change status for ${row.businessName}`}
          value={row.status}
          onChange={(e) => handleManualStatusUpdate(row.id, e.target.value)}
          className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
        >
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="Suspended">Suspended</option>
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscriptions & Plans"
        subtitle="Manage Free, Paid, and Pro plans, staff/branch limits, AI quotas, and manual subscription status (no payment gateway)."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {['Monthly', 'Annual'].map((cycle) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setBillingToggle(cycle)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  billingToggle === cycle
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {cycle}
              </button>
            ))}
          </div>
        }
      />

      {/* Plan Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const price =
            billingToggle === 'Annual' ? plan.annualPrice : plan.monthlyPrice;
          return (
            <ReusableCard
              key={plan.id}
              title={plan.name}
              subtitle={`${plan.billingCycle} Billing`}
              actions={
                <StatusBadge
                  tone={plan.status === 'Active' ? 'success' : 'neutral'}
                  dot
                >
                  {plan.status}
                </StatusBadge>
              }
              footer={
                <div className="flex items-center justify-between">
                  <ReusableButton
                    size="sm"
                    variant="ghost"
                    icon={Eye}
                    onClick={() => setDetailPlan(plan)}
                  >
                    Details
                  </ReusableButton>
                  <ReusableButton
                    size="sm"
                    variant="secondary"
                    icon={Edit3}
                    onClick={() => openEditPlan(plan)}
                  >
                    Edit Plan
                  </ReusableButton>
                </div>
              }
            >
              <div className="space-y-4">
                <div>
                  <span className="text-2xl font-bold text-navy-950">
                    {formatINR(price)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {' '}
                    / {billingToggle === 'Annual' ? 'year' : 'month'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500">Staff Limit</p>
                    <p className="text-sm font-semibold text-navy-900">
                      {plan.staffLimit}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Branches</p>
                    <p className="text-sm font-semibold text-navy-900">
                      {plan.branchLimit}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">AI Quota</p>
                    <p className="text-sm font-semibold text-teal-700">
                      {plan.aiCreditQuota}
                    </p>
                  </div>
                </div>

                <ul className="space-y-1.5">
                  {plan.enabledFeatures.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-slate-600"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ReusableCard>
          );
        })}
      </div>

      {/* Tenant Subscription Tracking Table */}
      <ReusableCard
        title="Tenant Subscription Status"
        subtitle="Track renewals, expiry dates, and trial status manually without a payment gateway."
        padding="none"
        actions={
          <FilterDropdown
            value={planFilter}
            onChange={setPlanFilter}
            placeholder="All Plans"
            options={[
              { value: 'Free', label: 'Free' },
              { value: 'Paid', label: 'Paid' },
              { value: 'Pro', label: 'Pro' },
            ]}
          />
        }
      >
        <div className="p-4">
          <ReusableTable columns={subColumns} data={filteredTenants} />
        </div>
      </ReusableCard>

      {/* Plan Details Modal */}
      <Modal
        isOpen={Boolean(detailPlan)}
        onClose={() => setDetailPlan(null)}
        title={detailPlan ? `${detailPlan.name} Plan Details` : ''}
        subtitle={detailPlan ? `Billing: ${detailPlan.billingCycle}` : ''}
        footer={
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setDetailPlan(null)}
          >
            Close
          </ReusableButton>
        }
      >
        {detailPlan && (
          <div className="space-y-3 text-sm text-slate-700">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
              <div>
                <p className="text-xs text-slate-500">Monthly Price</p>
                <p className="font-semibold text-navy-900">
                  {formatINR(detailPlan.monthlyPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Annual Price</p>
                <p className="font-semibold text-navy-900">
                  {formatINR(detailPlan.annualPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Staff / Branch Limits</p>
                <p className="font-semibold text-navy-900">
                  {detailPlan.staffLimit} staff / {detailPlan.branchLimit} branches
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">AI Credit Quota</p>
                <p className="font-semibold text-teal-700">
                  {detailPlan.aiCreditQuota} / month
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Enabled Features
              </p>
              <ul className="space-y-1.5">
                {detailPlan.enabledFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Plan Modal */}
      <Modal
        isOpen={Boolean(editPlan)}
        onClose={() => setEditPlan(null)}
        title={editPlan ? `Edit ${editPlan.name} Plan` : ''}
        subtitle="Update pricing, staff/branch limits, AI credit quota, and plan status."
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setEditPlan(null)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="edit-plan-form" size="sm">
              Save Plan
            </ReusableButton>
          </>
        }
      >
        <form
          id="edit-plan-form"
          onSubmit={handleSavePlan}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Monthly Price (INR)
            </label>
            <input
              type="number"
              min={0}
              value={editForm.monthlyPrice}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, monthlyPrice: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Annual Price (INR)
            </label>
            <input
              type="number"
              min={0}
              value={editForm.annualPrice}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, annualPrice: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Staff Limit
            </label>
            <input
              type="number"
              min={1}
              value={editForm.staffLimit}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, staffLimit: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Branch Limit
            </label>
            <input
              type="number"
              min={1}
              value={editForm.branchLimit}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, branchLimit: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              AI Credit Quota
            </label>
            <input
              type="number"
              min={0}
              value={editForm.aiCreditQuota}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, aiCreditQuota: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Plan Status
            </label>
            <select
              value={editForm.status}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, status: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
