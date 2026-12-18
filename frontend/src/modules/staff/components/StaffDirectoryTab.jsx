import { useMemo, useState } from 'react';
import { CalendarDays, Edit3, Eye, Phone, UserPlus } from 'lucide-react';
import { StatusBadge } from '@/components/common';
import {
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { StaffAvatar } from './StaffAvatar';
import { formatINR } from '@/utils/formatters';

/**
 * Staff Directory tab with employee summary, directory table, and View Profile action.
 */
export function StaffDirectoryTab({
  staff = [],
  onAddStaff,
  onEditStaff,
  onViewAttendance,
}) {
  const [search, setSearch] = useState('');
  const [profileTarget, setProfileTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        (s.phone && s.phone.toLowerCase().includes(q))
    );
  }, [staff, search]);

  const activeCount = staff.filter((s) => s.status === 'Active').length;
  const onLeaveCount = staff.filter((s) => s.status === 'On Leave').length;

  return (
    <div className="space-y-4">
      {/* Directory Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">Total Employees</p>
          <p className="mt-1 text-xl font-bold text-navy-950 tabular-nums">
            {staff.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Everyone registered in your shop
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">Active Employees</p>
          <p className="mt-1 text-xl font-bold text-success-700 tabular-nums">
            {activeCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Currently working in regular shifts
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">On Leave Today</p>
          <p className="mt-1 text-xl font-bold text-navy-950 tabular-nums">
            {onLeaveCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Employees marked on approved leave
          </p>
        </div>
      </div>

      {/* Employee Directory Table */}
      <ReusableCard
        title="Staff Directory"
        subtitle="A list of everyone working in your business. View and manage everyone working in your business."
        padding="none"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, phone..."
              className="w-56"
            />
            <ReusableButton
              size="sm"
              variant="primary"
              icon={UserPlus}
              onClick={onAddStaff}
            >
              Add Staff
            </ReusableButton>
          </div>
        }
      >
        <div className="p-4">
          <ReusableTable
            data={filtered}
            columns={[
              {
                key: 'name',
                header: 'Employee Name',
                render: (r) => (
                  <div className="flex items-center gap-3">
                    <StaffAvatar name={r.name} size="sm" />
                    <div>
                      <p className="font-semibold text-navy-900">{r.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {r.id}
                      </p>
                    </div>
                  </div>
                ),
              },
              { key: 'phone', header: 'Phone Number' },
              { key: 'role', header: 'Job Role' },
              { key: 'branch', header: 'Branch' },
              { key: 'shift', header: 'Shift' },
              { key: 'joiningDate', header: 'Joining Date' },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusBadge
                    tone={r.status === 'Active' ? 'success' : 'warning'}
                    dot
                  >
                    {r.status}
                  </StatusBadge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1">
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      icon={Eye}
                      onClick={() => setProfileTarget(r)}
                    >
                      View Profile
                    </ReusableButton>
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      icon={Edit3}
                      onClick={() => onEditStaff(r)}
                    >
                      Edit
                    </ReusableButton>
                    <ReusableButton
                      size="sm"
                      variant="secondary"
                      icon={CalendarDays}
                      onClick={() => onViewAttendance(r)}
                    >
                      Attendance
                    </ReusableButton>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>

      {/* View Employee Profile Modal */}
      <Modal
        isOpen={Boolean(profileTarget)}
        onClose={() => setProfileTarget(null)}
        title={profileTarget?.name}
        subtitle={
          profileTarget
            ? `${profileTarget.id} • ${profileTarget.role} • ${profileTarget.branch}`
            : ''
        }
        size="md"
        footer={
          profileTarget && (
            <>
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={CalendarDays}
                onClick={() => {
                  const target = profileTarget;
                  setProfileTarget(null);
                  onViewAttendance(target);
                }}
              >
                View Attendance
              </ReusableButton>
              <ReusableButton
                size="sm"
                icon={Edit3}
                onClick={() => {
                  const target = profileTarget;
                  setProfileTarget(null);
                  onEditStaff(target);
                }}
              >
                Edit Staff
              </ReusableButton>
            </>
          )
        }
      >
        {profileTarget && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <StaffAvatar name={profileTarget.name} size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-navy-950">
                    {profileTarget.name}
                  </p>
                  <StatusBadge
                    tone={
                      profileTarget.status === 'Active' ? 'success' : 'warning'
                    }
                    dot
                  >
                    {profileTarget.status}
                  </StatusBadge>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {profileTarget.phone || '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-slate-500">Job Role</span>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {profileTarget.role}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-slate-500">Branch</span>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {profileTarget.branch}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-slate-500">Shift Management</span>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {profileTarget.shift}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-slate-500">Joining Date</span>
                <p className="mt-0.5 font-semibold text-navy-900">
                  {profileTarget.joiningDate}
                </p>
              </div>
              <div className="col-span-2 rounded-lg border border-navy-200 bg-navy-50/30 p-3 flex items-center justify-between">
                <div>
                  <span className="text-navy-700">Monthly Salary (Basic + Allowances)</span>
                  <p className="text-[11px] text-slate-500">
                    Paid monthly after attendance &amp; payroll review
                  </p>
                </div>
                <p className="text-base font-bold text-navy-950 tabular-nums">
                  {formatINR(
                    Number(profileTarget.basicSalary || 0) +
                      Number(profileTarget.allowances || 0)
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
