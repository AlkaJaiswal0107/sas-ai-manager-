import { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Boxes,
  Calculator,
  Cpu,
  IndianRupee,
  Package,
  PackageX,
  Scale,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';
import { getRackPhysicalKg, useSmartInventory } from '@/app/SmartInventoryContext';

export function SmartInventoryOverviewTab({ onSwitchTab }) {
  const { products, racks, movements, alerts, thresholds } = useSmartInventory();

  const metrics = useMemo(() => {
    const totalProducts = products.length;
    const totalValue = products.reduce(
      (sum, p) => sum + Number(p.stock || 0) * Number(p.purchaseCost || 0),
      0
    );
    const availableStock = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const lowStock = products.filter(
      (p) => Number(p.stock) > 0 && Number(p.stock) <= Number(p.minStock)
    ).length;
    const outOfStock = products.filter((p) => Number(p.stock) <= 0).length;
    const onlineDevices = racks.filter((r) => r.status === 'Online' && r.isActive).length;
    const totalDevices = racks.filter((r) => r.isActive).length;

    const discrepancies = racks.filter((r) => {
      if (!r.isActive || r.status === 'Offline') return false;
      const prod = products.find((p) => p.id === r.productId);
      const expected = r.expectedOverrideKg ?? Number(prod?.stock || 0);
      const physical = getRackPhysicalKg(r);
      return Math.abs(physical - expected) > Number(thresholds.varianceToleranceKg || 0.2);
    }).length;

    const todayStr = new Date().toISOString().slice(0, 10);
    const todaysMovements = movements.filter(
      (m) => m.date?.startsWith(todayStr) || m.date?.startsWith('2026-12-18')
    ).length;

    return {
      totalProducts,
      totalValue,
      availableStock,
      lowStock,
      outOfStock,
      onlineDevices,
      totalDevices,
      discrepancies,
      todaysMovements,
    };
  }, [products, racks, movements, thresholds.varianceToleranceKg]);

  const rackComparisonData = useMemo(
    () =>
      racks
        .filter((r) => r.isActive)
        .map((r) => {
          const prod = products.find((p) => p.id === r.productId);
          const expected = r.expectedOverrideKg ?? Number(prod?.stock || 0);
          const physical = getRackPhysicalKg(r);
          return {
            name: r.productName.split(' ')[0],
            Expected: Number(expected.toFixed(2)),
            Physical: Number(physical.toFixed(2)),
          };
        }),
    [racks, products]
  );

  const discrepancyRows = useMemo(
    () =>
      racks
        .filter((r) => r.isActive)
        .map((r) => {
          const prod = products.find((p) => p.id === r.productId);
          const expected = r.expectedOverrideKg ?? Number(prod?.stock || 0);
          const physical = getRackPhysicalKg(r);
          const variance = Number((physical - expected).toFixed(2));
          return {
            id: r.id,
            rackName: r.rackName,
            productName: r.productName,
            expected,
            physical,
            variance,
            unit: r.unit,
            deviceStatus: r.status,
          };
        }),
    [racks, products]
  );

  const kpis = [
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      sub: 'Configured SKUs',
      icon: Package,
      tone: 'bg-navy-50 text-navy-700',
    },
    {
      label: 'Inventory Value',
      value: formatINR(metrics.totalValue),
      sub: 'At purchase cost',
      icon: IndianRupee,
      tone: 'bg-success-50 text-success-700',
    },
    {
      label: 'Available Stock',
      value: metrics.availableStock.toFixed(1),
      sub: 'Total units/kg across SKUs',
      icon: Boxes,
      tone: 'bg-electric-50 text-electric-700',
    },
    {
      label: 'Low-Stock Products',
      value: metrics.lowStock,
      sub: 'At or below minimum',
      icon: AlertTriangle,
      tone: metrics.lowStock > 0 ? 'bg-warning-50 text-warning-700' : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Out-of-Stock',
      value: metrics.outOfStock,
      sub: 'Immediate restock',
      icon: PackageX,
      tone: metrics.outOfStock > 0 ? 'bg-danger-50 text-danger-700' : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Connected Smart Devices',
      value: `${metrics.onlineDevices}/${metrics.totalDevices}`,
      sub: 'DEMO DATA (Simulated IoT)',
      icon: Cpu,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Stock Discrepancies',
      value: metrics.discrepancies,
      sub: `${alerts.filter((a) => a.status === 'Open').length} open alerts`,
      icon: Scale,
      tone: metrics.discrepancies > 0 ? 'bg-warning-50 text-warning-700' : 'bg-success-50 text-success-700',
    },
    {
      label: "Today's Movements",
      value: metrics.todaysMovements,
      sub: 'POS, Recipe & Adjustments',
      icon: Activity,
      tone: 'bg-teal-50 text-teal-700',
    },
  ];

  const columns = [
    { key: 'rackName', header: 'Smart Rack', render: (r) => <span className="font-medium text-navy-900">{r.rackName}</span> },
    { key: 'productName', header: 'Product' },
    { key: 'expected', header: 'Expected Stock', align: 'right', render: (r) => `${r.expected} ${r.unit}` },
    {
      key: 'physical',
      header: 'Physical Stock (Demo)',
      align: 'right',
      render: (r) => (
        <span className={r.deviceStatus === 'Offline' ? 'text-slate-400 italic' : 'font-medium text-navy-900'}>
          {r.physical} {r.unit} {r.deviceStatus === 'Offline' ? '(Last Known)' : ''}
        </span>
      ),
    },
    {
      key: 'variance',
      header: 'Variance',
      align: 'right',
      render: (r) => {
        if (r.deviceStatus === 'Offline') return <StatusBadge tone="danger">Offline</StatusBadge>;
        const abs = Math.abs(r.variance);
        if (abs <= thresholds.varianceToleranceKg) {
          return <StatusBadge tone="success">Verified (0)</StatusBadge>;
        }
        return (
          <StatusBadge tone="warning">
            {r.variance > 0 ? `+${r.variance}` : r.variance} {r.unit}
          </StatusBadge>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-card"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-navy-950 tabular-nums">{k.value}</p>
                <p className="mt-1 text-[11px] text-slate-500">{k.sub}</p>
              </div>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${k.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Smart Inventory Calculation Engine */}
      <ReusableCard
        title="Smart Inventory Calculation Engine"
        subtitle="Expected stock is calculated from transactions; Physical stock is measured by load-cell racks (never conflated)"
        actions={<StatusBadge tone="info">Formula Reference</StatusBadge>}
      >
        <div className="grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 font-semibold text-navy-900">
              <Calculator className="h-3.5 w-3.5 text-indigo-600" />
              Expected Stock
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-slate-700 leading-relaxed">
              Opening Stock + Purchases + Returns In - POS Sales - Recipe Consumption - Waste - Returns Out
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 font-semibold text-navy-900">
              <Scale className="h-3.5 w-3.5 text-teal-600" />
              Physical Stock (Smart Rack)
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-slate-700 leading-relaxed">
              Measured Gross Weight - Container Tare Weight (Supports barcode quantity for packaged goods)
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 font-semibold text-navy-900">
              <AlertTriangle className="h-3.5 w-3.5 text-warning-600" />
              Stock Variance
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-slate-700 leading-relaxed">
              Physical Stock - Expected Stock (Negative = unrecorded loss/pilferage; Positive = unlogged receipt)
            </p>
          </div>
        </div>
      </ReusableCard>

      {/* Chart + Table */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ReusableCard
            title="Expected vs Physical Stock (Demo)"
            subtitle="Live comparison across Smart Rack SKUs"
            actions={
              <ReusableButton size="sm" variant="secondary" onClick={() => onSwitchTab?.('monitoring')}>
                Live Monitor
              </ReusableButton>
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rackComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Expected" fill="#334155" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Physical" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ReusableCard>
        </div>

        <div className="lg:col-span-7">
          <ReusableCard
            title="Rack Reconciliation Summary"
            subtitle="Expected vs sensor-measured physical stock"
            actions={
              <ReusableButton size="sm" variant="secondary" onClick={() => onSwitchTab?.('racks')}>
                Manage Racks
              </ReusableButton>
            }
          >
            <ReusableTable columns={columns} data={discrepancyRows} />
          </ReusableCard>
        </div>
      </div>
    </div>
  );
}
