import { useState } from 'react';
import {
  Battery,
  CheckCircle2,
  Cpu,
  History,
  Plus,
  PowerOff,
  RefreshCw,
  Scale,
  Sliders,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import {
  COMMUNICATION_METHODS,
  RACK_DEVICE_STATUSES,
} from '@/mock-data/smartInventory';
import { getRackPhysicalKg, useSmartInventory } from '@/app/SmartInventoryContext';

function getStatusTone(status) {
  switch (status) {
    case 'Online':
      return 'success';
    case 'Offline':
    case 'Error':
      return 'danger';
    case 'Low Battery':
    case 'Calibration Required':
      return 'warning';
    default:
      return 'neutral';
  }
}

export function SmartRackManagementTab() {
  const {
    racks,
    products,
    addSmartRack,
    updateRack,
    calibrateRack,
    simulateRackWeight,
    setRackOffline,
  } = useSmartInventory();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [configTarget, setConfigTarget] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [weightTarget, setWeightTarget] = useState(null);
  const [simWeight, setSimWeight] = useState('');
  const [feedback, setFeedback] = useState('');

  const [newRack, setNewRack] = useState({
    rackName: '',
    branchId: 'br-main',
    branchName: 'Main Branch (Ambala)',
    storageLocation: 'Rack A-05',
    productId: products[0]?.id || 'PRD-101',
    deviceId: `ESP32-HX711-${105 + racks.length}`,
    deviceType: 'ESP32 + 50kg Load Cell + HX711',
    communicationMethod: COMMUNICATION_METHODS[0],
    gatewayId: 'GW-AMB-01',
    maxCapacityKg: 50,
    tareWeightKg: 2.0,
    grossWeightKg: 12.0,
  });

  const handleAddRack = (e) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === newRack.productId);
    addSmartRack({
      ...newRack,
      productName: prod?.name || 'Unassigned',
      unit: prod?.unit || 'kg',
      maxCapacityKg: Number(newRack.maxCapacityKg),
      tareWeightKg: Number(newRack.tareWeightKg),
      grossWeightKg: Number(newRack.grossWeightKg),
    });
    setAddModalOpen(false);
    setFeedback(`Added smart rack "${newRack.rackName}" (Simulated device registered).`);
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    if (!configTarget) return;
    const prod = products.find((p) => p.id === configTarget.productId);
    updateRack(configTarget.id, {
      ...configTarget,
      productName: prod?.name || configTarget.productName,
      unit: prod?.unit || configTarget.unit,
      maxCapacityKg: Number(configTarget.maxCapacityKg),
      tareWeightKg: Number(configTarget.tareWeightKg),
    });
    setFeedback(`Updated configuration for ${configTarget.rackName}.`);
    setConfigTarget(null);
  };

  const handleSimulateWeight = (e) => {
    e.preventDefault();
    if (!weightTarget || simWeight === '') return;
    simulateRackWeight({
      rackId: weightTarget.id,
      newPhysicalKg: Number(simWeight),
    });
    setFeedback(
      `Simulated physical weight ${simWeight} ${weightTarget.unit} for ${weightTarget.rackName}.`
    );
    setWeightTarget(null);
  };

  const columns = [
    {
      key: 'id',
      header: 'Rack / Device',
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.rackName}</p>
          <p className="text-xs text-slate-500">
            {r.id} • {r.deviceId}
          </p>
        </div>
      ),
    },
    {
      key: 'branchName',
      header: 'Branch & Location',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-slate-700">{r.branchName}</p>
          <p className="text-xs text-slate-500">{r.storageLocation}</p>
        </div>
      ),
    },
    {
      key: 'productName',
      header: 'Assigned Product',
      render: (r) => <span className="font-medium text-navy-900">{r.productName}</span>,
    },
    {
      key: 'weight',
      header: 'Gross / Tare / Net',
      align: 'right',
      render: (r) => {
        const net = getRackPhysicalKg(r);
        return (
          <div className="text-xs tabular-nums">
            <p className="font-semibold text-navy-900">
              {net} {r.unit} net
            </p>
            <p className="text-slate-500">
              Gross {r.grossWeightKg} • Tare {r.tareWeightKg} • Max {r.maxCapacityKg}
            </p>
          </div>
        );
      },
    },
    {
      key: 'batteryPct',
      header: 'Battery',
      align: 'center',
      render: (r) => (
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium ${
            r.batteryPct <= 20 ? 'text-danger-700' : 'text-slate-700'
          }`}
        >
          <Battery className="h-3.5 w-3.5" />
          {r.batteryPct}%
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div>
          <StatusBadge tone={r.isActive ? getStatusTone(r.status) : 'neutral'} dot>
            {r.isActive ? r.status : 'Deactivated'}
          </StatusBadge>
          <p className="mt-0.5 text-[11px] text-slate-400">{r.lastCommunication}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          <ReusableButton
            size="sm"
            variant="secondary"
            icon={Scale}
            onClick={() => {
              setWeightTarget(r);
              setSimWeight(String(getRackPhysicalKg(r)));
            }}
          >
            Simulate Weight
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={Sliders}
            onClick={() => setConfigTarget({ ...r })}
          >
            Config
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={RefreshCw}
            onClick={() => {
              calibrateRack(r.id);
              setFeedback(`Simulated tare & zero-point calibration completed for ${r.rackName}.`);
            }}
          >
            Calibrate
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={History}
            onClick={() => setHistoryTarget(r)}
          >
            History
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={r.status === 'Offline' ? Wifi : WifiOff}
            onClick={() => setRackOffline(r.id, r.status !== 'Offline')}
          >
            {r.status === 'Offline' ? 'Reconnect' : 'Go Offline'}
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={PowerOff}
            onClick={() => updateRack(r.id, { isActive: !r.isActive })}
          >
            {r.isActive ? 'Deactivate' : 'Activate'}
          </ReusableButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-900">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>
            <strong>DEMO DATA (Simulated Hardware):</strong> Racks represent ESP32 + HX711 + Load Cell nodes reporting via BLE Gateway, Wi-Fi, or LoRaWAN. No physical hardware is connected.
          </span>
        </div>
        <ReusableButton size="sm" icon={Plus} onClick={() => setAddModalOpen(true)}>
          Add Smart Rack
        </ReusableButton>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-lg border border-success-200 bg-success-50 px-3 py-2 text-xs font-medium text-success-800">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            {feedback}
          </span>
          <button type="button" onClick={() => setFeedback('')} className="underline">
            Dismiss
          </button>
        </div>
      )}

      <ReusableTable columns={columns} data={racks} />

      {/* Add Smart Rack Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Smart Weighing Rack (Demo Simulation)"
        size="lg"
      >
        <form onSubmit={handleAddRack} className="space-y-4 text-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Rack Name</label>
              <input
                required
                value={newRack.rackName}
                onChange={(e) => setNewRack({ ...newRack, rackName: e.target.value })}
                placeholder="e.g. Dal Bin A3"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Device ID (ESP32)</label>
              <input
                required
                value={newRack.deviceId}
                onChange={(e) => setNewRack({ ...newRack, deviceId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Assigned Product</label>
              <select
                value={newRack.productId}
                onChange={(e) => setNewRack({ ...newRack, productId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Storage Location</label>
              <input
                value={newRack.storageLocation}
                onChange={(e) => setNewRack({ ...newRack, storageLocation: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Communication Method</label>
              <select
                value={newRack.communicationMethod}
                onChange={(e) => setNewRack({ ...newRack, communicationMethod: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {COMMUNICATION_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Max Capacity (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newRack.maxCapacityKg}
                onChange={(e) => setNewRack({ ...newRack, maxCapacityKg: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Empty Container Tare (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newRack.tareWeightKg}
                onChange={(e) => setNewRack({ ...newRack, tareWeightKg: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Initial Gross Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newRack.grossWeightKg}
                onChange={(e) => setNewRack({ ...newRack, grossWeightKg: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <ReusableButton type="button" variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </ReusableButton>
            <ReusableButton type="submit">Register & Add Rack</ReusableButton>
          </div>
        </form>
      </Modal>

      {/* Configure Rack Modal */}
      <Modal
        isOpen={Boolean(configTarget)}
        onClose={() => setConfigTarget(null)}
        title={`Configure ${configTarget?.rackName || ''}`}
      >
        {configTarget && (
          <form onSubmit={handleSaveConfig} className="space-y-3 text-sm">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Assigned Product</label>
              <select
                value={configTarget.productId}
                onChange={(e) => setConfigTarget({ ...configTarget, productId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.unit})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Max Capacity (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={configTarget.maxCapacityKg}
                  onChange={(e) => setConfigTarget({ ...configTarget, maxCapacityKg: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Tare Weight (kg)</label>
                <input
                  type="number"
                  step="0.05"
                  value={configTarget.tareWeightKg}
                  onChange={(e) => setConfigTarget({ ...configTarget, tareWeightKg: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Simulated Device Status</label>
              <select
                value={configTarget.status}
                onChange={(e) => setConfigTarget({ ...configTarget, status: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {RACK_DEVICE_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <ReusableButton type="button" variant="secondary" onClick={() => setConfigTarget(null)}>
                Cancel
              </ReusableButton>
              <ReusableButton type="submit">Save Configuration</ReusableButton>
            </div>
          </form>
        )}
      </Modal>

      {/* Simulate Weight Modal */}
      <Modal
        isOpen={Boolean(weightTarget)}
        onClose={() => setWeightTarget(null)}
        title={`Simulate Weight Reading — ${weightTarget?.rackName || ''}`}
      >
        {weightTarget && (
          <form onSubmit={handleSimulateWeight} className="space-y-4 text-sm">
            <p className="text-xs text-slate-500">
              DEMO SIMULATION: Enter the new net physical stock ({weightTarget.unit}) detected by the load cell. Tare weight ({weightTarget.tareWeightKg} kg) will be added automatically for gross weight.
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Net Physical Stock ({weightTarget.unit})
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                required
                value={simWeight}
                onChange={(e) => setSimWeight(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <ReusableButton type="button" variant="secondary" onClick={() => setWeightTarget(null)}>
                Cancel
              </ReusableButton>
              <ReusableButton type="submit">Apply Simulated Reading</ReusableButton>
            </div>
          </form>
        )}
      </Modal>

      {/* Device History Modal */}
      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={`Device Weight History — ${historyTarget?.rackName || ''}`}
      >
        {historyTarget && (
          <div className="space-y-3 text-sm">
            <p className="text-xs text-slate-500">
              Device: {historyTarget.deviceId} ({historyTarget.communicationMethod})
            </p>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {(historyTarget.history || []).map((h, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="font-medium text-slate-700">{h.time}</span>
                  <span>Expected: {h.expectedKg} {historyTarget.unit}</span>
                  <span className="font-semibold text-navy-900">
                    Physical: {h.physicalKg} {historyTarget.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
