import { useState } from 'react';
import {
  Bot,
  Clock,
  FileText,
  ListChecks,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAiAgent } from '@/app/AiAgentContext';
import { PageHeader, StatusBadge } from '@/components/common';
import { cn } from '@/utils/cn';
import { AgentWorkspaceTab } from './components/AgentWorkspaceTab';
import { MyAgentsTab } from './components/MyAgentsTab';
import { TasksExecutionTab } from './components/TasksExecutionTab';
import { AutomationSchedulesTab } from './components/AutomationSchedulesTab';
import { ApprovalsTab } from './components/ApprovalsTab';
import { AgentLogsTab } from './components/AgentLogsTab';
import { AgentSettingsTab } from './components/AgentSettingsTab';

const TABS = [
  { id: 'workspace', label: 'Agent Workspace', icon: Sparkles },
  { id: 'agents', label: 'My Agents', icon: Bot },
  { id: 'tasks', label: 'Tasks & Execution', icon: ListChecks },
  { id: 'automations', label: 'Automation & Schedules', icon: Clock },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
  { id: 'logs', label: 'Agent Activity & Logs', icon: FileText },
  { id: 'settings', label: 'Agent Settings', icon: Settings },
];

export default function AiAgentPage() {
  const { approvals } = useAiAgent();
  const [activeTab, setActiveTab] = useState('workspace');
  const pendingCount = approvals.filter((a) => a.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Agent"
        subtitle="Delegate repetitive retail, procurement, finance, customer, staff, and marketing operations to specialised agents with human-in-the-loop approvals."
        badge={<StatusBadge tone="primary" dot>6 Specialised Agents (Demo Runtime)</StatusBadge>}
      />

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full sm:min-w-0 rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap',
                  active
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
                {tab.id === 'approvals' && pendingCount > 0 && (
                  <span
                    className={cn(
                      'ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      active ? 'bg-white/20 text-white' : 'bg-warning-100 text-warning-800'
                    )}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'workspace' && <AgentWorkspaceTab onSwitchTab={setActiveTab} />}
      {activeTab === 'agents' && <MyAgentsTab onDelegateSuccess={() => setActiveTab('tasks')} />}
      {activeTab === 'tasks' && <TasksExecutionTab onSwitchTab={setActiveTab} />}
      {activeTab === 'automations' && <AutomationSchedulesTab onSwitchTab={setActiveTab} />}
      {activeTab === 'approvals' && <ApprovalsTab />}
      {activeTab === 'logs' && <AgentLogsTab />}
      {activeTab === 'settings' && <AgentSettingsTab />}
    </div>
  );
}
