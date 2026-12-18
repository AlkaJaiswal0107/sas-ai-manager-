import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { INITIAL_CLOTHING_STOCK } from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function ClothingStoreWorkflow({ onAudit }) {
  const [styles, setStyles] = useState(INITIAL_CLOTHING_STOCK);
  const [approvalMsg, setApprovalMsg] = useState('');

  const handleReturnSize = (styleId, sizeKey) => {
    setStyles((prev) =>
      prev.map((st) =>
        st.id === styleId
          ? { ...st, sizes: { ...st.sizes, [sizeKey]: st.sizes[sizeKey] + 1 } }
          : st
      )
    );
    onAudit?.('Clothing Store', `Recorded customer return (+1 size ${sizeKey}) for ${styleId}.`);
  };

  const handleApproveSuggestion = (style, actionType) => {
    setApprovalMsg(`${actionType} approved for ${style.style} (Demo)`);
    onAudit?.('Clothing Store', `Manager approved ${actionType} for ${style.style}.`);
    setTimeout(() => setApprovalMsg(''), 2500);
  };

  return (
    <div className="space-y-5">
      <ReusableCard
        title="Clothing Style, Size & Colour Matrix"
        subtitle="Inspect size gaps, dead stock, and process returns or approved markdowns/transfers."
        padding="none"
        actions={approvalMsg && <StatusBadge tone="success">{approvalMsg}</StatusBadge>}
      >
        <div className="p-4">
          <ReusableTable
            data={styles}
            columns={[
              {
                key: 'style',
                header: 'Style & Season',
                render: (r) => (
                  <div>
                    <p className="font-semibold text-navy-900">{r.style}</p>
                    <p className="text-xs text-slate-500">{r.colour} • {r.season}</p>
                  </div>
                ),
              },
              { key: 'price', header: 'Price', align: 'right', render: (r) => formatINR(r.price) },
              {
                key: 'sizes',
                header: 'Size-wise Stock (S / M / L / XL)',
                render: (r) => (
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {Object.entries(r.sizes).map(([sz, qty]) => (
                      <StatusBadge key={sz} tone={qty === 0 ? 'danger' : 'neutral'}>
                        {sz}: {qty}
                      </StatusBadge>
                    ))}
                  </div>
                ),
              },
              {
                key: 'flags',
                header: 'Alerts',
                render: (r) => {
                  const hasGap = Object.values(r.sizes).some((q) => q === 0);
                  return (
                    <div className="flex flex-wrap gap-1">
                      {hasGap && <StatusBadge tone="warning">Size Gap</StatusBadge>}
                      {r.deadStock && <StatusBadge tone="danger">Dead Stock</StatusBadge>}
                      {!hasGap && !r.deadStock && <StatusBadge tone="success">Healthy</StatusBadge>}
                    </div>
                  );
                },
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex flex-wrap items-center justify-end gap-1">
                    <ReusableButton
                      size="sm"
                      variant="secondary"
                      icon={RotateCcw}
                      onClick={() => handleReturnSize(r.id, 'M')}
                    >
                      Return (M)
                    </ReusableButton>
                    <ReusableButton
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        handleApproveSuggestion(
                          r,
                          r.deadStock ? 'Markdown' : 'Branch Transfer'
                        )
                      }
                    >
                      {r.deadStock ? 'Approve Markdown' : 'Approve Transfer'}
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
