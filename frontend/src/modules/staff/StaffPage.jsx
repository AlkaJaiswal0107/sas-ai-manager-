import { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Fingerprint,
  Plus,
  Receipt,
  UserPlus,
} from 'lucide-react';
import {
  INITIAL_ATTENDANCE,
  INITIAL_STAFF,
  INITIAL_TASKS,
} from '@/mock-data/staff';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

function calcNetSalary(s) {
  return (
    Number(s.basicSalary || 0) +
    Number(s.allowances || 0) +
    Number(s.overtimePay || 0) -
    Number(s.deductions || 0) -
    Number(s.advances || 0)
  );
}

export default function StaffPage() {
  const [activeTab, setActiveTab] = useState('staff');
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [attendance, setAttendance] = useState(INITIAL_ATTENDANCE);
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const [search, setSearch] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('');
  const [notice, setNotice] = useState('');

  // Modals
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    role: 'Cashier',
    branch: 'Main Branch',
    phone: '',
    shift: 'Morning (9 AM – 5 PM)',
    basicSalary: 14000,
  });

  const [attModalOpen, setAttModalOpen] = useState(false);
  const [attForm, setAttForm] = useState({
    staffId: INITIAL_STAFF[0].id,
    date: '2026-12-18',
    status: 'Present',
    lateMins: 0,
    overtimeHours: 0,
  });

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
    setTimeout(() => setNotice(''), 2500);
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim()) return;
    setStaff((prev) => [
      {
        id: `STF-0${prev.length + 1}`,
        ...staffForm,
        joiningDate: new Date().toISOString().slice(0, 10),
        status: 'Active',
        basicSalary: Number(staffForm.basicSalary || 12000),
        allowances: 1000,
        overtimePay: 0,
        deductions: 0,
        advances: 0,
        payrollStatus: 'Pending Review',
      },
      ...prev,
    ]);
    setAddStaffOpen(false);
    setStaffForm({
      name: '',
      role: 'Cashier',
      branch: 'Main Branch',
      phone: '',
      shift: 'Morning (9 AM – 5 PM)',
      basicSalary: 14000,
    });
  };

  const handleAddAttendance = (e) => {
    e.preventDefault();
    const member = staff.find((s) => s.id === attForm.staffId);
    if (!member) return;
    setAttendance((prev) => [
      {
        id: `ATT-${Date.now()}`,
        date: attForm.date,
        staffId: member.id,
        staffName: member.name,
        branch: member.branch,
        shift: member.shift.split(' ')[0],
        status: attForm.status,
        lateMins: Number(attForm.lateMins || 0),
        overtimeHours: Number(attForm.overtimeHours || 0),
        source: 'Manual Entry',
      },
      ...prev,
    ]);
    setAttModalOpen(false);
    showNotice(`Attendance logged for ${member.name}`);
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
  };

  const payrollSummary = useMemo(() => {
    const gross = staff.reduce(
      (sum, s) => sum + s.basicSalary + s.allowances + s.overtimePay,
      0
    );
    const deductions = staff.reduce(
      (sum, s) => sum + s.deductions + s.advances,
      0
    );
    return { gross, deductions, net: gross - deductions };
  }, [staff]);

  const filteredStaff = staff.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      s.branch.toLowerCase().includes(q)
    );
  });

  const filteredTasks = tasks.filter(
    (t) => !taskStatusFilter || t.status === taskStatusFilter
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff, Attendance, Payroll & Tasks"
        subtitle="Manage shifts, manual attendance, human-reviewed payroll, and role-based task assignments."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {notice && <StatusBadge tone="success">{notice}</StatusBadge>}
            <ReusableButton size="sm" variant="secondary" icon={Plus} onClick={() => setAttModalOpen(true)}>
              Log Attendance
            </ReusableButton>
            <ReusableButton size="sm" variant="primary" icon={UserPlus} onClick={() => setAddStaffOpen(true)}>
              Add Staff
            </ReusableButton>
          </div>
        }
      />

      {/* Tabs */}
      <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'staff', label: `Staff & Attendance (${staff.length})` },
          { id: 'payroll', label: 'Payroll Review' },
          { id: 'tasks', label: `Staff Tasks (${tasks.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === t.id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: STAFF & ATTENDANCE */}
      {activeTab === 'staff' && (
        <div className="space-y-5">
          <ReusableCard
            title="Staff Directory"
            padding="none"
            actions={
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, role, branch..."
                className="w-56"
              />
            }
          >
            <div className="p-4">
              <ReusableTable
                data={filteredStaff}
                columns={[
                  {
                    key: 'name',
                    header: 'Staff Member',
                    render: (r) => (
                      <div>
                        <p className="font-semibold text-navy-900">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.phone}</p>
                      </div>
                    ),
                  },
                  { key: 'role', header: 'Role' },
                  { key: 'branch', header: 'Branch' },
                  { key: 'shift', header: 'Shift' },
                  { key: 'joiningDate', header: 'Joined' },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Active' ? 'success' : 'warning'} dot>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ReusableCard title="Attendance, Lateness & Overtime Log" padding="none">
                <div className="p-4">
                  <ReusableTable
                    data={attendance}
                    columns={[
                      { key: 'date', header: 'Date' },
                      { key: 'staffName', header: 'Staff' },
                      { key: 'shift', header: 'Shift' },
                      {
                        key: 'status',
                        header: 'Status',
                        render: (r) => (
                          <StatusBadge
                            tone={
                              r.status === 'Present'
                                ? 'success'
                                : r.status === 'Late'
                                ? 'warning'
                                : 'info'
                            }
                            dot
                          >
                            {r.status}
                          </StatusBadge>
                        ),
                      },
                      { key: 'lateMins', header: 'Late (m)', align: 'right' },
                      { key: 'overtimeHours', header: 'OT (h)', align: 'right' },
                      { key: 'source', header: 'Source' },
                    ]}
                  />
                </div>
              </ReusableCard>
            </div>

            <div className="lg:col-span-4">
              <ReusableCard
                title="Biometric Attendance"
                subtitle="Future Integration Placeholder"
              >
                <div className="flex items-start gap-3 text-xs text-slate-600">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                    <Fingerprint className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-navy-900">
                      eSSL / ZKTeco Device Sync (Not Connected)
                    </p>
                    <p>
                      Hardware biometric SDK integration is outside this frontend-only phase. Use{' '}
                      <strong>Log Attendance</strong> for manual entries.
                    </p>
                    <StatusBadge tone="neutral">Placeholder Only</StatusBadge>
                  </div>
                </div>
              </ReusableCard>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PAYROLL REVIEW */}
      {activeTab === 'payroll' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Monthly Gross Salary</p>
              <p className="mt-1 text-2xl font-bold text-navy-950">{formatINR(payrollSummary.gross)}</p>
            </ReusableCard>
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Deductions & Advances</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">{formatINR(payrollSummary.deductions)}</p>
            </ReusableCard>
            <ReusableCard padding="md">
              <p className="text-xs text-slate-500">Net Payable (Human Review)</p>
              <p className="mt-1 text-2xl font-bold text-teal-700">{formatINR(payrollSummary.net)}</p>
            </ReusableCard>
          </div>

          <ReusableCard
            title="Monthly Payroll Summary"
            subtitle="Preview & human review workflow only. No automatic salary transfer."
            padding="none"
          >
            <div className="p-4">
              <ReusableTable
                data={staff}
                columns={[
                  { key: 'name', header: 'Staff' },
                  { key: 'basicSalary', header: 'Basic', align: 'right', render: (r) => formatINR(r.basicSalary) },
                  { key: 'allowances', header: 'Allowances', align: 'right', render: (r) => formatINR(r.allowances) },
                  { key: 'overtimePay', header: 'Overtime', align: 'right', render: (r) => formatINR(r.overtimePay) },
                  {
                    key: 'dedAdv',
                    header: 'Ded. / Adv.',
                    align: 'right',
                    render: (r) => formatINR(r.deductions + r.advances),
                  },
                  {
                    key: 'net',
                    header: 'Net Salary',
                    align: 'right',
                    render: (r) => <span className="font-bold text-navy-900">{formatINR(calcNetSalary(r))}</span>,
                  },
                  {
                    key: 'payrollStatus',
                    header: 'Review Status',
                    render: (r) => (
                      <StatusBadge tone={r.payrollStatus === 'Reviewed' ? 'success' : 'warning'} dot>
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
                        <ReusableButton size="sm" variant="ghost" icon={Receipt} onClick={() => setPayslipTarget(r)}>
                          Payslip
                        </ReusableButton>
                        {r.payrollStatus !== 'Reviewed' && (
                          <ReusableButton
                            size="sm"
                            variant="accent"
                            icon={CheckCircle2}
                            onClick={() =>
                              setStaff((prev) =>
                                prev.map((s) => (s.id === r.id ? { ...s, payrollStatus: 'Reviewed' } : s))
                              )
                            }
                          >
                            Mark Reviewed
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
      )}

      {/* TAB 3: STAFF TASKS */}
      {activeTab === 'tasks' && (
        <ReusableCard
          title="Staff Tasks & Assignment"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <FilterDropdown
                value={taskStatusFilter}
                onChange={setTaskStatusFilter}
                placeholder="All Statuses"
                options={[
                  { value: 'Pending', label: 'Pending' },
                  { value: 'In Progress', label: 'In Progress' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
              <ReusableButton size="sm" variant="primary" icon={ClipboardList} onClick={() => setTaskModalOpen(true)}>
                Assign Task
              </ReusableButton>
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredTasks}
              columns={[
                {
                  key: 'title',
                  header: 'Task',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.title}</p>
                      <p className="text-xs text-slate-500">Criteria: {r.criteria}</p>
                    </div>
                  ),
                },
                {
                  key: 'assignedTo',
                  header: 'Assigned To',
                  render: (r) => (
                    <select
                      aria-label={`Reassign ${r.title}`}
                      value={r.assignedTo}
                      onChange={(e) =>
                        setTasks((prev) =>
                          prev.map((t) => (t.id === r.id ? { ...t, assignedTo: e.target.value } : t))
                        )
                      }
                      className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                    >
                      {staff.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  ),
                },
                { key: 'branch', header: 'Branch / Shift', render: (r) => `${r.branch} (${r.shift})` },
                {
                  key: 'priority',
                  header: 'Priority',
                  render: (r) => (
                    <StatusBadge tone={r.priority === 'High' ? 'danger' : 'info'}>
                      {r.priority}
                    </StatusBadge>
                  ),
                },
                { key: 'dueDate', header: 'Due' },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.status === 'Completed'
                          ? 'success'
                          : r.status === 'In Progress'
                          ? 'info'
                          : 'warning'
                      }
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
                      {r.status !== 'Completed' && (
                        <>
                          <ReusableButton
                            size="sm"
                            variant="ghost"
                            icon={Bell}
                            onClick={() => showNotice(`Reminder sent to ${r.assignedTo}`)}
                          >
                            Remind
                          </ReusableButton>
                          <ReusableButton
                            size="sm"
                            variant="accent"
                            onClick={() =>
                              setTasks((prev) =>
                                prev.map((t) => (t.id === r.id ? { ...t, status: 'Completed' } : t))
                              )
                            }
                          >
                            Complete
                          </ReusableButton>
                        </>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={addStaffOpen}
        onClose={() => setAddStaffOpen(false)}
        title="Add Staff Member"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setAddStaffOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="staff-form" size="sm">Save Staff</ReusableButton>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleAddStaff} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Name *</label><input required value={staffForm.name} onChange={(e) => setStaffForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Role</label><input value={staffForm.role} onChange={(e) => setStaffForm((p) => ({ ...p, role: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Branch</label><input value={staffForm.branch} onChange={(e) => setStaffForm((p) => ({ ...p, branch: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Phone</label><input value={staffForm.phone} onChange={(e) => setStaffForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Shift</label><input value={staffForm.shift} onChange={(e) => setStaffForm((p) => ({ ...p, shift: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Basic Salary (₹)</label><input type="number" value={staffForm.basicSalary} onChange={(e) => setStaffForm((p) => ({ ...p, basicSalary: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* Manual Attendance Modal */}
      <Modal
        isOpen={attModalOpen}
        onClose={() => setAttModalOpen(false)}
        title="Manual Attendance Entry"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setAttModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="att-form" size="sm">Save Entry</ReusableButton>
          </>
        }
      >
        <form id="att-form" onSubmit={handleAddAttendance} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Staff Member</label>
            <select value={attForm.staffId} onChange={(e) => setAttForm((p) => ({ ...p, staffId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.branch})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Status</label>
            <select value={attForm.status} onChange={(e) => setAttForm((p) => ({ ...p, status: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Leave">Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="block text-xs font-medium text-slate-700">Late (mins)</label><input type="number" min={0} value={attForm.lateMins} onChange={(e) => setAttForm((p) => ({ ...p, lateMins: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
            <div><label className="block text-xs font-medium text-slate-700">Overtime (hrs)</label><input type="number" min={0} step="0.5" value={attForm.overtimeHours} onChange={(e) => setAttForm((p) => ({ ...p, overtimeHours: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          </div>
        </form>
      </Modal>

      {/* Payslip Preview Modal */}
      <Modal
        isOpen={Boolean(payslipTarget)}
        onClose={() => setPayslipTarget(null)}
        title={payslipTarget ? `Payslip Preview — ${payslipTarget.name}` : ''}
        subtitle={payslipTarget ? `${payslipTarget.role} • ${payslipTarget.branch}` : ''}
        footer={
          <ReusableButton size="sm" variant="secondary" onClick={() => setPayslipTarget(null)}>
            Close Preview
          </ReusableButton>
        }
      >
        {payslipTarget && (
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between"><span>Basic Salary</span><span>{formatINR(payslipTarget.basicSalary)}</span></div>
              <div className="flex justify-between"><span>Allowances</span><span>{formatINR(payslipTarget.allowances)}</span></div>
              <div className="flex justify-between"><span>Overtime Pay</span><span>{formatINR(payslipTarget.overtimePay)}</span></div>
              <div className="flex justify-between text-rose-700"><span>Deductions</span><span>-{formatINR(payslipTarget.deductions)}</span></div>
              <div className="flex justify-between text-rose-700"><span>Advances Recovered</span><span>-{formatINR(payslipTarget.advances)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy-950">
                <span>Net Payable (Preview)</span>
                <span>{formatINR(calcNetSalary(payslipTarget))}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Review-only payslip preview. Salary disbursement is handled outside this software.
            </p>
          </div>
        )}
      </Modal>

      {/* Assign Task Modal */}
      <Modal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Assign Staff Task"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setTaskModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="task-form" size="sm">Assign Task</ReusableButton>
          </>
        }
      >
        <form id="task-form" onSubmit={handleCreateTask} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="sm:col-span-2"><label className="block text-xs font-medium text-slate-700">Task Title *</label><input required value={taskForm.title} onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Assign To</label>
            <select value={taskForm.assignedTo} onChange={(e) => setTaskForm((p) => ({ ...p, assignedTo: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {staff.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Priority</label>
            <select value={taskForm.priority} onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="High">High</option>
              <option value="Normal">Normal</option>
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Due Date</label><input value={taskForm.dueDate} onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Completion Criteria</label><input value={taskForm.criteria} onChange={(e) => setTaskForm((p) => ({ ...p, criteria: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>
    </div>
  );
}
