import { useMemo, useState } from 'react';
import { useAiAgent } from '@/app/AiAgentContext';
import { StatusBadge } from '@/components/common';
import { ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';

export function AgentLogsTab() {
  const { logs, agents } = useAiAgent();
  const [agentFilter, setAgentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      const okAgent = !agentFilter || l.agentName === agentFilter;
      const okStatus = !statusFilter || l.status === statusFilter;
      const okBranch = !branchFilter || l.branchName?.toLowerCase().includes(branchFilter.toLowerCase());
      const okDate = !dateFilter || l.time?.startsWith(dateFilter);
      return okAgent && okStatus && okBranch && okDate;
    });
  }, [logs, agentFilter, statusFilter, branchFilter, dateFilter]);

  const columns = [
    { key: 'time', header: 'Timestamp' },
    { key: 'taskId', header: 'Task ID' },
    { key: 'agentName', header: 'Agent' },
    { key: 'branchName', header: 'Branch' },
    { key: 'event', header: 'Execution Event' },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <StatusBadge
          tone={
            l.status === 'Success'
              ? 'success'
              : l.status === 'Error'
                ? 'danger'
                : l.status === 'Warning'
                  ? 'warning'
                  : 'neutral'
          }
          dot
        >
          {l.status}
        </StatusBadge>
      ),
    },
  ];

  return (
    <ReusableCard
      title="Agent Activity & Audit Logs"
      subtitle="Immutable audit trail of agent instructions, tool calls, permission checks, and approval decisions"
    >
      <div className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-4">
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
          >
            <option value="">All Agents</option>
            {agents.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Warning">Warning</option>
            <option value="Error">Error</option>
          </select>
          <input
            type="text"
            placeholder="Filter branch..."
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
          />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
          />
        </div>

        <ReusableTable columns={columns} data={filteredLogs} />
      </div>
    </ReusableCard>
  );
}
