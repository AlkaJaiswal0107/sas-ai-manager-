import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  CheckSquare,
  Download,
  FileText,
  IndianRupee,
  PackageX,
  Percent,
  Receipt,
  ShoppingBag,
  TrendingDown,
  Users,
} from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { BUSINESS_NAVIGATION } from '@/app/navigation';
import { getDashboardSnapshot, INITIAL_OPEN_ISSUES } from '@/mock-data/dashboard';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableButton } from '@/components/ui';
import { DashboardCharts } from './components/DashboardCharts';
import { IssueDetailModal } from './components/IssueDetailModal';
import { formatINR } from '@/utils/formatters';

const ISSUE_ROUTES = { Inventory: '/inventory', Purchases: '/purchases', Finance: '/finance' };

export default function DashboardPage() {
  const { selectedBusinessId, selectedBranchId, dateRange, activeRole } = useWorkspace();
  const [issues, setIssues] = useState(INITIAL_OPEN_ISSUES);
  const [activeIssue, setActiveIssue] = useState(null);
  const [exportNotice, setExportNotice] = useState('');

  const snapshot = useMemo(
    () => getDashboardSnapshot({ businessId: selectedBusinessId, branchId: selectedBranchId, dateRange }),
    [selectedBusinessId, selectedBranchId, dateRange]
  );
  const canAccess = (path) => {
    const item = BUSINESS_NAVIGATION.find((entry) => entry.path === path);
    return Boolean(item && (!item.allowedRoles || item.allowedRoles.includes(activeRole)));
  };

  const handleCsvExport = () => {
    const rows = [
      ['Metric', 'Value'], ['Business', snapshot.businessName], ['Date Range', dateRange],
      ['Total Sales', snapshot.kpis.totalSales], ['Total Orders', snapshot.kpis.totalOrders],
      ['Average Bill Value', snapshot.kpis.avgBill], ['Total Expenses', snapshot.kpis.totalExpenses],
      ['Customer Outstanding Dues', snapshot.kpis.customerDues], ['Low Stock Items', snapshot.kpis.lowStockCount],
      ['Pending Tasks', snapshot.kpis.pendingTasksCount], ['Estimated Margin %', snapshot.kpis.estMarginPct],
      [], ['Branch', 'Sales', 'Orders', 'Expenses'],
      ...snapshot.allBranchComparison.map((row) => [row.branch, row.sales, row.orders, row.expenses]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `business-overview-${selectedBusinessId}-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice('CSV exported');
    setTimeout(() => setExportNotice(''), 2500);
  };

  const handleFollowUpIssue = (id, note) => {
    setIssues((previous) => previous.map((issue) => issue.id === id
      ? { ...issue, status: 'Follow-up Sent', lastNote: note?.trim() || 'Follow-up reminder sent' }
      : issue));
    setActiveIssue(null);
  };
  const handleResolveIssue = (id) => {
    setIssues((previous) => previous.map((issue) => issue.id === id ? { ...issue, status: 'Resolved' } : issue));
    setActiveIssue(null);
  };

  const primaryMetrics = [
    { key: 'sales', label: 'Sales', value: formatINR(snapshot.kpis.totalSales), note: 'Money from completed sales', icon: IndianRupee, tone: 'bg-navy-50 text-navy-800', path: '/sales' },
    { key: 'orders', label: 'Orders & bills', value: snapshot.kpis.totalOrders, note: 'Completed customer orders', icon: ShoppingBag, tone: 'bg-indigo-50 text-indigo-700', path: '/sales' },
    { key: 'average', label: 'Average bill', value: formatINR(snapshot.kpis.avgBill), note: 'Typical amount per sale', icon: Receipt, tone: 'bg-electric-50 text-electric-700', path: '/sales' },
    { key: 'expenses', label: 'Shop expenses', value: formatINR(snapshot.kpis.totalExpenses), note: 'Expenses recorded', icon: TrendingDown, tone: 'bg-danger-50 text-danger-700', path: '/finance' },
  ];
  const moreMetrics = [
    { key: 'dues', label: 'Customers who owe', value: formatINR(snapshot.kpis.customerDues), note: 'Balances to collect', icon: Users, tone: 'bg-warning-50 text-warning-700', path: '/customers' },
    { key: 'stock', label: 'Items running low', value: snapshot.kpis.lowStockCount, note: 'May need reordering', icon: PackageX, tone: 'bg-danger-50 text-danger-700', path: '/inventory' },
    { key: 'tasks', label: 'Tasks to follow up', value: snapshot.kpis.pendingTasksCount, note: 'Staff tasks awaiting review', icon: CheckSquare, tone: 'bg-indigo-50 text-indigo-700', path: '/staff' },
    { key: 'margin', label: 'Estimated margin', value: `${snapshot.kpis.estMarginPct}%`, note: 'Estimate using saved item costs', icon: Percent, tone: 'bg-success-50 text-success-700', path: '/reports' },
  ];

  const visibleIssues = issues.filter((issue) => issue.status !== 'Resolved' && canAccess(ISSUE_ROUTES[issue.source]));

  const renderMetric = (metric, compact = false) => {
    const Icon = metric.icon;
    const content = compact ? (
      <div className="flex min-w-0 items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${metric.tone}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0"><span className="block text-xs font-medium leading-4 text-slate-600">{metric.label}</span><span className="mt-1 block text-base font-bold text-navy-900">{metric.value}</span></span>
      </div>
    ) : (
      <>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><p className="text-xs font-semibold text-slate-600">{metric.label}</p><p className="mt-1.5 break-words text-lg font-bold text-navy-900 sm:text-2xl">{metric.value}</p></div>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${metric.tone}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
        </div>
        <p className="mt-2 text-xs text-slate-500">{metric.note}</p>
      </>
    );
    const classes = `block rounded-xl border border-slate-200 bg-white p-3 shadow-card transition-colors hover:border-indigo-300 hover:shadow-card-hover focus-visible:outline-indigo-500 ${compact ? 'sm:p-4' : 'min-h-[104px] sm:p-4'}`;
    return canAccess(metric.path) ? <Link key={metric.key} to={metric.path} className={classes}>{content}</Link> : <div key={metric.key} className={classes}>{content}</div>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your shop, at a glance"
        subtitle={`${snapshot.businessName} · Sample figures for the branch and date selected above.`}
        actions={<div className="flex flex-wrap items-center gap-2">
          {exportNotice && <span role="status" className="text-xs font-medium text-success-700">{exportNotice}</span>}
          {canAccess('/reports') && <>
            <ReusableButton size="sm" variant="secondary" icon={Download} onClick={handleCsvExport}>Export CSV</ReusableButton>
            <ReusableButton size="sm" variant="primary" icon={FileText} onClick={() => window.print()}>Save as PDF</ReusableButton>
          </>}
        </div>}
      />

      <section aria-label="Shop performance" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-navy-900">Shop numbers</h2>
          <p className="text-xs text-slate-500">For the selected period · Demo data</p>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{primaryMetrics.map((metric) => renderMetric(metric))}</div>
        <h3 className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">More to keep an eye on</h3>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{moreMetrics.map((metric) => renderMetric(metric, true))}</div>
      </section>

      <section id="attention" aria-labelledby="attention-heading" className="space-y-3">
        <div className="flex items-center gap-2"><AlertCircle className="h-4 w-4 text-warning-600" aria-hidden="true" /><h2 id="attention-heading" className="text-base font-semibold text-navy-900">Things to check today</h2></div>
        <p className="-mt-2 text-sm text-slate-500">A short list of shop issues that may need your attention.</p>
        {visibleIssues.length ? <div className="space-y-2.5">
          {visibleIssues.map((issue) => {
            const path = ISSUE_ROUTES[issue.source];
            return <article key={issue.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${issue.priority === 'High' ? 'bg-danger-50 text-danger-700' : 'bg-warning-50 text-warning-700'}`}><AlertCircle className="h-4 w-4" aria-hidden="true" /></span>
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Link to={path} className="font-semibold text-navy-900 hover:text-indigo-700 hover:underline">{issue.issue}</Link><StatusBadge tone={issue.priority === 'High' ? 'danger' : 'warning'}>{issue.priority === 'High' ? 'Needs attention' : 'Check soon'}</StatusBadge></div><p className="mt-1 text-sm leading-5 text-slate-600">{issue.detail}</p><p className="mt-1 text-xs text-slate-400">{issue.branch} · {issue.source}</p></div>
              </div>
              <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0"><ReusableButton size="sm" variant="secondary" onClick={() => setActiveIssue(issue)}>Review</ReusableButton><Link to={path} className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50">Open {issue.source}<ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
            </article>;
          })}
        </div> : <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">You’re all caught up. No open items need your attention right now.</div>}
      </section>

      <DashboardCharts salesTrend={snapshot.salesTrend} branchComparison={snapshot.allBranchComparison} showBranchComparison={snapshot.allBranchComparison.length > 1} />

      <IssueDetailModal issue={activeIssue} isOpen={Boolean(activeIssue)} onClose={() => setActiveIssue(null)} onFollowUp={handleFollowUpIssue} onResolve={handleResolveIssue} />
    </div>
  );
}
