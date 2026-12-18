import { useMemo, useState } from 'react';
import { Download, FileText, Printer } from 'lucide-react';
import { FORECAST_SERIES } from '@/mock-data/aiManager';
import {
  FilterDropdown,
  ReusableButton,
  ReusableCard,
} from '@/components/ui';
import { StatusBadge } from '@/components/common';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { formatINR } from '@/utils/formatters';

const REPORT_TEMPLATES = {
  daily: {
    title: 'Daily Business Summary (Demo)',
    highlights: [
      'Total Sales: ₹25,000 across 85 orders (Avg Bill: ₹294)',
      'Main Branch: ₹15,000 (50 orders) | Branch B: ₹10,000 (35 orders)',
      'Expenses Logged: ₹3,000 | Pending Udhaar Dues: ₹3,400',
    ],
  },
  weekly: {
    title: 'Weekly Business Summary (Demo)',
    highlights: [
      'Weekly Sales: ₹1,75,000 (+8.0% vs previous week)',
      'Top Moving Category: Groceries & Dairy (64% of unit volume)',
      'Wastage Cost Impact: ₹436 across 3 units',
    ],
  },
  monthly: {
    title: 'Monthly Business Summary (Demo)',
    highlights: [
      'Projected Monthly Revenue: ₹7,15,000 (Illustrative)',
      'Estimated Gross Margin: 22.4% across recorded cost items',
      'Customer Retention: 2 VIP / Regular repeat cohorts active',
    ],
  },
  inventory: {
    title: 'Inventory & Reorder Summary (Demo)',
    highlights: [
      '3 SKUs below minimum threshold: Milk 1L, Mustard Oil 1L, Dishwash 500ml',
      '1 Batch expiring within 48 hours: MLK-18DEC (5 units)',
      'Suggested immediate purchase order value: ₹4,800',
    ],
  },
  customer: {
    title: 'Customer Activity Summary (Demo)',
    highlights: [
      '4 tracked CRM profiles (1 VIP, 1 Regular, 1 New, 1 At-Risk)',
      'Total Loyalty Points Active: 1,570 pts',
      '1 inactive customer flagged for win-back follow-up',
    ],
  },
  branch: {
    title: 'Branch Comparison Summary (Demo)',
    highlights: [
      'Main Branch leads revenue share (60%) and average bill (₹300)',
      'Branch B handles 35% of Inbox/WhatsApp delivery orders',
      'Recommended action: Replicate dairy bundle offer at Branch B',
    ],
  },
};

export function AiForecastTab() {
  const [branch, setBranch] = useState('all');
  const [horizon, setHorizon] = useState('2w');

  const scaledSeries = useMemo(() => {
    const mult = branch === 'br-main' ? 0.6 : branch === 'br-b' ? 0.4 : 1;
    return FORECAST_SERIES.map((pt) => ({
      ...pt,
      actualSales: pt.actualSales ? Math.round(pt.actualSales * mult) : null,
      projectedSales: pt.projectedSales ? Math.round(pt.projectedSales * mult) : null,
      actualExpense: pt.actualExpense ? Math.round(pt.actualExpense * mult) : null,
      projectedExpense: pt.projectedExpense ? Math.round(pt.projectedExpense * mult) : null,
    }));
  }, [branch]);

  return (
    <div className="space-y-5">
      <ReusableCard
        padding="sm"
        title="Illustrative Demo Projections"
        subtitle="All forecast curves are illustrative demo projections based on sample data, not actual AI predictions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              value={branch}
              onChange={setBranch}
              options={[
                { value: 'all', label: 'All Branches' },
                { value: 'br-main', label: 'Main Branch' },
                { value: 'br-b', label: 'Branch B' },
              ]}
            />
            <FilterDropdown
              value={horizon}
              onChange={setHorizon}
              options={[
                { value: '2w', label: 'Next 2 Weeks' },
                { value: '4w', label: 'Next 4 Weeks' },
              ]}
            />
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Projected Sales (Next Period)</p>
            <p className="mt-1 text-lg font-bold text-navy-950">
              {formatINR(scaledSeries[4].projectedSales)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Projected Expenses</p>
            <p className="mt-1 text-lg font-bold text-rose-700">
              {formatINR(scaledSeries[4].projectedExpense)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Key Assumption</p>
            <p className="mt-1 text-xs font-medium text-slate-700">
              Assumes +8% weekend demand & stable supplier lead times ({horizon}).
            </p>
          </div>
        </div>
      </ReusableCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <ReusableCard title="Sales & Revenue Forecast (Illustrative)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scaledSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip formatter={(v) => formatINR(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="actualSales" name="Historical Sales" stroke="#102a43" strokeWidth={2.5} />
                <Line type="monotone" dataKey="projectedSales" name="Demo Projection" stroke="#27ab83" strokeDasharray="5 5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ReusableCard>

        <ReusableCard title="Expense Trend Forecast (Illustrative)">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scaledSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip formatter={(v) => formatINR(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="actualExpense" name="Historical Expense" stroke="#486581" strokeWidth={2.5} />
                <Line type="monotone" dataKey="projectedExpense" name="Projected Expense" stroke="#e11d48" strokeDasharray="5 5" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ReusableCard>
      </div>
    </div>
  );
}

export function AiReportsTab() {
  const [reportKey, setReportKey] = useState('daily');
  const [dateFilter, setDateFilter] = useState('2026-12-18');
  const [generatedAt, setGeneratedAt] = useState('Demo Preloaded');

  const activeReport = REPORT_TEMPLATES[reportKey] || REPORT_TEMPLATES.daily;

  const handleGenerate = () => {
    setGeneratedAt(
      `Generated (Demo) at ${new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    );
  };

  const handleExportCsv = () => {
    const csv = [
      ['Report', activeReport.title],
      ['Date', dateFilter],
      ['Status', generatedAt],
      [],
      ['Summary Points'],
      ...activeReport.highlights.map((h) => [`"${h}"`]),
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-summary-${reportKey}-${dateFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <ReusableCard
        padding="sm"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              value={reportKey}
              onChange={setReportKey}
              options={[
                { value: 'daily', label: 'Daily Business Summary' },
                { value: 'weekly', label: 'Weekly Business Summary' },
                { value: 'monthly', label: 'Monthly Business Summary' },
                { value: 'inventory', label: 'Inventory Summary' },
                { value: 'customer', label: 'Customer Activity Summary' },
                { value: 'branch', label: 'Branch Comparison Summary' },
              ]}
            />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
            />
            <ReusableButton size="sm" variant="primary" icon={FileText} onClick={handleGenerate}>
              Generate Demo Report
            </ReusableButton>
            <ReusableButton size="sm" variant="secondary" icon={Download} onClick={handleExportCsv}>
              Export CSV
            </ReusableButton>
            <ReusableButton size="sm" variant="secondary" icon={Printer} onClick={() => window.print()}>
              Print
            </ReusableButton>
          </div>
        }
        title="AI Business Reports (Demo)"
      >
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-navy-950">
              {activeReport.title}
            </h3>
            <StatusBadge tone="info">{generatedAt}</StatusBadge>
          </div>
          <p className="text-xs text-slate-500">Report Date: {dateFilter}</p>
          <ul className="space-y-2 pt-2">
            {activeReport.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </ReusableCard>
    </div>
  );
}
