import { ReusableCard } from '@/components/ui';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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

/**
 * Business analytics visualizations powered by Recharts.
 */
export function DashboardCharts({ salesTrend = [], branchComparison = [] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* 1. Sales Trend Chart */}
      <ReusableCard
        title="Sales Trend"
        subtitle="Demo revenue progression for selected period"
      >
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#101C50" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#101C50" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#73788B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
              <Tooltip formatter={(val) => formatINR(Number(val))} />
              <Area
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#101C50"
                strokeWidth={2}
                fill="url(#salesFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>

      {/* 2. Revenue by Branch */}
      <ReusableCard
        title="Revenue by Branch"
        subtitle="Branch-level sales comparison (demo data)"
      >
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={branchComparison} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
              <XAxis dataKey="branch" tick={{ fontSize: 11, fill: '#73788B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
              <Tooltip formatter={(val) => formatINR(Number(val))} />
              <Bar dataKey="sales" name="Revenue" fill="#7770E8" radius={[4, 4, 0, 0]} barSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>

      {/* 3. Sales vs Expenses */}
      <ReusableCard
        title="Sales vs Expenses"
        subtitle="Period comparison across revenue and operating expenses"
      >
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#73788B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
              <Tooltip formatter={(val) => formatINR(Number(val))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="sales" name="Sales" fill="#101C50" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#9993ED" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>

      {/* 4. Order Performance */}
      <ReusableCard
        title="Order Performance"
        subtitle="Order volume across selected time buckets"
      >
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesTrend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDE0EA" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#73788B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#73788B' }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="orders"
                name="Orders"
                stroke="#159B75"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#159B75' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ReusableCard>
    </div>
  );
}
