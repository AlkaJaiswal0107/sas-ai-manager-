import { useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  IndianRupee,
  Package,
  PackageX,
} from 'lucide-react';
import { Modal } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

/**
 * Five compact SaaS overview metric cards for Inventory & Stock Control.
 */
export function InventoryOverviewCards({
  products = [],
  stockFilter = 'all',
  onSelectStockFilter,
}) {
  const [detailModal, setDetailModal] = useState(null); // 'units' | 'value' | null
  const totalProducts = products.length;
  const activeCount = products.filter((p) => p.isActive !== false).length;
  const totalUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
  const lowStockCount = products.filter(
    (p) => Number(p.stock) > 0 && Number(p.stock) <= Number(p.minStock)
  ).length;
  const outOfStockCount = products.filter((p) => Number(p.stock) <= 0).length;
  const inventoryCostValue = products.reduce(
    (sum, p) => sum + Number(p.stock || 0) * Number(p.purchaseCost || 0),
    0
  );
  const inventoryRetailValue = products.reduce(
    (sum, p) => sum + Number(p.stock || 0) * Number(p.sellingPrice || 0),
    0
  );

  const cards = [
    {
      id: 'all',
      label: 'Total Products',
      value: totalProducts.toLocaleString('en-IN'),
      sublabel: `${activeCount} active SKUs`,
      icon: Package,
      iconBg: 'bg-navy-50 text-navy-800 border-navy-200/70',
      clickable: true,
    },
    {
      id: 'units',
      label: 'Total Stock Units',
      value: totalUnits.toLocaleString('en-IN'),
      sublabel: 'Across all categories',
      icon: Boxes,
      iconBg: 'bg-electric-50 text-electric-700 border-electric-200/70',
      clickable: true,
    },
    {
      id: 'low',
      label: 'Low Stock Products',
      value: lowStockCount.toLocaleString('en-IN'),
      sublabel: lowStockCount > 0 ? 'Reorder attention' : 'All levels healthy',
      icon: AlertTriangle,
      iconBg:
        lowStockCount > 0
          ? 'bg-warning-50 text-warning-700 border-warning-200'
          : 'bg-slate-100 text-slate-600 border-slate-200',
      valueClass: lowStockCount > 0 ? 'text-warning-700' : 'text-navy-950',
      clickable: true,
    },
    {
      id: 'out',
      label: 'Out of Stock',
      value: outOfStockCount.toLocaleString('en-IN'),
      sublabel: outOfStockCount > 0 ? 'Immediate restock' : 'Zero stockouts',
      icon: PackageX,
      iconBg:
        outOfStockCount > 0
          ? 'bg-danger-50 text-danger-700 border-danger-200'
          : 'bg-slate-100 text-slate-600 border-slate-200',
      valueClass: outOfStockCount > 0 ? 'text-danger-700' : 'text-navy-950',
      clickable: true,
    },
    {
      id: 'value',
      label: 'Inventory Value',
      value: formatINR(inventoryCostValue),
      sublabel: `Retail ${formatINR(inventoryRetailValue)}`,
      icon: IndianRupee,
      iconBg: 'bg-success-50 text-success-700 border-success-200',
      clickable: true,
    },
  ];

  const handleCardClick = (cardId) => {
    if (cardId === 'units' || cardId === 'value') {
      setDetailModal(cardId);
      return;
    }
    if (onSelectStockFilter) {
      onSelectStockFilter(cardId === stockFilter ? 'all' : cardId);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected =
            ((card.id === 'all' && stockFilter === 'all') ||
              (card.id === 'low' && stockFilter === 'low') ||
              (card.id === 'out' && stockFilter === 'out')) &&
            onSelectStockFilter;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(card.id)}
              className={cn(
                'group flex items-start justify-between gap-3 rounded-xl border bg-white p-4 text-left shadow-card transition-all cursor-pointer hover:border-navy-300 hover:shadow-card-hover',
                isSelected
                  ? 'border-navy-700 ring-1 ring-navy-700/20'
                  : 'border-slate-200'
              )}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p
                  className={cn(
                    'mt-1.5 text-xl font-bold tracking-tight tabular-nums',
                    card.valueClass || 'text-navy-950'
                  )}
                >
                  {card.value}
                </p>
                <p className="mt-1 truncate text-[11px] text-slate-500">
                  {card.sublabel}
                </p>
              </div>
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                  card.iconBg
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Total Stock Units Breakdown Modal */}
      <Modal
        isOpen={detailModal === 'units'}
        onClose={() => setDetailModal(null)}
        title={`Total Stock Units Breakdown (${totalUnits.toLocaleString('en-IN')})`}
        size="lg"
      >
        <ReusableTable
          data={products}
          columns={[
            { key: 'name', header: 'Product', render: (p) => <span className="font-medium text-navy-900">{p.name}</span> },
            { key: 'category', header: 'Category' },
            { key: 'storageLocation', header: 'Location', render: (p) => p.storageLocation || p.warehouse || '—' },
            {
              key: 'stock',
              header: 'Available Stock',
              align: 'right',
              render: (p) => <span className="font-semibold tabular-nums">{p.stock} {p.unit}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (p) => (
                <StatusBadge
                  tone={Number(p.stock) <= 0 ? 'danger' : Number(p.stock) <= Number(p.minStock) ? 'warning' : 'success'}
                  dot
                >
                  {Number(p.stock) <= 0 ? 'Out of Stock' : Number(p.stock) <= Number(p.minStock) ? 'Low Stock' : 'In Stock'}
                </StatusBadge>
              ),
            },
          ]}
        />
      </Modal>

      {/* Inventory Value Breakdown Modal */}
      <Modal
        isOpen={detailModal === 'value'}
        onClose={() => setDetailModal(null)}
        title={`Inventory Valuation (${formatINR(inventoryCostValue)} Cost / ${formatINR(inventoryRetailValue)} Retail)`}
        size="xl"
      >
        <ReusableTable
          data={products}
          columns={[
            { key: 'name', header: 'Product', render: (p) => <span className="font-medium text-navy-900">{p.name}</span> },
            {
              key: 'stock',
              header: 'Stock',
              align: 'right',
              render: (p) => <span className="tabular-nums">{p.stock} {p.unit}</span>,
            },
            {
              key: 'purchaseCost',
              header: 'Purchase Cost',
              align: 'right',
              render: (p) => formatINR(p.purchaseCost),
            },
            {
              key: 'sellingPrice',
              header: 'Selling Price',
              align: 'right',
              render: (p) => formatINR(p.sellingPrice),
            },
            {
              key: 'costValue',
              header: 'Cost Value',
              align: 'right',
              render: (p) => (
                <span className="font-semibold text-navy-900 tabular-nums">
                  {formatINR(Number(p.stock || 0) * Number(p.purchaseCost || 0))}
                </span>
              ),
            },
            {
              key: 'retailValue',
              header: 'Retail Value',
              align: 'right',
              render: (p) => (
                <span className="font-semibold text-teal-700 tabular-nums">
                  {formatINR(Number(p.stock || 0) * Number(p.sellingPrice || 0))}
                </span>
              ),
            },
          ]}
        />
      </Modal>
    </>
  );
}
