import { useState } from 'react';
import { Bell, CheckCircle2, ClipboardList, Eye } from 'lucide-react';
import { StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';

const DISPLAY_STATUS = (status) =>
  status === 'Pending' ? 'Not Started' : status;

/**
 * Simple Staff Tasks workspace for assigning daily shop work and tracking completion.
 */
export function StaffTasksTab({
  tasks = [],
  staff = [],
  onOpenAssignTask,
  onUpdateTaskStatus,
  onReassignTask,
  onRemindEmployee,
}) {
  const [statusFilter, setStatusFilter] = useState('');
  const [viewTask, setViewTask] = useState(null);

  const filteredTasks = tasks.filter((t) => {
    if (!statusFilter) return true;
    return DISPLAY_STATUS(t.status) === statusFilter;
  });

  return (
    <div className="space-y-4">
      <ReusableCard
        title="Staff Tasks"
        subtitle="Assign daily work and track what employees have completed."
        padding="none"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All Statuses"
              options={[
                { value: 'Not Started', label: 'Not Started' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
            <ReusableButton
              size="sm"
              variant="primary"
              icon={ClipboardList}
              onClick={onOpenAssignTask}
            >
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
                header: 'Task Name',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.title}</p>
                    <p className="text-xs text-slate-500">
                      {r.branch} ({r.shift})
                    </p>
                  </div>
                ),
              },
              {
                key: 'assignedTo',
                header: 'Assigned Employee',
                render: (r) => (
                  <select
                    aria-label={`Reassign ${r.title}`}
                    value={r.assignedTo}
                    onChange={(e) => onReassignTask(r.id, e.target.value)}
                    className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                ),
              },
              { key: 'dueDate', header: 'Due Date' },
              {
                key: 'priority',
                header: 'Priority',
                render: (r) => (
                  <StatusBadge tone={r.priority === 'High' ? 'danger' : 'info'}>
                    {r.priority}
                  </StatusBadge>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => {
                  const label = DISPLAY_STATUS(r.status);
                  return (
                    <StatusBadge
                      tone={
                        label === 'Completed'
                          ? 'success'
                          : label === 'In Progress'
                            ? 'info'
                            : 'warning'
                      }
                      dot
                    >
                      {label}
                    </StatusBadge>
                  );
                },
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
                      onClick={() => setViewTask(r)}
                    >
                      View
                    </ReusableButton>
                    {r.status !== 'Completed' && (
                      <>
                        <ReusableButton
                          size="sm"
                          variant="ghost"
                          icon={Bell}
                          onClick={() => onRemindEmployee(r.assignedTo)}
                        >
                          Remind
                        </ReusableButton>
                        <ReusableButton
                          size="sm"
                          variant="accent"
                          icon={CheckCircle2}
                          onClick={() => onUpdateTaskStatus(r.id, 'Completed')}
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

      {/* View & Update Task Modal */}
      <Modal
        isOpen={Boolean(viewTask)}
        onClose={() => setViewTask(null)}
        title={viewTask?.title}
        subtitle={
          viewTask
            ? `Assigned to ${viewTask.assignedTo} • Due ${viewTask.dueDate}`
            : ''
        }
        size="sm"
        footer={
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setViewTask(null)}
          >
            Close
          </ReusableButton>
        }
      >
        {viewTask && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
              <div>
                <span className="text-slate-500">Branch / Shift</span>
                <p className="font-semibold text-navy-900">
                  {viewTask.branch} ({viewTask.shift})
                </p>
              </div>
              <div>
                <span className="text-slate-500">Priority</span>
                <p className="font-semibold text-navy-900">
                  {viewTask.priority}
                </p>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Completion Criteria</span>
              <p className="mt-0.5 text-slate-700">{viewTask.criteria}</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Update Status
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: 'Pending', label: 'Not Started' },
                  { value: 'In Progress', label: 'In Progress' },
                  { value: 'Completed', label: 'Completed' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onUpdateTaskStatus(viewTask.id, opt.value);
                      setViewTask((prev) =>
                        prev ? { ...prev, status: opt.value } : null
                      );
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      viewTask.status === opt.value
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
