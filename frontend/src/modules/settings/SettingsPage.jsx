import { useWorkspace } from '@/app/AppProviders';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableCard } from '@/components/ui';
import { BusinessPermissionsPanel } from '@/modules/admin/components/BusinessPermissionsPanel';

export default function SettingsPage() {
  const { selectedBusiness, branches, activeRole } = useWorkspace();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Access Controls"
        subtitle="Business profile, selected shop category, branches, and role-based permissions."
        badge={<StatusBadge tone="primary">Role: {activeRole}</StatusBadge>}
      />

      <ReusableCard
        title="Business Profile & Category Configuration"
        subtitle="Configured during tenant onboarding"
      >
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Business Name</p>
            <p className="mt-1 font-semibold text-navy-900">{selectedBusiness.name}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Selected Category</p>
            <p className="mt-1 font-semibold text-teal-700">{selectedBusiness.category}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Active Plan & Branches</p>
            <p className="mt-1 font-semibold text-navy-900">
              {selectedBusiness.plan} • {Math.max(1, branches.length - 1)} branch(es)
            </p>
          </div>
        </div>
      </ReusableCard>

      <ReusableCard
        title="Role & Branch Access Permissions"
        subtitle="Frontend-only permission matrix preview (no backend enforcement)"
      >
        <BusinessPermissionsPanel />
      </ReusableCard>
    </div>
  );
}
