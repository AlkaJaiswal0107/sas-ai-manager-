import { Database, Lock, Server, Wrench } from 'lucide-react';
import { useAiAgent } from '@/app/AiAgentContext';
import {
  AGENT_TOOL_SCHEMAS,
  BACKEND_API_CONTRACTS,
  REQUIRED_DATABASE_ENTITIES,
} from '../contracts/agentArchitecture';
import { StatusBadge } from '@/components/common';
import { ReusableCard } from '@/components/ui';

export function AgentSettingsTab() {
  const { agentSettings, setAgentSettings } = useAiAgent();

  return (
    <div className="space-y-6">
      <ReusableCard
        title="Safety, Governance & Execution Limits"
        subtitle="Tenant isolation, role-based access control, idempotency, and mandatory human approvals"
        actions={<StatusBadge tone="info">Frontend Controls</StatusBadge>}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">AI Model Abstraction</label>
            <input
              value={agentSettings.modelProvider}
              onChange={(e) => setAgentSettings({ ...agentSettings, modelProvider: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Execution Timeout (sec)</label>
            <input
              type="number"
              value={agentSettings.executionTimeoutSec}
              onChange={(e) =>
                setAgentSettings({ ...agentSettings, executionTimeoutSec: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Daily Token Budget</label>
            <input
              type="number"
              value={agentSettings.dailyTokenBudget}
              onChange={(e) =>
                setAgentSettings({ ...agentSettings, dailyTokenBudget: Number(e.target.value) })
              }
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            ['requireApprovalForPO', 'Require approval for Purchase Orders'],
            ['requireApprovalForPriceChange', 'Require approval for Price / Discount changes'],
            ['requireApprovalForBulkMessaging', 'Require approval for Bulk WhatsApp/SMS'],
            ['requireApprovalForMarketing', 'Require approval for Marketing publication'],
            ['requireApprovalForFinanceAdjust', 'Require approval for Financial adjustments'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={agentSettings[key]}
                onChange={(e) => setAgentSettings({ ...agentSettings, [key]: e.target.checked })}
              />
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              {label}
            </label>
          ))}
        </div>
      </ReusableCard>

      {/* Backend API Contracts */}
      <ReusableCard
        title="Backend API Contracts (Required for Live Execution)"
        subtitle="Currently no backend server exists in this repository; implement these Node.js/Express endpoints to activate real autonomous agents"
        actions={<Server className="h-4 w-4 text-indigo-600" />}
      >
        <div className="space-y-2 text-xs">
          {BACKEND_API_CONTRACTS.map((api) => (
            <div key={api.endpoint} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={api.method === 'POST' ? 'primary' : 'info'}>{api.method}</StatusBadge>
                <code className="font-semibold text-navy-900">{api.endpoint}</code>
              </div>
              <p className="mt-1 text-slate-600">{api.purpose}</p>
            </div>
          ))}
        </div>
      </ReusableCard>

      {/* Agent Tool Schemas */}
      <ReusableCard
        title="Controlled Agent Tool Schemas"
        subtitle="Agents never receive unrestricted database access — all operations go through these validated, RBAC-checked tools"
        actions={<Wrench className="h-4 w-4 text-teal-600" />}
      >
        <div className="grid gap-2 sm:grid-cols-2 text-xs">
          {AGENT_TOOL_SCHEMAS.map((tool) => (
            <div key={tool.name} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <code className="font-semibold text-navy-900">{tool.name}()</code>
                <StatusBadge tone={tool.access.includes('WRITE') ? 'warning' : 'success'}>
                  {tool.access}
                </StatusBadge>
              </div>
              <p className="mt-1 text-slate-600">{tool.returns}</p>
              <p className="mt-1 font-mono text-[10px] text-slate-400">Params: {tool.parameters}</p>
            </div>
          ))}
        </div>
      </ReusableCard>

      {/* Required Database Entities */}
      <ReusableCard
        title="Required Database Entities"
        subtitle="Multi-tenant tables needed for persistent task state, approvals, schedules, and audit logs"
        actions={<Database className="h-4 w-4 text-navy-700" />}
      >
        <div className="grid gap-2 sm:grid-cols-2 text-xs">
          {REQUIRED_DATABASE_ENTITIES.map((ent) => (
            <div key={ent.table} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <code className="font-semibold text-navy-900">{ent.table}</code>
              <p className="mt-1 font-mono text-[11px] text-slate-600">{ent.columns}</p>
            </div>
          ))}
        </div>
      </ReusableCard>
    </div>
  );
}
