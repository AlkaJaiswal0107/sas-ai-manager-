import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Eye, Fingerprint } from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { StaffAvatar } from './StaffAvatar';
import { cn } from '@/utils/cn';

const PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom Date Range' },
];

/**
 * Attendance History & Reports with period selector and individual employee history drill-down.
 */
export function AttendanceHistoryTab({
  staff = [],
  attendanceRecords = [],
  referenceDate = '2026-12-18',
  initialEmployee = null,
  onClearInitialEmployee,
}) {
  const [period, setPeriod] = useState('month');
  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState(referenceDate);
  const [historyTarget, setHistoryTarget] = useState(initialEmployee);

  useEffect(() => {
    if (initialEmployee) {
      setHistoryTarget(initialEmployee);
      onClearInitialEmployee?.();
    }
  }, [initialEmployee, onClearInitialEmployee]);

  const filteredRecords = useMemo(() => {
    const ref = new Date(referenceDate);
    return attendanceRecords.filter((rec) => {
      if (period === 'today') return rec.date === referenceDate;
      if (period === 'week') {
        const d = new Date(rec.date);
        const diffDays = (ref - d) / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 6;
      }
      if (period === 'month') {
        return rec.date.slice(0, 7) === referenceDate.slice(0, 7);
      }
      // custom
      return (
        (!customStart || rec.date >= customStart) &&
        (!customEnd || rec.date <= customEnd)
      );
    });
  }, [attendanceRecords, period, referenceDate, customStart, customEnd]);

  const summaryByEmployee = useMemo(() => {
    return staff.map((member) => {
      const rows = filteredRecords.filter((r) => r.staffId === member.id);
      return {
        ...member,
        present: rows.filter((r) => r.status === 'Present').length,
        absent: rows.filter((r) => r.status === 'Absent').length,
        leave: rows.filter((r) => r.status === 'Leave').length,
        late: rows.filter((r) => r.status === 'Late').length,
        halfDay: rows.filter((r) => r.status === 'Half Day').length,
      };
    });
  }, [staff, filteredRecords]);

  const individualRecords = useMemo(() => {
    if (!historyTarget) return [];
    return filteredRecords
      .filter((r) => r.staffId === historyTarget.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredRecords, historyTarget]);

  return (
    <div className="space-y-4">
      <ReusableCard
        title="Attendance Summary"
        subtitle="A quick overview of the days an employee attended work."
        actions={
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  period === p.id
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        }
      >
        {period === 'custom' && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <span>From:</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-8 rounded border border-slate-300 bg-white px-2"
              />
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <span>To:</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-8 rounded border border-slate-300 bg-white px-2"
              />
            </label>
          </div>
        )}

        <ReusableTable
          data={summaryByEmployee}
          columns={[
            {
              key: 'name',
              header: 'Employee Name',
              render: (r) => (
                <div className="flex items-center gap-2.5">
                  <StaffAvatar name={r.name} size="sm" />
                  <div>
                    <p className="font-semibold text-navy-900">{r.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {r.role} • {r.branch}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: 'present',
              header: 'Days Present',
              align: 'right',
              render: (r) => (
                <span className="font-semibold text-success-700 tabular-nums">
                  {r.present}
                </span>
              ),
            },
            {
              key: 'absent',
              header: 'Days Absent',
              align: 'right',
              render: (r) => (
                <span className="font-semibold text-danger-700 tabular-nums">
                  {r.absent}
                </span>
              ),
            },
            {
              key: 'leave',
              header: 'Days on Leave',
              align: 'right',
              render: (r) => <span className="tabular-nums">{r.leave}</span>,
            },
            {
              key: 'late',
              header: 'Late Arrivals',
              align: 'right',
              render: (r) => (
                <span className="font-medium text-warning-700 tabular-nums">
                  {r.late}
                </span>
              ),
            },
            {
              key: 'halfDay',
              header: 'Half Days',
              align: 'right',
              render: (r) => <span className="tabular-nums">{r.halfDay}</span>,
            },
            {
              key: 'actions',
              header: 'History',
              align: 'right',
              render: (r) => (
                <ReusableButton
                  size="sm"
                  variant="secondary"
                  icon={Eye}
                  onClick={() => setHistoryTarget(r)}
                >
                  View History
                </ReusableButton>
              ),
            },
          ]}
        />
      </ReusableCard>

      {/* Biometric Placeholder preserved cleanly */}
      <ReusableCard
        title="Biometric Attendance Sync"
        subtitle="Optional hardware integration placeholder (manual Daily Attendance is active)"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
              <Fingerprint className="h-4 w-4" />
            </div>
            <p>
              eSSL / ZKTeco biometric devices are not connected in this frontend-only phase. Use <strong>Daily Attendance</strong> to mark and save team attendance.
            </p>
          </div>
          <StatusBadge tone="neutral">Placeholder Only</StatusBadge>
        </div>
      </ReusableCard>

      {/* Individual Employee Attendance History Modal */}
      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={
          historyTarget ? `Attendance History — ${historyTarget.name}` : ''
        }
        subtitle={
          historyTarget
            ? `${historyTarget.role} • ${historyTarget.branch} • ${historyTarget.shift}`
            : ''
        }
        size="lg"
        footer={
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setHistoryTarget(null)}
          >
            Close
          </ReusableButton>
        }
      >
        {historyTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CalendarDays className="h-4 w-4 text-navy-700" />
              <span>
                Showing {individualRecords.length} attendance record(s) for the selected period.
              </span>
            </div>
            <ReusableTable
              data={individualRecords}
              emptyTitle="No attendance records in this period"
              emptyDescription="Mark attendance in Daily Attendance to see records here."
              columns={[
                { key: 'date', header: 'Date' },
                { key: 'shift', header: 'Shift' },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.status === 'Present'
                          ? 'success'
                          : r.status === 'Absent'
                            ? 'danger'
                            : r.status === 'Late'
                              ? 'warning'
                              : 'neutral'
                      }
                      dot
                    >
                      {r.status === 'Leave' ? 'On Leave' : r.status}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'checkInTime',
                  header: 'Check-in',
                  render: (r) => r.checkInTime || '—',
                },
                {
                  key: 'lateMins',
                  header: 'Late (mins)',
                  align: 'right',
                },
                { key: 'source', header: 'Source' },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
