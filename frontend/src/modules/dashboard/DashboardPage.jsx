import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckSquare,
  Download,
  FileText,
  IndianRupee,
  PackageX,
  Percent,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  Users,
} from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import {
  DASHBOARD_DATE_OPTIONS,
  getDashboardSnapshot,
  INITIAL_OPEN_ISSUES,
} from '@/mock-data/dashboard';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  ReusableButton,
  ReusableCard,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { DashboardCharts } from './components/DashboardCharts';
import { DrillDownDrawer } from './components/DrillDownDrawer';
import { IssueDetailModal } from './components/IssueDetailModal';
import { formatINR } from '@/utils/formatters';

export default function DashboardPage() {
  const {
    businesses,
    selectedBusinessId,
    setSelectedBusinessId,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    dateRange,
    setDateRange,
  } = useWorkspace();

  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState('2026-12-18');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [issues, setIssues] = useState(INITIAL_OPEN_ISSUES);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [issueStatusFilter, setIssueStatusFilter] = useState('');
  const [activeIssue, setActiveIssue] = useState(null);

  const [drillDown, setDrillDown] = useState(null);
  const [exportNotice, setExportNotice] = useState('');

  const snapshot = useMemo(
    () =>
      getDashboardSnapshot({
        businessId: selectedBusinessId,
        branchId: selectedBranchId,
        dateRange,
      }),
    [selectedBusinessId, selectedBranchId, dateRange]
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const handleCsvExport = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Business', snapshot.businessName],
      ['Date Range', dateRange],
      ['Total Sales', snapshot.kpis.totalSales],
      ['Total Orders', snapshot.kpis.totalOrders],
      ['Average Bill', snapshot.kpis.avgBill],
      ['Total Expenses', snapshot.kpis.totalExpenses],
      ['Customer Dues', snapshot.kpis.customerDues],
      ['Low Stock Items', snapshot.kpis.lowStockCount],
      ['Pending Tasks', snapshot.kpis.pendingTasksCount],
      [],
      ['Branch', 'Sales', 'Orders', 'Expenses'],
      ...snapshot.branchRows.map((r) => [r.branch, r.sales, r.orders, r.expenses]),
    ];

    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `business-overview-${selectedBusinessId}-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setExportNotice('CSV report downloaded');
    setTimeout(() => setExportNotice(''), 2500);
  };

  const handlePdfExport = () => {
    setExportNotice('Opening print/PDF dialog...');
    setTimeout(() => setExportNotice(''), 2000);
    window.print();
  };

  const filteredIssues = useMemo(() => {
    return issues.filter((item) => {
      const matchPriority = !priorityFilter || item.priority === priorityFilter;
      const matchStatus = !issueStatusFilter || item.status === issueStatusFilter;
      return matchPriority && matchStatus;
    });
  }, [issues, priorityFilter, issueStatusFilter]);

  const handleFollowUpIssue = (id, note) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Follow-up Sent',
              lastNote: note?.trim() || 'Follow-up reminder sent',
            }
          : item
      )
    );
    setActiveIssue(null);
  };

  const handleResolveIssue = (id) => {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Resolved' } : item
      )
    );
    setActiveIssue(null);
  };

  const kpiCards = [
    {
      key: 'sales',
      label: 'Total Sales',
      value: formatINR(snapshot.kpis.totalSales),
      delta: '+8.4% vs prev (Demo)',
      icon: IndianRupee,
      tone: 'bg-navy-50 text-navy-900',
      onClick: () =>
        setDrillDown({
          type: 'sales',
          title: 'Sales Source Records',
          subtitle: `${snapshot.businessName} • Demo invoices`,
        }),
    },
    {
      key: 'orders',
      label: 'Total Orders',
      value: snapshot.kpis.totalOrders,
      delta: '+5.1% vs prev (Demo)',
      icon: ShoppingBag,
      tone: 'bg-teal-50 text-teal-700',
      onClick: () =>
        setDrillDown({
          type: 'sales',
          title: 'Order & Bill Breakdown',
          subtitle: `${snapshot.businessName} • Demo orders`,
        }),
    },
    {
      key: 'avgBill',
      label: 'Average Bill',
      value: formatINR(snapshot.kpis.avgBill),
      delta: 'Per completed order',
      icon: Receipt,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      key: 'expenses',
      label: 'Total Expenses',
      value: formatINR(snapshot.kpis.totalExpenses),
      delta: 'Recorded day expenses',
      icon: TrendingDown,
      tone: 'bg-rose-50 text-rose-700',
    },
    {
      key: 'dues',
      label: 'Customer Dues',
      value: formatINR(snapshot.kpis.customerDues),
      delta: 'Click to view udhaar',
      icon: Users,
      tone: 'bg-amber-50 text-amber-700',
      onClick: () =>
        setDrillDown({
          type: 'dues',
          title: 'Customer Udhaar Dues',
          subtitle: 'Outstanding credit balances (Demo)',
        }),
    },
    {
      key: 'lowStock',
      label: 'Low Stock Items',
      value: snapshot.kpis.lowStockCount,
      delta: 'Needs reorder review',
      icon: PackageX,
      tone: 'bg-rose-50 text-rose-700',
      onClick: () =>
        setDrillDown({
          type: 'lowStock',
          title: 'Low Stock Inventory Alerts',
          subtitle: 'Items below minimum threshold (Demo)',
        }),
    },
    {
      key: 'tasks',
      label: 'Pending Tasks',
      value: snapshot.kpis.pendingTasksCount,
      delta: 'Click to inspect tasks',
      icon: CheckSquare,
      tone: 'bg-indigo-50 text-indigo-700',
      onClick: () =>
        setDrillDown({
          type: 'tasks',
          title: 'Pending Staff Tasks',
          subtitle: 'Open shift & follow-up tasks (Demo)',
        }),
    },
    {
      key: 'margin',
      label: 'Estimated Margin',
      value: 'View',
      delta: `${snapshot.kpis.estMarginPct}% est. (Demo)`,
      icon: Percent,
      tone: 'bg-teal-50 text-teal-700',
      onClick: () =>
        setDrillDown({
          type: 'margin',
          title: 'Estimated Margin Breakdown',
          subtitle: 'Calculated from demo unit costs',
          meta: snapshot.kpis,
        }),
    },
  ];

  const issueColumns = [
    {
      key: 'issue',
      header: 'Issue',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.issue}</p>
          <p className="text-xs text-slate-500">
            {row.branch} • {row.status}
          </p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <StatusBadge tone={row.priority === 'High' ? 'danger' : 'info'} dot>
          {row.priority}
        </StatusBadge>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">{row.source}</span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => setActiveIssue(row)}
          >
            {row.actionLabel}
          </ReusableButton>
          {row.status !== 'Resolved' && (
            <ReusableButton
              size="sm"
              variant="ghost"
              onClick={() => handleResolveIssue(row.id)}
            >
              Resolve
            </ReusableButton>
          )}
        </div>
      ),
    },
  ];

  const branchColumns = [
    {
      key: 'branch',
      header: 'Branch',
      render: (row) => (
        <span className="font-semibold text-navy-900">{row.branch}</span>
      ),
    },
    {
      key: 'sales',
      header: 'Sales',
      align: 'right',
      render: (row) => (
        <span className="font-medium text-navy-900">{formatINR(row.sales)}</span>
      ),
    },
    {
      key: 'orders',
      header: 'Orders',
      align: 'right',
    },
    {
      key: 'expenses',
      header: 'Expenses',
      align: 'right',
      render: (row) => (
        <span className="text-slate-700">{formatINR(row.expenses)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Overview"
        subtitle="Shared web layout configurable by business, branch, and date range. Values shown are demo data."
        badge={<StatusBadge tone="neutral">Demo Data</StatusBadge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {exportNotice && (
              <StatusBadge tone="success">{exportNotice}</StatusBadge>
            )}
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={RefreshCw}
              loading={isRefreshing}
              onClick={handleRefresh}
            >
              Refresh
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={Download}
              onClick={handleCsvExport}
            >
              Export CSV
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="primary"
              icon={FileText}
              onClick={handlePdfExport}
            >
              Export PDF
            </ReusableButton>
          </div>
        }
      />

      {/* Top Filter Bar */}
      <ReusableCard padding="sm">
        <div className="flex flex-wrap items-center gap-3">
          <FilterDropdown
            label="Business"
            value={selectedBusinessId}
            onChange={setSelectedBusinessId}
            options={businesses.map((b) => ({ value: b.id, label: b.name }))}
          />
          <FilterDropdown
            label="Branch"
            value={selectedBranchId}
            onChange={setSelectedBranchId}
            options={branches.map((br) => ({ value: br.id, label: br.name }))}
          />
          <FilterDropdown
            label="Date Range"
            value={dateRange}
            onChange={setDateRange}
            options={DASHBOARD_DATE_OPTIONS}
          />
          {dateRange === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
              />
            </div>
          )}
        </div>
      </ReusableCard>

      {/* 8 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const clickable = Boolean(card.onClick);
          return (
            <button
              key={card.key}
              type="button"
              onClick={card.onClick}
              disabled={!clickable}
              className={`text-left rounded-xl border border-slate-200 bg-white p-4 shadow-card transition-all ${
                clickable
                  ? 'cursor-pointer hover:border-teal-400 hover:shadow-card-hover'
                  : 'cursor-default'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-navy-950">
                    {card.value}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 truncate">
                    {card.delta}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Open Issues & Branch Performance */}
      <div className="grid gap-5 xl:grid-cols-2">
        <ReusableCard
          title="Open Issues and Next Actions"
          subtitle="Click an action to review, follow up, or mark resolved"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <FilterDropdown
                value={priorityFilter}
                onChange={setPriorityFilter}
                placeholder="All Priorities"
                options={[
                  { value: 'High', label: 'High' },
                  { value: 'Normal', label: 'Normal' },
                ]}
              />
              <FilterDropdown
                value={issueStatusFilter}
                onChange={setIssueStatusFilter}
                placeholder="All Statuses"
                options={[
                  { value: 'Open', label: 'Open' },
                  { value: 'Follow-up Sent', label: 'Follow-up Sent' },
                  { value: 'Resolved', label: 'Resolved' },
                ]}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              columns={issueColumns}
              data={filteredIssues}
              emptyTitle="No open issues"
              emptyDescription="All issues matching these filters are resolved."
            />
          </div>
        </ReusableCard>

        <ReusableCard
          title="Branch Performance / Report Drill-Down"
          subtitle="Click any branch row to inspect branch-level sales records"
          padding="none"
          actions={
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <AlertCircle className="h-3.5 w-3.5 text-teal-600" />
              <span>Interactive drill-down</span>
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              columns={branchColumns}
              data={snapshot.branchRows}
              onRowClick={(row) =>
                setDrillDown({
                  type: 'branch',
                  title: `${row.branch} — Performance Details`,
                  subtitle: `${snapshot.businessName} • Selected period`,
                  meta: row,
                })
              }
            />
          </div>
        </ReusableCard>
      </div>

      {/* Dashboard Charts */}
      <DashboardCharts
        salesTrend={snapshot.salesTrend}
        branchComparison={snapshot.allBranchComparison}
      />

      <DrillDownDrawer
        drillDown={drillDown}
        onClose={() => setDrillDown(null)}
      />

      <IssueDetailModal
        issue={activeIssue}
        isOpen={Boolean(activeIssue)}
        onClose={() => setActiveIssue(null)}
        onFollowUp={handleFollowUpIssue}
        onResolve={handleResolveIssue}
      />
    </div>
  );
}
