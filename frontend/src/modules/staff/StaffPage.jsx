import { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Users,
} from 'lucide-react';
import {
  INITIAL_ATTENDANCE,
  INITIAL_STAFF,
  INITIAL_TASKS,
} from '@/mock-data/staff';
import { Modal, ReusableButton } from '@/components/ui';
import { StaffDashboardHeader } from './components/StaffDashboardHeader';
import { DailyAttendanceTab } from './components/DailyAttendanceTab';
import { StaffDirectoryTab } from './components/StaffDirectoryTab';
import { AttendanceHistoryTab } from './components/AttendanceHistoryTab';
import { calcNetSalary, PayrollReviewTab } from './components/PayrollReviewTab';
import { StaffTasksTab } from './components/StaffTasksTab';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS = [
  { id: 'attendance', label: 'Daily Attendance', icon: CalendarCheck2 },
  { id: 'directory', label: 'Staff Directory', icon: Users },
  { id: 'history', label: 'Attendance History', icon: CalendarDays },
  { id: 'payroll', label: 'Payroll & Salary', icon: IndianRupee },
  { id: 'tasks', label: 'Staff Tasks', icon: ClipboardList },
];

const EMPTY_STAFF_FORM = {
  id: '',
  name: '',
  phone: '',
  role: 'Cashier',
  branch: 'Main Branch',
  shift: 'Morning (9 AM – 5 PM)',
  joiningDate: '2026-12-18',
  status: 'Active',
  basicSalary: 14000,
  allowances: 1000,
};

export default function StaffPage() {
  const [activeTab, setActiveTab] = useState('attendance');
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [attendance, setAttendance] = useState(INITIAL_ATTENDANCE);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [selectedDate, setSelectedDate] = useState('2026-12-18');
  const [historyInitialEmployee, setHistoryInitialEmployee] = useState(null);
  const [notice, setNotice] = useState('');

  // Add / Edit Staff Modal
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [staffForm, setStaffForm] = useState(EMPTY_STAFF_FORM);

  // Payslip & Task Modals
  const [payslipTarget, setPayslipTarget] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    assignedTo: INITIAL_STAFF[0].name,
    role: 'Storekeeper',
    branch: 'Main Branch',
    shift: 'Morning',
    priority: 'Normal',
    dueDate: '2026-12-19 17:00',
    criteria: 'Manager sign-off',
  });

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2800);
  };

  // Dashboard counts for selectedDate
  const todayStats = useMemo(() => {
    const dayRows = attendance.filter((r) => r.date === selectedDate);
    const presentToday = dayRows.filter(
      (r) =>
        r.status === 'Present' || r.status === 'Late' || r.status === 'Half Day'
    ).length;
    const absentToday = dayRows.filter((r) => r.status === 'Absent').length;
    const onLeaveToday = dayRows.filter((r) => r.status === 'Leave').length;

    return {
      totalStaff: staff.length,
      presentToday,
      absentToday,
      onLeaveToday,
    };
  }, [staff.length, attendance, selectedDate]);

  const handleSaveDailyAttendance = (date, draftMap) => {
    setAttendance((prev) => {
      const remaining = prev.filter((r) => r.date !== date);
      const updatedForDate = [];

      staff.forEach((member) => {
        const entry = draftMap[member.id];
        if (!entry?.status) return;
        updatedForDate.push({
          id: `ATT-${date}-${member.id}`,
          date,
          staffId: member.id,
          staffName: member.name,
          branch: member.branch,
          shift: member.shift.split(' ')[0],
          status: entry.status,
          checkInTime: entry.checkInTime || '—',
          reason: entry.reason || '',
          lateMins: Number(entry.lateMins || 0),
          overtimeHours: 0,
          halfDaySession: entry.halfDaySession,
          leaveType: entry.leaveType,
          leaveApproved: entry.leaveApproved,
          source: 'Manual Entry',
        });
      });

      return [...updatedForDate, ...remaining];
    });
    showNotice(`Attendance saved for ${date}`);
  };

  const openAddStaff = () => {
    setEditingStaffId(null);
    setStaffForm({
      ...EMPTY_STAFF_FORM,
      id: `STF-0${staff.length + 1}`,
      joiningDate: new Date().toISOString().slice(0, 10),
    });
    setStaffModalOpen(true);
  };

  const openEditStaff = (member) => {
    setEditingStaffId(member.id);
    setStaffForm({
      id: member.id,
      name: member.name,
      phone: member.phone || '',
      role: member.role,
      branch: member.branch,
      shift: member.shift,
      joiningDate: member.joiningDate,
      status: member.status,
      basicSalary: member.basicSalary,
      allowances: member.allowances,
    });
    setStaffModalOpen(true);
  };

  const handleSaveStaff = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim()) return;

    if (editingStaffId) {
      setStaff((prev) =>
        prev.map((s) =>
          s.id === editingStaffId
            ? {
                ...s,
                ...staffForm,
                basicSalary: Number(staffForm.basicSalary || 0),
                allowances: Number(staffForm.allowances || 0),
              }
            : s
        )
      );
      showNotice(`Updated ${staffForm.name}`);
    } else {
      setStaff((prev) => [
        {
          ...staffForm,
          id: staffForm.id.trim() || `STF-0${prev.length + 1}`,
          basicSalary: Number(staffForm.basicSalary || 12000),
          allowances: Number(staffForm.allowances || 1000),
          overtimePay: 0,
          deductions: 0,
          advances: 0,
          payrollStatus: 'Pending Review',
        },
        ...prev,
      ]);
      showNotice(`Added ${staffForm.name} to Staff Directory`);
    }

    setStaffModalOpen(false);
    setEditingStaffId(null);
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    setTasks((prev) => [
      {
        id: `TSK-${101 + prev.length}`,
        ...taskForm,
        status: 'Pending',
      },
      ...prev,
    ]);
    setTaskModalOpen(false);
    setTaskForm((p) => ({ ...p, title: '' }));
    showNotice('Task assigned');
  };

  return (
    <div className="space-y-5">
      {/* Phase 2: Staff & Workforce Management Dashboard */}
      <StaffDashboardHeader
        totalStaff={todayStats.totalStaff}
        presentToday={todayStats.presentToday}
        absentToday={todayStats.absentToday}
        onLeaveToday={todayStats.onLeaveToday}
        notice={notice}
        onMarkAttendance={() => setActiveTab('attendance')}
        onAddStaff={openAddStaff}
        onViewPayroll={() => setActiveTab('payroll')}
        onAssignTask={() => setTaskModalOpen(true)}
      />

      {/* Navigation Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full sm:min-w-0 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap',
                  active
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Daily Attendance (Primary Workspace) */}
      {activeTab === 'attendance' && (
        <DailyAttendanceTab
          staff={staff}
          attendanceRecords={attendance}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onSaveDailyAttendance={handleSaveDailyAttendance}
        />
      )}

      {/* Tab 2: Staff Directory */}
      {activeTab === 'directory' && (
        <StaffDirectoryTab
          staff={staff}
          onAddStaff={openAddStaff}
          onEditStaff={openEditStaff}
          onViewAttendance={(member) => {
            setHistoryInitialEmployee(member);
            setActiveTab('history');
          }}
        />
      )}

      {/* Tab 3: Attendance History */}
      {activeTab === 'history' && (
        <AttendanceHistoryTab
          staff={staff}
          attendanceRecords={attendance}
          referenceDate={selectedDate}
          initialEmployee={historyInitialEmployee}
          onClearInitialEmployee={() => setHistoryInitialEmployee(null)}
        />
      )}

      {/* Tab 4: Payroll & Salary */}
      {activeTab === 'payroll' && (
        <PayrollReviewTab
          staff={staff}
          attendanceRecords={attendance}
          onViewPayslip={(member) => setPayslipTarget(member)}
          onUpdatePayrollStatus={(staffId, status) => {
            setStaff((prev) =>
              prev.map((s) =>
                s.id === staffId ? { ...s, payrollStatus: status } : s
              )
            );
            showNotice(`Payroll status updated to ${status}`);
          }}
        />
      )}

      {/* Tab 5: Staff Tasks */}
      {activeTab === 'tasks' && (
        <StaffTasksTab
          tasks={tasks}
          staff={staff}
          onOpenAssignTask={() => setTaskModalOpen(true)}
          onUpdateTaskStatus={(taskId, status) => {
            setTasks((prev) =>
              prev.map((t) => (t.id === taskId ? { ...t, status } : t))
            );
          }}
          onReassignTask={(taskId, assignee) => {
            setTasks((prev) =>
              prev.map((t) =>
                t.id === taskId ? { ...t, assignedTo: assignee } : t
              )
            );
          }}
          onRemindEmployee={(name) => showNotice(`Reminder sent to ${name}`)}
        />
      )}

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        title={editingStaffId ? 'Edit Staff Member' : 'Add Staff Member'}
        subtitle="Enter personal, work, and salary details."
        size="lg"
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setStaffModalOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="staff-form" size="sm">
              {editingStaffId ? 'Save Changes' : 'Save Staff'}
            </ReusableButton>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSaveStaff} className="space-y-4 text-sm">
          {/* Personal Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800">
              Personal Details
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  required
                  value={staffForm.name}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Ramesh Kumar"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  value={staffForm.phone}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+91 98120 30101"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
            </div>
          </div>

          {/* Work Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800">
              Work Details
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Employee ID
                </label>
                <input
                  value={staffForm.id}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, id: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Job Role
                </label>
                <input
                  value={staffForm.role}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, role: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Branch
                </label>
                <input
                  value={staffForm.branch}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, branch: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Shift
                </label>
                <input
                  value={staffForm.shift}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, shift: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Joining Date
                </label>
                <input
                  type="date"
                  value={staffForm.joiningDate}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, joiningDate: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Employment Status
                </label>
                <select
                  value={staffForm.status}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, status: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
            </div>
          </div>

          {/* Salary Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800">
              Salary Details (Monthly)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Monthly Basic Salary (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={staffForm.basicSalary}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, basicSalary: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Monthly Allowances (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={staffForm.allowances}
                  onChange={(e) =>
                    setStaffForm((p) => ({ ...p, allowances: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
                />
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Payslip / Salary Details Modal */}
      <Modal
        isOpen={Boolean(payslipTarget)}
        onClose={() => setPayslipTarget(null)}
        title={payslipTarget ? `Salary Details — ${payslipTarget.name}` : ''}
        subtitle={
          payslipTarget
            ? `${payslipTarget.role} • ${payslipTarget.branch}`
            : ''
        }
        footer={
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setPayslipTarget(null)}
          >
            Close
          </ReusableButton>
        }
      >
        {payslipTarget && (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Basic Salary</span>
                <span className="tabular-nums">
                  {formatINR(payslipTarget.basicSalary)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Allowances</span>
                <span className="tabular-nums">
                  {formatINR(payslipTarget.allowances)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Overtime Pay</span>
                <span className="tabular-nums">
                  {formatINR(payslipTarget.overtimePay)}
                </span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Deductions</span>
                <span className="tabular-nums">
                  -{formatINR(payslipTarget.deductions)}
                </span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Advances Recovered</span>
                <span className="tabular-nums">
                  -{formatINR(payslipTarget.advances)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy-950">
                <div>
                  <span className="block">Net Payable</span>
                  <span className="block text-[11px] font-normal text-slate-500">
                    The final salary amount to be paid.
                  </span>
                </div>
                <span className="tabular-nums">
                  {formatINR(calcNetSalary(payslipTarget))}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Review-only salary preview. Salary disbursement is handled outside this software.
            </p>
          </div>
        )}
      </Modal>

      {/* Assign Task Modal */}
      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Assign Staff Task"
        subtitle="Give a daily task to an employee and set a due time."
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setTaskModalOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="task-form" size="sm">
              Assign Task
            </ReusableButton>
          </>
        }
      >
        <form
          id="task-form"
          onSubmit={handleCreateTask}
          className="grid gap-3 sm:grid-cols-2 text-sm"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Task Name *
            </label>
            <input
              required
              value={taskForm.title}
              onChange={(e) =>
                setTaskForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g. Restock dairy fridge & check expiry"
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Assigned Employee
            </label>
            <select
              value={taskForm.assignedTo}
              onChange={(e) =>
                setTaskForm((p) => ({ ...p, assignedTo: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
            >
              {staff.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Priority
            </label>
            <select
              value={taskForm.priority}
              onChange={(e) =>
                setTaskForm((p) => ({ ...p, priority: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
            >
              <option value="High">High</option>
              <option value="Normal">Normal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Due Date
            </label>
            <input
              value={taskForm.dueDate}
              onChange={(e) =>
                setTaskForm((p) => ({ ...p, dueDate: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Completion Note
            </label>
            <input
              value={taskForm.criteria}
              onChange={(e) =>
                setTaskForm((p) => ({ ...p, criteria: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
