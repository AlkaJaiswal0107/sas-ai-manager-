import { useState } from 'react';
import { Clock, Play, Plus, Power } from 'lucide-react';
import { useAiAgent } from '@/app/AiAgentContext';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';

export function AutomationSchedulesTab({ onSwitchTab }) {
  const {
    automations,
    agents,
    toggleAutomation,
    addAutomation,
    runAutomationNow,
  } = useAiAgent();

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    agentId: agents[0]?.id || 'agent-inventory',
    triggerType: 'Scheduled',
    frequency: 'Daily',
    executionTime: '09:00',
    branchId: 'all',
    conditions: 'Expected stock <= minStock',
    actions: 'Check inventory and prepare PO draft for owner approval.',
    requiresApproval: true,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    addAutomation({
      ...form,
      agentIds: [form.agentId],
    });
    setCreateOpen(false);
    setForm({ ...form, name: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Clock className="h-4 w-4 text-indigo-600" />
          <span>
            Configure recurring schedules and event-triggered workflows with duplicate-run prevention.
          </span>
        </div>
        <ReusableButton size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
          New Automation
        </ReusableButton>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {automations.map((auto) => (
          <ReusableCard
            key={auto.id}
            title={auto.name}
            subtitle={`${auto.triggerType} • ${auto.frequency} (${auto.executionTime})`}
            actions={
              <StatusBadge tone={auto.enabled ? 'success' : 'neutral'} dot>
                {auto.enabled ? 'Enabled' : 'Disabled'}
              </StatusBadge>
            }
          >
            <div className="space-y-3 text-xs">
              <p className="text-slate-600">{auto.actions}</p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1">
                <p>
                  <strong>Agents:</strong>{' '}
                  {auto.agentIds
                    .map((id) => agents.find((a) => a.id === id)?.shortName || id)
                    .join(', ')}
                </p>
                <p>
                  <strong>Conditions:</strong> {auto.conditions}
                </p>
                <p>
                  <strong>Approval Required:</strong> {auto.requiresApproval ? 'Yes' : 'No (Read-Only)'} •{' '}
                  <strong>Last Run:</strong> {auto.lastRunAt}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <ReusableButton
                  size="sm"
                  variant="secondary"
                  icon={Power}
                  onClick={() => toggleAutomation(auto.id)}
                >
                  {auto.enabled ? 'Disable' : 'Enable'}
                </ReusableButton>
                <ReusableButton
                  size="sm"
                  icon={Play}
                  disabled={!auto.enabled}
                  onClick={() => {
                    runAutomationNow(auto);
                    onSwitchTab?.('tasks');
                  }}
                >
                  Run Demo Now
                </ReusableButton>
              </div>
            </div>
          </ReusableCard>
        ))}
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Agent Automation Workflow"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Workflow Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Evening Dairy Spoilage Check"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Agent</label>
              <select
                value={form.agentId}
                onChange={(e) => setForm({ ...form, agentId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Trigger Type</label>
              <select
                value={form.triggerType}
                onChange={(e) => setForm({ ...form, triggerType: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Event-Triggered">Event-Triggered</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Frequency</label>
              <input
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Execution Time</label>
              <input
                value={form.executionTime}
                onChange={(e) => setForm({ ...form, executionTime: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Actions</label>
            <textarea
              rows={2}
              value={form.actions}
              onChange={(e) => setForm({ ...form, actions: e.target.value })}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={form.requiresApproval}
              onChange={(e) => setForm({ ...form, requiresApproval: e.target.checked })}
            />
            Require Owner Approval before executing consequential actions
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <ReusableButton type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </ReusableButton>
            <ReusableButton type="submit">Save Automation</ReusableButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
