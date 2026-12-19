import { useState } from 'react';
import { Eye, RotateCcw, XCircle } from 'lucide-react';
import { useAiAgent } from '@/app/AiAgentContext';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';

const LIFECYCLE_STAGES = [
  'CREATED',
  'PLANNING',
  'RUNNING',
  'WAITING_FOR_APPROVAL',
  'COMPLETED',
];

function statusTone(status) {
  switch (status) {
    case 'COMPLETED':
      return 'success';
    case 'WAITING_FOR_APPROVAL':
      return 'warning';
    case 'FAILED':
    case 'CANCELLED':
      return 'danger';
    default:
      return 'info';
  }
}

export function TasksExecutionTab({ onSwitchTab }) {
  const { tasks, retryTask, cancelTask } = useAiAgent();
  const [selectedTask, setSelectedTask] = useState(null);

  const columns = [
    {
      key: 'id',
      header: 'Task ID',
      render: (t) => (
        <div>
          <p className="font-semibold text-navy-900">{t.id}</p>
          <p className="text-[11px] text-slate-500">{t.createdAt}</p>
        </div>
      ),
    },
    { key: 'agentName', header: 'Agent' },
    {
      key: 'instruction',
      header: 'Instruction',
      render: (t) => <span className="line-clamp-2 max-w-xs text-xs text-slate-700">{t.instruction}</span>,
    },
    { key: 'triggerSource', header: 'Trigger' },
    {
      key: 'status',
      header: 'Lifecycle Status',
      render: (t) => (
        <StatusBadge tone={statusTone(t.status)} dot>
          {t.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (t) => (
        <div className="flex justify-end gap-1.5">
          <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setSelectedTask(t)}>
            Inspect
          </ReusableButton>
          {t.status === 'WAITING_FOR_APPROVAL' && (
            <ReusableButton size="sm" variant="secondary" onClick={() => onSwitchTab?.('approvals')}>
              Review Approval
            </ReusableButton>
          )}
          {t.status === 'FAILED' && (
            <ReusableButton size="sm" variant="secondary" icon={RotateCcw} onClick={() => retryTask(t.id)}>
              Retry
            </ReusableButton>
          )}
          {['CREATED', 'PLANNING', 'RUNNING', 'WAITING_FOR_APPROVAL'].includes(t.status) && (
            <ReusableButton size="sm" variant="ghost" icon={XCircle} onClick={() => cancelTask(t.id)}>
              Cancel
            </ReusableButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <ReusableCard
        title="Task Execution Lifecycle"
        subtitle="Standardised orchestration pipeline: CREATED → PLANNING → RUNNING → WAITING_FOR_APPROVAL → COMPLETED / FAILED / CANCELLED"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {LIFECYCLE_STAGES.map((stage, i) => (
            <div key={stage} className="flex items-center gap-2">
              <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-semibold text-navy-900">
                {stage}
              </span>
              {i < LIFECYCLE_STAGES.length - 1 && <span className="text-slate-400">→</span>}
            </div>
          ))}
        </div>
      </ReusableCard>

      <ReusableTable columns={columns} data={tasks} />

      <Modal
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={`Task Execution Trace — ${selectedTask?.id || ''}`}
        size="lg"
      >
        {selectedTask && (
          <div className="space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div>
                <p className="text-slate-500">Agent</p>
                <p className="font-semibold text-navy-900">{selectedTask.agentName}</p>
              </div>
              <div>
                <p className="text-slate-500">Status & Duration</p>
                <p className="font-semibold text-navy-900">
                  {selectedTask.status} ({selectedTask.durationMs} ms)
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-slate-500">Data Accessed</p>
                <p className="font-medium text-slate-700">{(selectedTask.dataAccessed || []).join(' • ')}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-slate-500">Tools Executed</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {(selectedTask.toolsExecuted || []).map((tool) => (
                    <code key={tool} className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px]">
                      {tool}()
                    </code>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 font-semibold text-navy-900">Execution Steps</p>
              <div className="space-y-2">
                {(selectedTask.steps || []).map((s) => (
                  <div key={s.step} className="rounded-lg border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-navy-900">
                        Step {s.step}: {s.title}
                      </span>
                      <StatusBadge tone={statusTone(s.status)}>{s.status}</StatusBadge>
                    </div>
                    <p className="mt-1 text-slate-600">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3">
              <p className="font-semibold text-navy-900">Final Result</p>
              <p className="mt-1 text-slate-700">{selectedTask.finalResult}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
