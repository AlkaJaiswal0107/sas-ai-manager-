import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Battery,
  CheckCircle2,
  Radio,
  RotateCcw,
  Scale,
  WifiOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from '@/components/charts';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { getRackPhysicalKg, useSmartInventory } from '@/app/SmartInventoryContext';

export function SmartRackMonitoringTab() {
  const {
    racks,
    products,
    thresholds,
    simulateRackWeight,
    setRackOffline,
    investigateVariance,
    resetDemoScenario,
  } = useSmartInventory();

  const [selectedRackId, setSelectedRackId] = useState(racks[0]?.id || 'RACK-001');
  const [investigateTarget, setInvestigateTarget] = useState(null);
  const [reason, setReason] = useState('Unrecorded kitchen/shop usage');
  const [reconcile, setReconcile] = useState(true);

  const monitoringRows = useMemo(
    () =>
      racks
        .filter((r) => r.isActive)
        .map((r) => {
          const prod = products.find((p) => p.id === r.productId);
          const expected = r.expectedOverrideKg ?? Number(prod?.stock || 0);
          const physical = getRackPhysicalKg(r);
          const variance = Number((physical - expected).toFixed(2));
          let monitorStatus = 'Normal';
          if (r.status === 'Offline') {
            monitorStatus = 'Offline';
          } else if (Math.abs(variance) > Number(thresholds.varianceToleranceKg || 0.2)) {
            monitorStatus = Math.abs(variance) >= 1 ? 'Variance' : 'Review';
          }
          return {
            ...r,
            expected,
            physical,
            variance,
            monitorStatus,
          };
        }),
    [racks, products, thresholds.varianceToleranceKg]
  );

  const selectedRack =
    monitoringRows.find((r) => r.id === selectedRackId) || monitoringRows[0];

  const consumptionData = useMemo(() => {
    if (!selectedRack?.history?.length) return [];
    return selectedRack.history.map((h, idx, arr) => {
      const prev = idx > 0 ? arr[idx - 1].physicalKg : h.physicalKg;
      const consumed = Number(Math.max(0, prev - h.physicalKg).toFixed(2));
      return {
        time: h.time,
        Consumed: consumed,
        Expected: h.expectedKg,
        Physical: h.physicalKg,
      };
    });
  }, [selectedRack]);

  const columns = [
    {
      key: 'productName',
      header: 'Product',
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.productName}</p>
          <p className="text-xs text-slate-500">{r.rackName} • {r.deviceId}</p>
        </div>
      ),
    },
    {
      key: 'expected',
      header: 'Expected Stock',
      align: 'right',
      render: (r) => <span className="font-medium tabular-nums">{r.expected} {r.unit}</span>,
    },
    {
      key: 'physical',
      header: 'Physical Stock',
      align: 'right',
      render: (r) => (
        <span className={`font-semibold tabular-nums ${r.status === 'Offline' ? 'text-slate-400 italic' : 'text-navy-900'}`}>
          {r.physical} {r.unit}
          {r.status === 'Offline' ? ' (Last known)' : ''}
        </span>
      ),
    },
    {
      key: 'batteryPct',
      header: 'Battery',
      align: 'center',
      render: (r) => (
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${r.batteryPct <= 20 ? 'text-danger-700' : 'text-slate-700'}`}>
          <Battery className="h-3.5 w-3.5" />
          {r.batteryPct}%
        </span>
      ),
    },
    {
      key: 'monitorStatus',
      header: 'Status',
      render: (r) => {
        if (r.monitorStatus === 'Normal') return <StatusBadge tone="success" dot>Normal</StatusBadge>;
        if (r.monitorStatus === 'Variance') return <StatusBadge tone="danger" dot>Variance ({r.variance} {r.unit})</StatusBadge>;
        if (r.monitorStatus === 'Review') return <StatusBadge tone="warning" dot>Review ({r.variance} {r.unit})</StatusBadge>;
        return <StatusBadge tone="danger" dot>Offline</StatusBadge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          {r.monitorStatus !== 'Normal' && r.status !== 'Offline' && (
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setInvestigateTarget(r);
              }}
            >
              Investigate
            </ReusableButton>
          )}
          <ReusableButton
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setRackOffline(r.id, r.status !== 'Offline');
            }}
          >
            {r.status === 'Offline' ? 'Reconnect' : 'Simulate Offline'}
          </ReusableButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Clear DEMO DATA banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            <strong>DEMO DATA — Simulated Smart Rack Live Monitoring:</strong> Sensor readings are simulated locally in the browser. Real ESP32/HX711 hardware is not connected.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <ReusableButton
            size="sm"
            variant="secondary"
            icon={RotateCcw}
            onClick={() => resetDemoScenario('sugar-20kg')}
          >
            Reset Sugar to 20 kg
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="secondary"
            onClick={() => simulateRackWeight({ rackId: 'RACK-001', newPhysicalKg: 13 })}
          >
            Simulate Sugar 13 kg
          </ReusableButton>
        </div>
      </div>

      {/* Live Weight Indicator Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {monitoringRows.slice(0, 4).map((r) => {
          const pct = Math.min(100, Math.round((r.physical / (r.maxCapacityKg || 50)) * 100));
          const isSelected = selectedRack?.id === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRackId(r.id)}
              className={`rounded-xl border bg-white p-4 text-left shadow-card transition-all ${
                isSelected ? 'border-teal-600 ring-1 ring-teal-600/30' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{r.rackName}</span>
                {r.status === 'Offline' ? (
                  <WifiOff className="h-4 w-4 text-danger-600" />
                ) : r.monitorStatus === 'Normal' ? (
                  <CheckCircle2 className="h-4 w-4 text-success-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-warning-600" />
                )}
              </div>
              <p className="mt-1 text-lg font-bold text-navy-950 tabular-nums">
                {r.physical} {r.unit}
                <span className="ml-1.5 text-xs font-normal text-slate-500">
                  (Exp: {r.expected} {r.unit})
                </span>
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    r.status === 'Offline'
                      ? 'bg-slate-400'
                      : r.monitorStatus === 'Normal'
                        ? 'bg-teal-600'
                        : 'bg-warning-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {r.status === 'Offline'
                  ? `Offline • Last known: ${r.lastCommunication}`
                  : `${r.monitorStatus} • Battery ${r.batteryPct}%`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Live Monitoring Table */}
      <ReusableTable
        columns={columns}
        data={monitoringRows}
        onRowClick={(r) => setSelectedRackId(r.id)}
      />

      {/* Weight History & Stock Consumption Graphs */}
      {selectedRack && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ReusableCard
            title={`Weight History — ${selectedRack.rackName} (Demo)`}
            subtitle="Expected vs Sensor-Measured Physical Stock over time"
          >
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedRack.history || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="expectedKg" name="Expected" stroke="#334155" strokeWidth={2} />
                  <Line type="monotone" dataKey="physicalKg" name="Physical (Rack)" stroke="#0d9488" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ReusableCard>

          <ReusableCard
            title={`Stock Consumption — ${selectedRack.productName} (Demo)`}
            subtitle="Interval consumption derived from physical rack weight drops"
          >
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consumptionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="Consumed" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Investigate & Reconcile Modal */}
      <Modal
        isOpen={Boolean(investigateTarget)}
        onClose={() => setInvestigateTarget(null)}
        title={`Investigate Variance — ${investigateTarget?.productName || ''}`}
      >
        {investigateTarget && (
          <div className="space-y-4 text-sm">
            <div className="rounded-lg border border-warning-200 bg-warning-50 p-3 text-xs text-warning-900">
              <p className="font-semibold">
                Expected: {investigateTarget.expected} {investigateTarget.unit} vs Physical: {investigateTarget.physical} {investigateTarget.unit}
              </p>
              <p className="mt-1">
                Variance: {investigateTarget.variance} {investigateTarget.unit}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Investigation Reason</label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={reconcile}
                onChange={(e) => setReconcile(e.target.checked)}
              />
              Reconcile Expected Stock to match Physical Rack reading ({investigateTarget.physical} {investigateTarget.unit})
            </label>
            <div className="flex justify-end gap-2">
              <ReusableButton variant="secondary" onClick={() => setInvestigateTarget(null)}>
                Cancel
              </ReusableButton>
              <ReusableButton
                icon={Scale}
                onClick={() => {
                  investigateVariance({
                    rackId: investigateTarget.id,
                    reason,
                    reconcileToPhysical: reconcile,
                  });
                  setInvestigateTarget(null);
                }}
              >
                Record Investigation
              </ReusableButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
