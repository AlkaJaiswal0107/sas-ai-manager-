import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Bot,
  CheckCircle2,
  Clock,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { useAiAgent } from '@/app/AiAgentContext';
import { CATEGORY_AGENT_CAPABILITIES } from '../contracts/agentArchitecture';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';

const EXAMPLE_PROMPTS = [
  'Check my inventory, prepare purchase orders for low-stock products, identify customers with pending payments and prepare today’s business report.',
  'Check my entire inventory and prepare purchase orders for products that may run out within three days.',
  'Find customers who have not purchased from my store in the last 30 days and prepare WhatsApp follow-up messages.',
  "Check today's transactions and prepare a report of unpaid customer balances and unusual expenses.",
];

export function AgentWorkspaceTab({ onSwitchTab }) {
  const { selectedBusiness, branches, selectedBranchId, activeRole } = useWorkspace();
  const { agents, tasks, approvals, logs, dispatchInstruction } = useAiAgent();

  const [instruction, setInstruction] = useState('');
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [dispatchBanner, setDispatchBanner] = useState(null);

  const activeAgentCount = agents.filter((a) => a.status === 'Active').length;
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgressCount = tasks.filter((t) =>
    ['CREATED', 'PLANNING', 'RUNNING'].includes(t.status)
  ).length;
  const pendingApprovalCount = approvals.filter((a) => a.status === 'Pending').length;
  const failedCount = tasks.filter((t) => t.status === 'FAILED').length;

  const currentBranch =
    branches.find((b) => b.id === selectedBranchId)?.name || 'All Branches';
  const categoryCapabilities =
    CATEGORY_AGENT_CAPABILITIES[selectedBusiness.category] ||
    CATEGORY_AGENT_CAPABILITIES['General retail'];

  const toggleAgentSelection = (id) => {
    setSelectedAgents((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleDispatch = (e) => {
    e.preventDefault();
    const res = dispatchInstruction({
      instruction,
      selectedAgentIds: selectedAgents,
    });
    if (res.error) {
      setDispatchBanner({ type: 'error', text: res.error });
      return;
    }
    setDispatchBanner({
      type: 'success',
      text: `Dispatched ${res.createdTasks.length} agent task(s): ${res.createdTasks
        .map((t) => `${t.agentName} (${t.status})`)
        .join(', ')}.`,
    });
    setInstruction('');
    setSelectedAgents([]);
  };

  const kpis = [
    { label: 'Active Agents', value: activeAgentCount, icon: Bot, tone: 'bg-indigo-50 text-indigo-700' },
    { label: 'Completed Today', value: completedCount, icon: CheckCircle2, tone: 'bg-success-50 text-success-700' },
    { label: 'In Progress', value: inProgressCount, icon: Clock, tone: 'bg-electric-50 text-electric-700' },
    { label: 'Pending Approvals', value: pendingApprovalCount, icon: ShieldAlert, tone: pendingApprovalCount > 0 ? 'bg-warning-50 text-warning-700' : 'bg-slate-100 text-slate-600' },
    { label: 'Failed Tasks', value: failedCount, icon: AlertOctagon, tone: failedCount > 0 ? 'bg-danger-50 text-danger-700' : 'bg-slate-100 text-slate-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome & Workspace Scope */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-navy-900">
            Welcome to AI Agent Workspace — {selectedBusiness.name}
          </p>
          <p className="text-xs text-slate-600">
            Category: <strong>{selectedBusiness.category}</strong> • Branch: <strong>{currentBranch}</strong> • Role: <strong>{activeRole}</strong>
          </p>
        </div>
        <StatusBadge tone="info">DEMO WORKFLOWS (Frontend Simulation — Backend API Pending)</StatusBadge>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-card">
              <div>
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-navy-950 tabular-nums">{k.value}</p>
              </div>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${k.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Natural-Language Instruction & Multi-Agent Delegation */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ReusableCard
            title="Delegate Work to Specialised AI Agents"
            subtitle="Enter an operational instruction. The orchestrator checks permissions, selects specialised agents, executes permitted reads, and pauses for approvals."
            actions={<Sparkles className="h-4 w-4 text-indigo-600" />}
          >
            <form onSubmit={handleDispatch} className="space-y-4">
              <textarea
                rows={3}
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="e.g. Check my inventory, prepare purchase orders for low-stock products, identify customers with pending payments and prepare today's business report."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
              />

              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-600">
                  Target Agents (optional — leave unselected for automatic multi-agent routing):
                </p>
                <div className="flex flex-wrap gap-2">
                  {agents.map((a) => {
                    const selected = selectedAgents.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => toggleAgentSelection(a.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {a.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {dispatchBanner && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    dispatchBanner.type === 'error'
                      ? 'border-danger-200 bg-danger-50 text-danger-800'
                      : 'border-success-200 bg-success-50 text-success-800'
                  }`}
                >
                  {dispatchBanner.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <ReusableButton type="button" size="sm" variant="secondary" onClick={() => onSwitchTab('tasks')}>
                    View Tasks ({tasks.length})
                  </ReusableButton>
                  <ReusableButton type="button" size="sm" variant="secondary" onClick={() => onSwitchTab('approvals')}>
                    Approvals ({pendingApprovalCount})
                  </ReusableButton>
                </div>
                <ReusableButton type="submit" icon={Play}>
                  Execute Agent Task(s)
                </ReusableButton>
              </div>
            </form>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="mb-2 text-xs font-semibold text-slate-500">Quick Example Instructions:</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {EXAMPLE_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setInstruction(p)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </ReusableCard>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <ReusableCard
            title={`${selectedBusiness.category} Capabilities`}
            subtitle="Category-adapted agent focus"
          >
            <ul className="space-y-2 text-xs text-slate-700">
              {categoryCapabilities.map((cap) => (
                <li key={cap} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </ReusableCard>

          <ReusableCard
            title="Recent Agent Activity"
            actions={<Activity className="h-4 w-4 text-slate-400" />}
          >
            <div className="space-y-2.5 text-xs">
              {logs.slice(0, 5).map((l) => (
                <div key={l.id} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between font-medium text-navy-900">
                    <span>{l.agentName}</span>
                    <span className="text-[10px] text-slate-400">{l.time}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{l.event}</p>
                </div>
              ))}
            </div>
          </ReusableCard>
        </div>
      </div>
    </div>
  );
}
