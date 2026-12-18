import { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { ReusableButton } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import {
  MOCK_CUSTOMER_DUES,
  MOCK_LOW_STOCK_ALERTS,
  MOCK_PENDING_TASKS,
  MOCK_SALES_RECORDS,
} from '@/mock-data/dashboard';
import { formatINR } from '@/utils/formatters';

/**
 * Slide-over drill-down drawer showing underlying source records for KPI cards and branches.
 */
export function DrillDownDrawer({ drillDown, onClose }) {
  useEffect(() => {
    if (!drillDown) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drillDown, onClose]);

  if (!drillDown) return null;

  const renderContent = () => {
    switch (drillDown.type) {
      case 'sales':
        return (
          <ReusableTable
            data={MOCK_SALES_RECORDS}
            columns={[
              { key: 'id', header: 'Bill #' },
              { key: 'time', header: 'Time' },
              { key: 'branch', header: 'Branch' },
              { key: 'customer', header: 'Customer' },
              {
                key: 'tender',
                header: 'Tender',
                render: (r) => <StatusBadge tone="neutral">{r.tender}</StatusBadge>,
              },
              {
                key: 'amount',
                header: 'Amount',
                align: 'right',
                render: (r) => (
                  <span className="font-semibold text-navy-900">
                    {formatINR(r.amount)}
                  </span>
                ),
              },
            ]}
          />
        );

      case 'dues':
        return (
          <ReusableTable
            data={MOCK_CUSTOMER_DUES}
            columns={[
              { key: 'customer', header: 'Customer' },
              { key: 'phone', header: 'Phone' },
              { key: 'branch', header: 'Branch' },
              {
                key: 'ageing',
                header: 'Ageing',
                render: (r) => <StatusBadge tone="warning">{r.ageing}</StatusBadge>,
              },
              {
                key: 'dueAmount',
                header: 'Due',
                align: 'right',
                render: (r) => (
                  <span className="font-semibold text-rose-700">
                    {formatINR(r.dueAmount)}
                  </span>
                ),
              },
            ]}
          />
        );

      case 'lowStock':
        return (
          <ReusableTable
            data={MOCK_LOW_STOCK_ALERTS}
            columns={[
              { key: 'item', header: 'Item' },
              { key: 'branch', header: 'Branch' },
              {
                key: 'current',
                header: 'In Stock',
                align: 'right',
                render: (r) => (
                  <StatusBadge tone="danger">{r.current} units</StatusBadge>
                ),
              },
              { key: 'minLevel', header: 'Min Level', align: 'right' },
              {
                key: 'suggestedReorder',
                header: 'Suggested Reorder',
                align: 'right',
                render: (r) => (
                  <span className="font-semibold text-teal-700">
                    +{r.suggestedReorder}
                  </span>
                ),
              },
            ]}
          />
        );

      case 'tasks':
        return (
          <ReusableTable
            data={MOCK_PENDING_TASKS}
            columns={[
              { key: 'task', header: 'Task' },
              { key: 'assignee', header: 'Assignee' },
              { key: 'branch', header: 'Branch' },
              { key: 'due', header: 'Due' },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusBadge tone={r.status === 'Overdue' ? 'danger' : 'info'}>
                    {r.status}
                  </StatusBadge>
                ),
              },
            ]}
          />
        );

      case 'margin':
        return (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Sales (Demo)</p>
                <p className="mt-1 text-lg font-bold text-navy-900">
                  {formatINR(drillDown.meta?.totalSales || 0)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Est. Gross Margin</p>
                <p className="mt-1 text-lg font-bold text-teal-700">
                  {drillDown.meta?.estMarginPct ?? 0}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Est. Profit</p>
                <p className="mt-1 text-lg font-bold text-navy-900">
                  {formatINR(drillDown.meta?.estMarginValue || 0)}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Estimated margins are calculated where product purchase costs are available in demo records.
            </p>
          </div>
        );

      case 'branch':
        return (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Branch Sales</p>
                <p className="mt-1 text-lg font-bold text-navy-900">
                  {formatINR(drillDown.meta?.sales || 0)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Orders</p>
                <p className="mt-1 text-lg font-bold text-navy-900">
                  {drillDown.meta?.orders || 0}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Expenses</p>
                <p className="mt-1 text-lg font-bold text-rose-700">
                  {formatINR(drillDown.meta?.expenses || 0)}
                </p>
              </div>
            </div>
            <ReusableTable
              data={MOCK_SALES_RECORDS.filter(
                (s) => s.branch === drillDown.meta?.branch
              )}
              columns={[
                { key: 'id', header: 'Bill #' },
                { key: 'time', header: 'Time' },
                { key: 'customer', header: 'Customer' },
                { key: 'tender', header: 'Tender' },
                {
                  key: 'amount',
                  header: 'Amount',
                  align: 'right',
                  render: (r) => formatINR(r.amount),
                },
              ]}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-navy-950/40 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <ReusableButton
              size="sm"
              variant="ghost"
              icon={ArrowLeft}
              onClick={onClose}
            >
              Back
            </ReusableButton>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-navy-900">
                {drillDown.title}
              </h2>
              <p className="truncate text-xs text-slate-500">
                {drillDown.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{renderContent()}</div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
          <span>Demo source records (frontend state)</span>
          <ReusableButton size="sm" variant="secondary" onClick={onClose}>
            Close
          </ReusableButton>
        </div>
      </aside>
    </div>
  );
}
