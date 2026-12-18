import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Receipt,
  Users,
  Wallet,
} from 'lucide-react';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

/**
 * Six Finance summary cards pairing professional accounting titles
 * with clear, everyday explanations underneath.
 */
export function FinanceOverviewCards({
  accountsReceivable,
  accountsPayable,
  totalExpenses,
  cashPosition,
  moneyReceivedToday,
  moneyPaidToday,
  onNavigateTab,
}) {
  const cards = [
    {
      id: 'ar',
      tab: 'udhaar',
      label: 'Accounts Receivable',
      value: formatINR(accountsReceivable),
      explanation: 'Money your customers still need to pay you.',
      icon: Users,
      iconBg: 'bg-warning-50 text-warning-700 border-warning-200',
    },
    {
      id: 'ap',
      tab: 'supplier',
      label: 'Accounts Payable',
      value: formatINR(accountsPayable),
      explanation: 'Money you still need to pay your suppliers.',
      icon: Landmark,
      iconBg: 'bg-danger-50 text-danger-700 border-danger-200',
    },
    {
      id: 'exp',
      tab: 'expenses',
      label: 'Total Expenses',
      value: formatINR(totalExpenses),
      explanation: 'The total money spent on business expenses.',
      icon: Receipt,
      iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'cash',
      tab: 'dayclose',
      label: 'Cash Position',
      value: formatINR(cashPosition),
      explanation: 'How much cash your business currently has.',
      icon: Wallet,
      iconBg: 'bg-navy-50 text-navy-800 border-navy-200',
    },
    {
      id: 'in',
      tab: 'dayclose',
      label: 'Money Received Today',
      value: formatINR(moneyReceivedToday),
      explanation: 'All payments collected today.',
      icon: ArrowDownLeft,
      iconBg: 'bg-success-50 text-success-700 border-success-200',
    },
    {
      id: 'out',
      tab: 'dayclose',
      label: 'Money Paid Today',
      value: formatINR(moneyPaidToday),
      explanation: 'All payments made today.',
      icon: ArrowUpRight,
      iconBg: 'bg-electric-50 text-electric-700 border-electric-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onNavigateTab?.(card.tab)}
            className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-card transition-all hover:border-navy-300 hover:shadow-card-hover"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-navy-900">{card.label}</p>
              <p className="mt-1 text-xl font-bold tracking-tight text-navy-950 tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                {card.explanation}
              </p>
            </div>
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                card.iconBg
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
