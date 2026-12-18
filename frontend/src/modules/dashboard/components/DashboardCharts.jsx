import { ReusableCard } from '@/components/ui';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { formatINR } from '@/utils/formatters';

/** Compact, dashboard-specific sales and multi-branch comparisons. */
export function DashboardCharts({ salesTrend = [], branchComparison = [], showBranchComparison = false }) {
  return (
    <section aria-label="Sales performance charts" className="grid gap-5 lg:grid-cols-2">
      <ReusableCard title="Sales Performance" subtitle="Sales across the selected period.">
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="businessSalesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#101C50" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#101C50" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#73788B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
              <Tooltip formatter={(value) => formatINR(Number(value))} />
              <Area type="monotone" dataKey="sales" name="Sales" stroke="#101C50" strokeWidth={2} fill="url(#businessSalesFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>

      {showBranchComparison && (
        <ReusableCard title="Branch Comparison" subtitle="Sales by branch for the selected period.">
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchComparison} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
                <XAxis dataKey="branch" tick={{ fontSize: 11, fill: '#73788B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
                <Tooltip formatter={(value) => formatINR(Number(value))} />
                <Bar dataKey="sales" name="Sales" fill="#7770E8" radius={[4, 4, 0, 0]} barSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ReusableCard>
      )}
    </section>
  );
}
