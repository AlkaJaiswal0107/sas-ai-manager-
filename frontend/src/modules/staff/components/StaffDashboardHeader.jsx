import {
  CalendarCheck2,
  ClipboardList,
  IndianRupee,
  PlaneTakeoff,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableButton } from '@/components/ui';

/**
 * Staff & Workforce Management header, 4 summary cards, attendance progress bar, and quick actions.
 */
export function StaffDashboardHeader({
  totalStaff,
  presentToday,
  absentToday,
  onLeaveToday,
  notice,
  onMarkAttendance,
  onAddStaff,
  onViewPayroll,
  onAssignTask,
}) {
  const attendancePct =
    totalStaff > 0 ? Math.round((presentToday / totalStaff) * 100) : 0;

  const cards = [
    {
      label: 'Total Staff',
      value: totalStaff,
      sublabel: 'Number of registered employees',
      icon: Users,
      iconClass: 'bg-navy-50 text-navy-800 border-navy-200',
    },
    {
      label: 'Present Today',
      value: presentToday,
      sublabel: 'Employees who attended today',
      icon: UserCheck,
      iconClass: 'bg-success-50 text-success-700 border-success-200',
      valueClass: 'text-success-700',
    },
    {
      label: 'Absent Today',
      value: absentToday,
      sublabel: 'Employees who did not attend',
      icon: UserX,
      iconClass: 'bg-danger-50 text-danger-700 border-danger-200',
      valueClass: absentToday > 0 ? 'text-danger-700' : 'text-navy-950',
    },
    {
      label: 'On Leave',
      value: onLeaveToday,
      sublabel: 'Employees currently on approved leave',
      icon: PlaneTakeoff,
      iconClass: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Staff & Workforce Management"
        subtitle="Manage your employees, daily attendance, salaries and work assignments in one place."
        badge={notice ? <StatusBadge tone="success">{notice}</StatusBadge> : null}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={ClipboardList}
              onClick={onAssignTask}
            >
              Assign Task
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={IndianRupee}
              onClick={onViewPayroll}
            >
              View Payroll
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={UserPlus}
              onClick={onAddStaff}
            >
              Add Staff
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="primary"
              icon={CalendarCheck2}
              onClick={onMarkAttendance}
            >
              Mark Attendance
            </ReusableButton>
          </div>
        }
      />

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-navy-900">{c.label}</p>
                <p
                  className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${
                    c.valueClass || 'text-navy-950'
                  }`}
                >
                  {c.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">{c.sublabel}</p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${c.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Attendance Progress Bar */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-navy-900">
              Today&apos;s Attendance Progress
            </span>
            <span className="text-slate-500">
              — Present Staff / Total Staff
            </span>
          </div>
          <span className="font-bold text-navy-950 tabular-nums">
            {presentToday} / {totalStaff} ({attendancePct}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-success-600 transition-all duration-300"
            style={{ width: `${attendancePct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
