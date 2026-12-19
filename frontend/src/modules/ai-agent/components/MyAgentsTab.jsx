import { Bot, CheckCircle2, Play, Power, ShieldCheck, Wrench } from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { useAiAgent } from '@/app/AiAgentContext';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';

export function MyAgentsTab({ onDelegateSuccess }) {
  const { selectedBusiness } = useWorkspace();
  const { agents, toggleAgentStatus, dispatchInstruction } = useAiAgent();

  const handleQuickRun = (agent) => {
    dispatchInstruction({
      instruction: agent.samplePrompt,
      selectedAgentIds: [agent.id],
    });
    onDelegateSuccess?.();
  };

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {agents.map((agent) => {
        const isRelevant = agent.categoryRelevance.includes(selectedBusiness.category);
        return (
          <ReusableCard
            key={agent.id}
            title={agent.name}
            subtitle={agent.purpose}
            actions={
              <div className="flex items-center gap-2">
                {!isRelevant && <StatusBadge tone="neutral">Optional for {selectedBusiness.category}</StatusBadge>}
                <StatusBadge tone={agent.status === 'Active' ? 'success' : 'warning'} dot>
                  {agent.status}
                </StatusBadge>
              </div>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="font-semibold text-navy-900">Agent Instructions</p>
                <p className="mt-1 text-slate-600 leading-relaxed">{agent.instructions}</p>
              </div>

              <div>
                <p className="mb-1.5 font-semibold text-slate-700">Assigned Responsibilities</p>
                <ul className="space-y-1 text-slate-600">
                  {agent.responsibilities.map((r) => (
                    <li key={r} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mr-1">
                  <Wrench className="h-3 w-3" /> Tools:
                </span>
                {agent.tools.map((t) => (
                  <code key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-navy-800">
                    {t}()
                  </code>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                  Trigger: {agent.triggerConfig}
                </span>
                <div className="flex items-center gap-2">
                  <ReusableButton
                    size="sm"
                    variant="secondary"
                    icon={Power}
                    onClick={() => toggleAgentStatus(agent.id)}
                  >
                    {agent.status === 'Active' ? 'Pause' : 'Activate'}
                  </ReusableButton>
                  <ReusableButton
                    size="sm"
                    icon={Play}
                    disabled={agent.status !== 'Active'}
                    onClick={() => handleQuickRun(agent)}
                  >
                    Run Sample Task
                  </ReusableButton>
                </div>
              </div>
            </div>
          </ReusableCard>
        );
      })}
    </div>
  );
}
