import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Edit3,
  Eye,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '@/mock-data/products';
import {
  INITIAL_BATCHES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_WASTAGE_RECORDS,
} from '@/mock-data/inventory';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { ProductFormModal } from './components/ProductFormModal';
import { formatINR } from '@/utils/formatters';

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [batches] = useState(INITIAL_BATCHES);
  const [wastage, setWastage] = useState(INITIAL_WASTAGE_RECORDS);

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modals
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustForm, setAdjustForm] = useState({
    productId: INITIAL_PRODUCTS[0].id,
    delta: 5,
    reason: 'Physical count correction',
  });

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({
    productId: INITIAL_PRODUCTS[0].id,
    qty: 2,
    fromBranch: 'Main Branch',
    toBranch: 'Branch B',
  });

  const [wastageOpen, setWastageOpen] = useState(false);
  const [wastageForm, setWastageForm] = useState({
    productId: INITIAL_PRODUCTS[1].id,
    qty: 1,
    reason: 'Spoilage / Damaged',
  });

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      const matchCat = !catFilter || p.category === catFilter;
      const matchLow = !lowStockOnly || p.stock <= p.minStock;
      return matchQ && matchCat && matchLow;
    });
  }, [products, search, catFilter, lowStockOnly]);

  const handleSaveProduct = (data) => {
    if (editTarget) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editTarget.id
            ? {
                ...p,
                ...data,
                status: data.stock <= data.minStock ? 'Low Stock' : 'Active',
              }
            : p
        )
      );
    } else {
      const newProd = {
        id: `PRD-${101 + products.length}`,
        velocity: 'Fast',
        ...data,
        status: data.stock <= data.minStock ? 'Low Stock' : 'Active',
      };
      setProducts((prev) => [newProd, ...prev]);
    }
    setProductModalOpen(false);
    setEditTarget(null);
  };

  const handleStockAdjust = (e) => {
    e.preventDefault();
    const delta = Number(adjustForm.delta);
    if (!delta) return;
    const prod = products.find((p) => p.id === adjustForm.productId);
    if (!prod) return;
    const nextStock = Math.max(0, prod.stock + delta);

    setProducts((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              stock: nextStock,
              status: nextStock <= p.minStock ? 'Low Stock' : 'Active',
            }
          : p
      )
    );
    setMovements((prev) => [
      {
        id: `MOV-${prev.length + 1}`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        productName: prod.name,
        type: 'Stock Adjustment',
        branch: 'Main Branch',
        change: delta,
        balanceAfter: nextStock,
        reference: adjustForm.reason || 'Manual',
      },
      ...prev,
    ]);
    setAdjustOpen(false);
  };

  const handleBranchTransfer = (e) => {
    e.preventDefault();
    const qty = Number(transferForm.qty);
    if (qty <= 0) return;
    const prod = products.find((p) => p.id === transferForm.productId);
    if (!prod) return;
    const nextStock = Math.max(0, prod.stock - qty);

    setProducts((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              stock: nextStock,
              status: nextStock <= p.minStock ? 'Low Stock' : 'Active',
            }
          : p
      )
    );
    setMovements((prev) => [
      {
        id: `MOV-${prev.length + 1}`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        productName: prod.name,
        type: `Transfer → ${transferForm.toBranch}`,
        branch: transferForm.fromBranch,
        change: -qty,
        balanceAfter: nextStock,
        reference: 'TRF-DEMO',
      },
      ...prev,
    ]);
    setTransferOpen(false);
  };

  const handleAddWastage = (e) => {
    e.preventDefault();
    const qty = Number(wastageForm.qty);
    if (qty <= 0) return;
    const prod = products.find((p) => p.id === wastageForm.productId);
    if (!prod) return;
    const nextStock = Math.max(0, prod.stock - qty);

    setProducts((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              stock: nextStock,
              status: nextStock <= p.minStock ? 'Low Stock' : 'Active',
            }
          : p
      )
    );
    setWastage((prev) => [
      {
        id: `WST-${prev.length + 1}`,
        date: new Date().toISOString().slice(0, 10),
        productName: prod.name,
        qty,
        reason: wastageForm.reason,
        costImpact: qty * prod.purchaseCost,
      },
      ...prev,
    ]);
    setWastageOpen(false);
  };

  const productColumns = [
    {
      key: 'name',
      header: 'Product Name',
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.name}</p>
          <p className="text-xs text-slate-500">{r.sku} • {r.barcode}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category' },
    { key: 'variant', header: 'Variant' },
    { key: 'unit', header: 'Unit' },
    {
      key: 'purchaseCost',
      header: 'Cost',
      align: 'right',
      render: (r) => formatINR(r.purchaseCost),
    },
    {
      key: 'sellingPrice',
      header: 'Price',
      align: 'right',
      render: (r) => <span className="font-semibold">{formatINR(r.sellingPrice)}</span>,
    },
    {
      key: 'stock',
      header: 'Stock',
      align: 'right',
      render: (r) => (
        <span className={r.stock <= r.minStock ? 'font-bold text-rose-600' : 'font-semibold text-navy-900'}>
          {r.stock}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge tone={r.status === 'Low Stock' ? 'danger' : 'success'} dot>
          {r.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewProduct(r)}>
            View
          </ReusableButton>
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={Edit3}
            onClick={() => {
              setEditTarget(r);
              setProductModalOpen(true);
            }}
          >
            Edit
          </ReusableButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Stock Control"
        subtitle="Products, variants, stock adjustments, branch transfers, batches, expiry, and wastage."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ReusableButton size="sm" variant="secondary" icon={SlidersHorizontal} onClick={() => setAdjustOpen(true)}>
              Adjust Stock
            </ReusableButton>
            <ReusableButton size="sm" variant="secondary" icon={ArrowLeftRight} onClick={() => setTransferOpen(true)}>
              Branch Transfer
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="primary"
              icon={Plus}
              onClick={() => {
                setEditTarget(null);
                setProductModalOpen(true);
              }}
            >
              Add Product
            </ReusableButton>
          </div>
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'products', label: 'Product Listing' },
          { id: 'stock', label: 'Stock Movements & Velocity' },
          { id: 'batches', label: 'Batches, Expiry & Wastage' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === t.id
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <ReusableCard
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, SKU, barcode..."
                className="w-56"
              />
              <FilterDropdown
                value={catFilter}
                onChange={setCatFilter}
                placeholder="All Categories"
                options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={(e) => setLowStockOnly(e.target.checked)}
                  className="h-4 w-4 rounded text-teal-600"
                />
                <span>Low Stock Only</span>
              </label>
            </div>
          }
          title="Product Catalog"
        >
          <div className="p-4">
            <ReusableTable columns={productColumns} data={filteredProducts} />
          </div>
        </ReusableCard>
      )}

      {activeTab === 'stock' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <ReusableCard title="Fast-Moving Products" subtitle="High turnover items">
              <ul className="space-y-2 text-xs">
                {products
                  .filter((p) => p.velocity === 'Fast')
                  .map((p) => (
                    <li key={p.id} className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="font-medium text-navy-900">{p.name}</span>
                      <StatusBadge tone="success">{p.stock} {p.unit} left</StatusBadge>
                    </li>
                  ))}
              </ul>
            </ReusableCard>
            <ReusableCard title="Slow-Moving Products" subtitle="Monitor for clearance or transfer">
              <ul className="space-y-2 text-xs">
                {products
                  .filter((p) => p.velocity === 'Slow')
                  .map((p) => (
                    <li key={p.id} className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                      <span className="font-medium text-navy-900">{p.name}</span>
                      <StatusBadge tone="warning">{p.stock} {p.unit} left</StatusBadge>
                    </li>
                  ))}
              </ul>
            </ReusableCard>
          </div>

          <ReusableCard title="Stock Movement History" padding="none">
            <div className="p-4">
              <ReusableTable
                data={movements}
                columns={[
                  { key: 'date', header: 'Date & Time' },
                  { key: 'productName', header: 'Product' },
                  { key: 'type', header: 'Movement Type' },
                  { key: 'branch', header: 'Branch' },
                  {
                    key: 'change',
                    header: 'Qty Change',
                    align: 'right',
                    render: (r) => (
                      <span className={r.change >= 0 ? 'font-semibold text-teal-700' : 'font-semibold text-rose-600'}>
                        {r.change >= 0 ? `+${r.change}` : r.change}
                      </span>
                    ),
                  },
                  { key: 'balanceAfter', header: 'Balance', align: 'right' },
                  { key: 'reference', header: 'Reference' },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {activeTab === 'batches' && (
        <div className="space-y-5">
          <ReusableCard title="Batch & Expiry Tracking" padding="none">
            <div className="p-4">
              <ReusableTable
                data={batches}
                columns={[
                  { key: 'productName', header: 'Product' },
                  { key: 'batchNo', header: 'Batch #' },
                  { key: 'qty', header: 'Qty', align: 'right' },
                  { key: 'expiryDate', header: 'Expiry Date' },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Expiring Soon' ? 'warning' : 'success'} dot>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard
            title="Wastage Records"
            padding="none"
            actions={
              <ReusableButton size="sm" variant="danger" icon={Trash2} onClick={() => setWastageOpen(true)}>
                Record Wastage
              </ReusableButton>
            }
          >
            <div className="p-4">
              <ReusableTable
                data={wastage}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'productName', header: 'Product' },
                  { key: 'qty', header: 'Qty', align: 'right' },
                  { key: 'reason', header: 'Reason' },
                  {
                    key: 'costImpact',
                    header: 'Cost Impact',
                    align: 'right',
                    render: (r) => <span className="font-semibold text-rose-700">{formatINR(r.costImpact)}</span>,
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      <ProductFormModal
        isOpen={productModalOpen}
        onClose={() => {
          setProductModalOpen(false);
          setEditTarget(null);
        }}
        initialData={editTarget}
        onSave={handleSaveProduct}
      />

      {/* View Product Detail Modal */}
      <Modal
        isOpen={Boolean(viewProduct)}
        onClose={() => setViewProduct(null)}
        title={viewProduct?.name}
        subtitle={viewProduct ? `${viewProduct.sku} • ${viewProduct.category}` : ''}
      >
        {viewProduct && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-xs text-slate-500">Barcode:</span> <p className="font-medium">{viewProduct.barcode}</p></div>
            <div><span className="text-xs text-slate-500">Variant / Unit:</span> <p className="font-medium">{viewProduct.variant} ({viewProduct.unit})</p></div>
            <div><span className="text-xs text-slate-500">Purchase Cost:</span> <p className="font-medium">{formatINR(viewProduct.purchaseCost)}</p></div>
            <div><span className="text-xs text-slate-500">Selling Price:</span> <p className="font-bold text-navy-900">{formatINR(viewProduct.sellingPrice)}</p></div>
            <div><span className="text-xs text-slate-500">Available Stock:</span> <p className="font-bold">{viewProduct.stock}</p></div>
            <div><span className="text-xs text-slate-500">Min Stock Alert:</span> <p className="font-medium">{viewProduct.minStock}</p></div>
            <div className="col-span-2"><span className="text-xs text-slate-500">Description:</span> <p className="text-slate-700">{viewProduct.description || '—'}</p></div>
          </div>
        )}
      </Modal>

      {/* Stock Adjustment Modal */}
      <Modal
        isOpen={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        title="Stock Adjustment"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setAdjustOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="adjust-form" size="sm">Apply Adjustment</ReusableButton>
          </>
        }
      >
        <form id="adjust-form" onSubmit={handleStockAdjust} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select value={adjustForm.productId} onChange={(e) => setAdjustForm((p) => ({ ...p, productId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Adjustment Qty (+ or -)</label>
            <input type="number" value={adjustForm.delta} onChange={(e) => setAdjustForm((p) => ({ ...p, delta: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reason</label>
            <input type="text" value={adjustForm.reason} onChange={(e) => setAdjustForm((p) => ({ ...p, reason: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
        </form>
      </Modal>

      {/* Branch Transfer Modal */}
      <Modal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Branch Stock Transfer"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setTransferOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="transfer-form" size="sm">Confirm Transfer</ReusableButton>
          </>
        }
      >
        <form id="transfer-form" onSubmit={handleBranchTransfer} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select value={transferForm.productId} onChange={(e) => setTransferForm((p) => ({ ...p, productId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">From</label>
              <input value={transferForm.fromBranch} onChange={(e) => setTransferForm((p) => ({ ...p, fromBranch: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">To</label>
              <input value={transferForm.toBranch} onChange={(e) => setTransferForm((p) => ({ ...p, toBranch: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Transfer Quantity</label>
            <input type="number" min={1} value={transferForm.qty} onChange={(e) => setTransferForm((p) => ({ ...p, qty: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
        </form>
      </Modal>

      {/* Wastage Modal */}
      <Modal
        isOpen={wastageOpen}
        onClose={() => setWastageOpen(false)}
        title="Record Wastage"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setWastageOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="wastage-form" size="sm" variant="danger">Save Wastage</ReusableButton>
          </>
        }
      >
        <form id="wastage-form" onSubmit={handleAddWastage} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select value={wastageForm.productId} onChange={(e) => setWastageForm((p) => ({ ...p, productId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Quantity Lost</label>
            <input type="number" min={1} value={wastageForm.qty} onChange={(e) => setWastageForm((p) => ({ ...p, qty: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reason</label>
            <input type="text" value={wastageForm.reason} onChange={(e) => setWastageForm((p) => ({ ...p, reason: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
