import { INITIAL_PRODUCTS } from '@/mock-data/products';
import { INITIAL_BATCHES } from '@/mock-data/inventory';
import { ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function GeneralRetailWorkflow() {
  return (
    <div className="space-y-5">
      <ReusableCard
        title="General Retail — Packs, Units, Costs & Reorder Suggestions"
        subtitle="Connected to shared Phase 4 mock inventory records"
        padding="none"
      >
        <div className="p-4">
          <ReusableTable
            data={INITIAL_PRODUCTS}
            columns={[
              {
                key: 'name',
                header: 'Product',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.barcode} • {r.variant} ({r.unit})</p>
                  </div>
                ),
              },
              { key: 'purchaseCost', header: 'Supplier Cost', align: 'right', render: (r) => formatINR(r.purchaseCost) },
              { key: 'stock', header: 'Stock', align: 'right' },
              {
                key: 'velocity',
                header: 'Velocity',
                render: (r) => (
                  <StatusBadge tone={r.velocity === 'Fast' ? 'success' : 'warning'}>
                    {r.velocity}-moving
                  </StatusBadge>
                ),
              },
              {
                key: 'reorder',
                header: 'Suggested Reorder',
                align: 'right',
                render: (r) =>
                  r.stock <= r.minStock ? (
                    <span className="font-bold text-teal-700">+{r.minStock * 2 - r.stock} {r.unit}</span>
                  ) : (
                    <span className="text-xs text-slate-400">Sufficient</span>
                  ),
              },
            ]}
          />
        </div>
      </ReusableCard>

      <ReusableCard title="Batch & Expiry Risk Tracking" padding="none">
        <div className="p-4">
          <ReusableTable
            data={INITIAL_BATCHES}
            columns={[
              { key: 'productName', header: 'Product' },
              { key: 'batchNo', header: 'Batch #' },
              { key: 'qty', header: 'Qty', align: 'right' },
              { key: 'expiryDate', header: 'Expiry Date' },
              {
                key: 'status',
                header: 'Expiry Risk',
                render: (r) => (
                  <StatusBadge tone={r.status === 'Expiring Soon' ? 'danger' : 'success'} dot>
                    {r.status}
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
