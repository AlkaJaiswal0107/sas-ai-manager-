import { useMemo } from 'react';
import { CheckCircle2, IndianRupee, Receipt } from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { StaffAvatar } from './StaffAvatar';
import { formatINR } from '@/utils/formatters';

export function calcNetSalary(s) {
  return (
    Number(s.basicSalary || 0) +
    Number(s.allowances || 0) +
    Number(s.overtimePay || 0) -
    Number(s.deductions || 0) -
    Number(s.advances || 0)
  );
}

/**
 * Payroll & Salary tab preserving human-reviewed workflow without automatic deductions.
 */
export function PayrollReviewTab({
  staff = [],
  attendanceRecords = [],
  onViewPayslip,
  onUpdatePayrollStatus,
}) {
  const summary = useMemo(() => {
    let totalMonthly = 0;
    let pendingAmount = 0;
    let paidAmount = 0;
    let awaitingCount = 0;

    staff.forEach((s) => {
      const net = calcNetSalary(s);
      totalMonthly += net;
      if (s.payrollStatus === 'Paid' || s.payrollStatus === 'Reviewed') {
        paidAmount += net;
      } else {
        pendingAmount += net;
        awaitingCount += 1;
      }
    });

    return { totalMonthly, pendingAmount, paidAmount, awaitingCount };
  }, [staff]);

  const getAttendanceSnippet = (staffId) => {
    const rows = attendanceRecords.filter((r) => r.staffId === staffId);
    const present = rows.filter(
      (r) => r.status === 'Present' || r.status === 'Late'
    ).length;
    const absent = rows.filter((r) => r.status === 'Absent').length;
    return `${present} Present • ${absent} Absent`;
  };

  return (
    <div className="space-y-5">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">
            Total Monthly Salary
          </p>
          <p className="mt-1 text-xl font-bold text-navy-950 tabular-nums">
            {formatINR(summary.totalMonthly)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Total net payable across all staff
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">Salary Pending</p>
          <p className="mt-1 text-xl font-bold text-warning-700 tabular-nums">
            {formatINR(summary.pendingAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Waiting for review or payment
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">Salary Paid</p>
          <p className="mt-1 text-xl font-bold text-success-700 tabular-nums">
            {formatINR(summary.paidAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Reviewed &amp; settled this month
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-navy-900">
            Employees Awaiting Payment
          </p>
          <p className="mt-1 text-xl font-bold text-navy-950 tabular-nums">
            {summary.awaitingCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Staff pending salary review
          </p>
        </div>
      </div>

      {/* Payroll Review Table */}
      <ReusableCard
        title="Payroll & Salary"
        subtitle="Payroll Review — Check employee salaries before payment. Review employee salaries, attendance and payment records."
        padding="none"
      >
        <div className="p-4">
          <ReusableTable
            data={staff}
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
                key: 'monthlySalary',
                header: 'Monthly Salary',
                align: 'right',
                render: (r) => (
                  <span className="tabular-nums">
                    {formatINR(
                      Number(r.basicSalary || 0) + Number(r.allowances || 0)
                    )}
                  </span>
                ),
              },
              {
                key: 'attendanceSummary',
                header: (
                  <div>
                    <span className="block">Attendance Summary</span>
                    <span className="block text-[10px] font-normal normal-case text-slate-400">
                      Days worked or absent
                    </span>
                  </div>
                ),
                render: (r) => (
                  <span className="text-xs text-slate-600">
                    {getAttendanceSnippet(r.id)}
                  </span>
                ),
              },
              {
                key: 'dedAdv',
                header: 'Deductions',
                align: 'right',
                render: (r) => (
                  <span className="text-rose-700 tabular-nums">
                    {formatINR(
                      Number(r.deductions || 0) + Number(r.advances || 0)
                    )}
                  </span>
                ),
              },
              {
                key: 'net',
                align: 'right',
                header: (
                  <div className="text-right">
                    <span className="block">Net Payable</span>
                    <span className="block text-[10px] font-normal normal-case text-slate-400">
                      Final salary to be paid
                    </span>
                  </div>
                ),
                render: (r) => (
                  <span className="font-bold text-navy-950 tabular-nums">
                    {formatINR(calcNetSalary(r))}
                  </span>
                ),
              },
              {
                key: 'payrollStatus',
                header: 'Payment Status',
                render: (r) => (
                  <StatusBadge
                    tone={
                      r.payrollStatus === 'Paid'
                        ? 'success'
                        : r.payrollStatus === 'Reviewed'
                          ? 'info'
                          : 'warning'
                    }
                    dot
                  >
                    {r.payrollStatus}
                  </StatusBadge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1.5">
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      icon={Receipt}
                      onClick={() => onViewPayslip(r)}
                    >
                      Salary Details
                    </ReusableButton>
                    {r.payrollStatus === 'Pending Review' && (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={CheckCircle2}
                        onClick={() =>
                          onUpdatePayrollStatus(r.id, 'Reviewed')
                        }
                      >
                        Review Payroll
                      </ReusableButton>
                    )}
                    {r.payrollStatus === 'Reviewed' && (
                      <ReusableButton
                        size="sm"
                        variant="accent"
                        icon={IndianRupee}
                        onClick={() => onUpdatePayrollStatus(r.id, 'Paid')}
                      >
                        Mark Paid
                      </ReusableButton>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
