import { useState } from 'react';
import { Cpu, Plus, Radio, ShieldCheck, Sliders } from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { useSmartInventory } from '@/app/SmartInventoryContext';
import { PageHeader, StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { BusinessPermissionsPanel } from '@/modules/admin/components/BusinessPermissionsPanel';

export default function SettingsPage() {
  const { selectedBusiness, branches, activeRole } = useWorkspace();
  const {
    gateways,
    racks,
    thresholds,
    addGateway,
    updateThresholds,
  } = useSmartInventory();

  const [newGwName, setNewGwName] = useState('');
  const [newGwProtocol, setNewGwProtocol] = useState('BLE 5.0 -> Wi-Fi / MQTT Bridge (Simulated)');
  const [savedMsg, setSavedMsg] = useState('');

  const handleAddGateway = (e) => {
    e.preventDefault();
    if (!newGwName.trim()) return;
    addGateway({
      name: newGwName.trim(),
      branchId: 'br-main',
      branchName: branches[1]?.name || 'Main Branch',
      protocol: newGwProtocol,
      pollingIntervalSec: 10,
      ipAddress: `192.168.1.${50 + gateways.length}`,
    });
    setNewGwName('');
    setSavedMsg('Simulated BLE/LoRaWAN Gateway registered.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Access Controls"
        subtitle="Business profile, selected shop category, branches, and role-based permissions."
        badge={<StatusBadge tone="primary">Role: {activeRole}</StatusBadge>}
      />

      <ReusableCard
        title="Business Profile & Category Configuration"
        subtitle="Configured during tenant onboarding"
      >
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Business Name</p>
            <p className="mt-1 font-semibold text-navy-900">{selectedBusiness.name}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Selected Category</p>
            <p className="mt-1 font-semibold text-teal-700">{selectedBusiness.category}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Active Plan & Branches</p>
            <p className="mt-1 font-semibold text-navy-900">
              {selectedBusiness.plan} • {Math.max(1, branches.length - 1)} branch(es)
            </p>
          </div>
        </div>
      </ReusableCard>

      <ReusableCard
        title="Role & Branch Access Permissions"
        subtitle="Frontend-only permission matrix preview (no backend enforcement)"
      >
        <BusinessPermissionsPanel />
      </ReusableCard>

      {/* Section 10: Smart Inventory & IoT Device Configuration */}
      <ReusableCard
        title="Smart Inventory & Weighing Rack Configuration (Demo Simulation)"
        subtitle="Architecture: Compact screenless ESP32 + Load Cell + HX711 + Battery nodes reporting via BLE Gateway, Wi-Fi, or LoRaWAN"
        actions={<StatusBadge tone="info">Simulated Hardware</StatusBadge>}
      >
        <div className="space-y-6">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs text-indigo-900">
            <p className="font-semibold flex items-center gap-1.5">
              <Radio className="h-4 w-4 text-indigo-600" />
              Edge-to-Gateway Topology Note
            </p>
            <p className="mt-1 leading-relaxed">
              Battery-operated BLE weighing nodes do not connect directly to the remote cloud. A local BLE Gateway (or LoRaWAN concentrator) collects HX711 weight packets from multiple racks and forwards readings over Wi-Fi/Ethernet.
            </p>
          </div>

          {savedMsg && (
            <div className="rounded-lg border border-success-200 bg-success-50 px-3 py-2 text-xs font-medium text-success-800">
              {savedMsg}
            </div>
          )}

          {/* Gateways */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Gateways ({gateways.length})
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {gateways.map((gw) => (
                <div key={gw.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-navy-900">{gw.name}</span>
                    <StatusBadge tone={gw.status === 'Online' ? 'success' : 'warning'} dot>
                      {gw.status}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 text-slate-600">{gw.protocol}</p>
                  <p className="mt-1 text-slate-500">
                    ID: {gw.id} • IP: {gw.ipAddress} • Poll: {gw.pollingIntervalSec}s • Nodes: {gw.connectedDevices}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddGateway} className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="text"
                value={newGwName}
                onChange={(e) => setNewGwName(e.target.value)}
                placeholder="New Gateway Name (e.g. Kitchen BLE Hub)"
                className="h-9 min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 text-xs"
              />
              <select
                value={newGwProtocol}
                onChange={(e) => setNewGwProtocol(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
              >
                <option value="BLE 5.0 -> Wi-Fi / MQTT Bridge (Simulated)">BLE 5.0 Gateway</option>
                <option value="LoRaWAN 865 MHz -> Cloud Bridge (Simulated)">LoRaWAN Concentrator</option>
              </select>
              <ReusableButton type="submit" size="sm" icon={Plus}>
                Register Gateway
              </ReusableButton>
            </form>
          </div>

          {/* Thresholds & Calibration */}
          <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Low Battery Alert (%)</label>
              <input
                type="number"
                value={thresholds.lowBatteryPct}
                onChange={(e) => updateThresholds({ lowBatteryPct: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Variance Tolerance (kg)</label>
              <input
                type="number"
                step="0.05"
                value={thresholds.varianceToleranceKg}
                onChange={(e) => updateThresholds({ varianceToleranceKg: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Offline Timeout (mins)</label>
              <input
                type="number"
                value={thresholds.offlineTimeoutMins}
                onChange={(e) => updateThresholds({ offlineTimeoutMins: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={thresholds.autoVerifyPosWithRack}
                  onChange={(e) => updateThresholds({ autoVerifyPosWithRack: e.target.checked })}
                />
                Auto-verify POS with Rack
              </label>
              <label className="flex items-center gap-2 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={thresholds.requireOwnerApprovalForAiOrders}
                  onChange={(e) => updateThresholds({ requireOwnerApprovalForAiOrders: e.target.checked })}
                />
                Owner approval for AI orders
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5" />
              {racks.length} Smart Rack node(s) mapped to products in Inventory → Smart Racks.
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              <Sliders className="h-3.5 w-3.5" />
              Thresholds apply immediately in UI simulation
            </span>
          </div>
        </div>
      </ReusableCard>
    </div>
  );
}
