import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  INITIAL_DAIRY_COLLECTIONS,
  INITIAL_DAIRY_DELIVERIES,
} from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function DairyWorkflow({ onAudit }) {
  const [collections, setCollections] = useState(INITIAL_DAIRY_COLLECTIONS);
  const [deliveries] = useState(INITIAL_DAIRY_DELIVERIES);
  const [baseRatePerLitre, setBaseRatePerLitre] = useState(42);
  const [fatBonusRate, setFatBonusRate] = useState(2.5);

  const [form, setForm] = useState({
    supplier: 'Kisan Milk Co-op',
    litres: 60,
    fat: 6.0,
    snf: 8.6,
  });

  const calcRate = (fat, snf) => {
    const bonus = Math.max(0, (fat - 4.5) * Number(fatBonusRate) + (snf - 8.0) * 1.5);
    return Number((Number(baseRatePerLitre) + bonus).toFixed(2));
  };

  const handleAddCollection = (e) => {
    e.preventDefault();
    const litres = Number(form.litres || 0);
    if (litres <= 0) return;
    const entry = {
      id: `DRY-0${collections.length + 1}`,
      date: new Date().toISOString().slice(0, 10),
      supplier: form.supplier,
      litres,
      fat: Number(form.fat),
      snf: Number(form.snf),
    };
    setCollections((prev) => [entry, ...prev]);
    onAudit?.('Dairy', `Recorded ${litres}L milk collection from ${form.supplier} (Fat ${entry.fat}%, SNF ${entry.snf}%).`);
  };

  const totalCollected = collections.reduce((s, c) => s + c.litres, 0);
  const totalDelivered = deliveries.reduce((s, d) => s + d.deliveredL, 0);
  const totalMissed = deliveries.reduce((s, d) => s + d.missedL, 0);
  const totalSpoiled = deliveries.reduce((s, d) => s + d.returnedL + d.spoiledL, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Collected Today</p><p className="mt-1 text-2xl font-bold text-navy-950">{totalCollected} L</p></ReusableCard>
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Delivered</p><p className="mt-1 text-2xl font-bold text-teal-700">{totalDelivered} L</p></ReusableCard>
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Missed Deliveries</p><p className="mt-1 text-2xl font-bold text-amber-600">{totalMissed} L</p></ReusableCard>
        <ReusableCard padding="md"><p className="text-xs text-slate-500">Returned / Spoiled</p><p className="mt-1 text-2xl font-bold text-rose-700">{totalSpoiled} L</p></ReusableCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ReusableCard title="Record Milk Collection" subtitle="Configurable quality-based costing (no hardware connected)">
            <form onSubmit={handleAddCollection} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700">Supplier</label>
                <input value={form.supplier} onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><label className="block text-xs font-medium text-slate-700">Litres</label><input type="number" min={1} value={form.litres} onChange={(e) => setForm((p) => ({ ...p, litres: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2" /></div>
                <div><label className="block text-xs font-medium text-slate-700">Fat %</label><input type="number" step="0.1" value={form.fat} onChange={(e) => setForm((p) => ({ ...p, fat: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2" /></div>
                <div><label className="block text-xs font-medium text-slate-700">SNF %</label><input type="number" step="0.1" value={form.snf} onChange={(e) => setForm((p) => ({ ...p, snf: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-2" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                <div><label className="text-slate-600">Base Rate (₹/L)</label><input type="number" value={baseRatePerLitre} onChange={(e) => setBaseRatePerLitre(e.target.value)} className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2" /></div>
                <div><label className="text-slate-600">Fat Bonus (₹/%)</label><input type="number" step="0.5" value={fatBonusRate} onChange={(e) => setFatBonusRate(e.target.value)} className="mt-1 h-8 w-full rounded border border-slate-300 bg-white px-2" /></div>
              </div>
              <ReusableButton type="submit" variant="primary" icon={Plus} className="w-full">
                Log Milk Collection
              </ReusableButton>
            </form>
          </ReusableCard>
        </div>

        <div className="lg:col-span-7">
          <ReusableCard title="Milk Collection & Quality Costing" padding="none">
            <div className="p-4">
              <ReusableTable
                data={collections}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'supplier', header: 'Supplier' },
                  { key: 'litres', header: 'Litres', align: 'right' },
                  { key: 'fat', header: 'Fat %', align: 'right' },
                  { key: 'snf', header: 'SNF %', align: 'right' },
                  {
                    key: 'cost',
                    header: 'Total Cost',
                    align: 'right',
                    render: (r) => {
                      const rate = calcRate(r.fat, r.snf);
                      return <span className="font-semibold text-navy-900">{formatINR(Math.round(r.litres * rate))}</span>;
                    },
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      </div>

      <ReusableCard title="Daily Customer Delivery Reconciliation" padding="none">
        <div className="p-4">
          <ReusableTable
            data={deliveries}
            columns={[
              { key: 'customer', header: 'Customer' },
              { key: 'route', header: 'Route' },
              { key: 'plannedL', header: 'Planned (L)', align: 'right' },
              { key: 'deliveredL', header: 'Delivered (L)', align: 'right' },
              { key: 'missedL', header: 'Missed (L)', align: 'right' },
              {
                key: 'spoilage',
                header: 'Returned / Spoiled',
                align: 'right',
                render: (r) => (
                  <StatusBadge tone={r.returnedL + r.spoiledL > 0 ? 'danger' : 'success'}>
                    {r.returnedL + r.spoiledL} L
                  </StatusBadge>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
