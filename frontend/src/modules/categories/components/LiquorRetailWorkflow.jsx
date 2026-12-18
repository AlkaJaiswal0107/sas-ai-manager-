import { useState } from 'react';
import { Lock } from 'lucide-react';
import { INITIAL_LIQUOR_STOCK } from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';

export function LiquorRetailWorkflow({ onAudit }) {
  const [stock, setStock] = useState(INITIAL_LIQUOR_STOCK);
  const [restrictions, setRestrictions] = useState({
    restrictPromotions: true,
    restrictDelivery: true,
    restrictAgeCheck: true,
    localApprovalStatus: 'Pending Local Excise Approval',
  });

  const adjustCount = (id, delta) => {
    setStock((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, countedBottles: Math.max(0, item.countedBottles + delta) }
          : item
      )
    );
  };

  return (
    <div className="space-y-5">
      <ReusableCard
        title="Sales, Promotion & Delivery Restrictions"
        subtitle="Restricted workflows are disabled by default. No legal compliance claims or alcohol delivery processing."
        actions={<StatusBadge tone="warning" dot>{restrictions.localApprovalStatus}</StatusBadge>}
      >
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3 cursor-pointer">
            <span className="font-medium text-navy-900">Block Promotional Discounts</span>
            <input
              type="checkbox"
              checked={restrictions.restrictPromotions}
              onChange={(e) => {
                setRestrictions((p) => ({ ...p, restrictPromotions: e.target.checked }));
                onAudit?.('Liquor Retail', `Promotion restriction set to ${e.target.checked}.`);
              }}
              className="h-4 w-4 rounded text-teal-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3 cursor-pointer">
            <span className="font-medium text-navy-900">Disable Online Delivery Workflow</span>
            <input
              type="checkbox"
              checked={restrictions.restrictDelivery}
              onChange={(e) => {
                setRestrictions((p) => ({ ...p, restrictDelivery: e.target.checked }));
                onAudit?.('Liquor Retail', `Delivery restriction set to ${e.target.checked}.`);
              }}
              className="h-4 w-4 rounded text-teal-600"
            />
          </label>
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <Lock className="h-3.5 w-3.5 text-amber-600" />
              Online Alcohol Ordering
            </span>
            <StatusBadge tone="danger">Disabled</StatusBadge>
          </div>
        </div>
      </ReusableCard>

      <ReusableCard title="Brand & Bottle-Level Stock Variance" padding="none">
        <div className="p-4">
          <ReusableTable
            data={stock}
            columns={[
              {
                key: 'brand',
                header: 'Brand & Variant',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.brand}</p>
                    <p className="text-xs text-slate-500">{r.variant} • {r.packSize}</p>
                  </div>
                ),
              },
              { key: 'systemBottles', header: 'System Bottles', align: 'right' },
              { key: 'countedBottles', header: 'Counted Bottles', align: 'right' },
              {
                key: 'variance',
                header: 'Variance',
                align: 'right',
                render: (r) => {
                  const v = r.countedBottles - r.systemBottles;
                  return (
                    <StatusBadge tone={v === 0 ? 'success' : 'danger'}>
                      {v === 0 ? '0' : v}
                    </StatusBadge>
                  );
                },
              },
              {
                key: 'actions',
                header: 'Reconcile',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1">
                    <ReusableButton size="sm" variant="secondary" onClick={() => adjustCount(r.id, -1)}>-1</ReusableButton>
                    <ReusableButton size="sm" variant="secondary" onClick={() => adjustCount(r.id, 1)}>+1</ReusableButton>
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setStock((prev) =>
                          prev.map((x) =>
                            x.id === r.id ? { ...x, systemBottles: x.countedBottles } : x
                          )
                        );
                        onAudit?.('Liquor Retail', `Reconciled bottle count for ${r.brand}.`);
                      }}
                    >
                      Reconcile
                    </ReusableButton>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
