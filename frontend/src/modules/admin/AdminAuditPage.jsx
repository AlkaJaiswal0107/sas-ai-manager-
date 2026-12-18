import { useMemo, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_INTEGRATIONS,
} from '@/mock-data/adminMockData';
import { PageHeader, StatusBadge } from '@/components/common';
import { FilterDropdown, ReusableCard, SearchInput } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';

const AUDIT_TONE = {
  Success: 'success',
  Completed: 'primary',
  Warning: 'warning',
};

const CONNECTION_TONE = {
  Connected: 'success',
  Configured: 'info',
  Pending: 'warning',
};

export default function AdminAuditPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_AUDIT_LOGS.filter((log) => {
      const matchesSearch =
        !q ||
        log.activity.toLowerCase().includes(q) ||
        log.business.toLowerCase().includes(q) ||
        log.performedBy.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || log.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const auditColumns = [
    {
      key: 'activity',
      header: 'Activity',
      render: (row) => (
        <span className="font-medium text-navy-900">{row.activity}</span>
      ),
    },
    { key: 'business', header: 'Business' },
    { key: 'performedBy', header: 'Performed By' },
    {
      key: 'dateTime',
      header: 'Date & Time',
      render: (row) => (
        <span className="text-xs text-slate-500">{row.dateTime}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge tone={AUDIT_TONE[row.status] || 'neutral'} dot>
          {row.status}
        </StatusBadge>
      ),
    },
  ];

  const integrationColumns = [
    {
      key: 'providerName',
      header: 'Provider Name',
      render: (row) => (
        <span className="font-semibold text-navy-900">{row.providerName}</span>
      ),
    },
    { key: 'category', header: 'Integration Category' },
    {
      key: 'connectionStatus',
      header: 'Connection Status',
      render: (row) => (
        <StatusBadge tone={CONNECTION_TONE[row.connectionStatus] || 'neutral'} dot>
          {row.connectionStatus}
        </StatusBadge>
      ),
    },
    {
      key: 'approvalStatus',
      header: 'Account / Approval Status',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.approvalStatus}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit & Integrations"
        subtitle="Platform-level sensitive action logs and official third-party provider approval status."
      />

      <ReusableCard
        title="Platform Audit Log"
        subtitle="Tracks tenant changes, AI quota top-ups, and permission updates."
        padding="none"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activity or business..."
              className="w-56"
            />
            <FilterDropdown
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All Statuses"
              options={[
                { value: 'Success', label: 'Success' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Warning', label: 'Warning' },
              ]}
            />
          </div>
        }
      >
        <div className="p-4">
          <ReusableTable columns={auditColumns} data={filteredLogs} />
        </div>
      </ReusableCard>

      <ReusableCard
        title="Official Integrations & Provider Approvals"
        subtitle="Sample provider readiness status. External services are not connected in this frontend-only phase."
        padding="none"
      >
        <div className="p-4">
          <ReusableTable columns={integrationColumns} data={INITIAL_INTEGRATIONS} />
        </div>
      </ReusableCard>
    </div>
  );
}
