import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Boxes,
  CalendarClock,
  ChefHat,
  Cpu,
  Download,
  Edit3,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  Package,
  Plus,
  ScanBarcode,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { INITIAL_PRODUCTS } from '@/mock-data/products';
import { MOVEMENT_TYPES } from '@/mock-data/inventory';
import { useSmartInventory } from '@/app/SmartInventoryContext';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { InventoryOverviewCards } from './components/InventoryOverviewCards';
import {
  getStockStatus,
  ProductCatalogueTab,
} from './components/ProductCatalogueTab';
import { ProductFormModal } from './components/ProductFormModal';
import { ProductThumbnail } from './components/ProductThumbnail';
import { ScanUpdateStockTab } from './components/ScanUpdateStockTab';
import { BulkImportTab } from './components/BulkImportTab';
import { SmartInventoryOverviewTab } from './components/SmartInventoryOverviewTab';
import { SmartRackManagementTab } from './components/SmartRackManagementTab';
import { SmartRackMonitoringTab } from './components/SmartRackMonitoringTab';
import { RecipeInventoryTab } from './components/RecipeInventoryTab';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Product Catalogue', icon: Package },
  { id: 'racks', label: 'Smart Racks', icon: Cpu },
  { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'recipes', label: 'Recipes', icon: ChefHat },
  { id: 'stock', label: 'Stock Movements', icon: History },
  { id: 'scan', label: 'Scan & Update Stock', icon: ScanBarcode },
  { id: 'import', label: 'Bulk Import', icon: FileSpreadsheet },
  { id: 'batches', label: 'Batches, Expiry & Wastage', icon: CalendarClock },
];

export default function InventoryPage() {
  const {
    products,
    setProducts,
    movements,
    setMovements,
    batches,
    wastage,
    recordWastage,
  } = useSmartInventory();
  const [activeTab, setActiveTab] = useState('overview');

  // Stock Movement Filters
  const [movProductFilter, setMovProductFilter] = useState('');
  const [movTypeFilter, setMovTypeFilter] = useState('');
  const [movBranchFilter, setMovBranchFilter] = useState('');
  const [movUserFilter, setMovUserFilter] = useState('');
  const [movDateFilter, setMovDateFilter] = useState('');

  // Catalogue Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'in' | 'low' | 'out'
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  // Scanner prefill state
  const [scanPrefillBarcode, setScanPrefillBarcode] = useState('');

  // Modals / Drawers
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [prefillBarcode, setPrefillBarcode] = useState('');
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

  const computeStatusLabel = (stock, minStock) =>
    Number(stock) <= 0
      ? 'Out of Stock'
      : Number(stock) <= Number(minStock)
        ? 'Low Stock'
        : 'Active';

  const handleSaveProduct = (data) => {
    if (editTarget) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editTarget.id
            ? {
                ...p,
                ...data,
                status: computeStatusLabel(data.stock, data.minStock),
              }
            : p
        )
      );
    } else {
      const newProd = {
        id: `PRD-${101 + products.length}`,
        velocity: 'Fast',
        ...data,
        status: computeStatusLabel(data.stock, data.minStock),
      };
      setProducts((prev) => [newProd, ...prev]);
    }
    setProductModalOpen(false);
    setEditTarget(null);
    setPrefillBarcode('');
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
              status: computeStatusLabel(nextStock, p.minStock),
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

  const handleScannerAdjustment = ({
    productId,
    nextStock,
    delta,
    reason,
    reference,
  }) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              stock: nextStock,
              status: computeStatusLabel(nextStock, p.minStock),
            }
          : p
      )
    );

    setMovements((prev) => [
      {
        id: `MOV-${prev.length + 1}`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        productName: prod.name,
        type: 'Barcode Scan Adjust',
        branch: prod.warehouse || 'Main Branch',
        change: delta,
        balanceAfter: nextStock,
        reference: `${reason}${reference ? ` (${reference})` : ''}`,
      },
      ...prev,
    ]);
  };

  const handleBulkImportConfirm = (items) => {
    if (!items.length) return;
    setProducts((prev) => {
      const baseIndex = 101 + prev.length;
      const mapped = items.map((item, idx) => ({
        ...item,
        id: `PRD-${baseIndex + idx}`,
        status: computeStatusLabel(item.stock, item.minStock),
      }));
      return [...mapped, ...prev];
    });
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
              status: computeStatusLabel(nextStock, p.minStock),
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
    recordWastage({
      productId: wastageForm.productId,
      qty,
      reason: wastageForm.reason,
    });
    setWastageOpen(false);
  };

  const handleDuplicateProduct = (product) => {
    const copy = {
      ...product,
      id: undefined,
      name: `${product.name} (Copy)`,
      sku: `${product.sku}-COPY`,
      barcode: '',
    };
    setEditTarget(null);
    setPrefillBarcode('');
    // Open drawer pre-populated as a new product? Let's duplicate directly or open edit:
    // Adding directly to local state is instant and clear:
    setProducts((prev) => [
      {
        ...copy,
        id: `PRD-${101 + prev.length}`,
      },
      ...prev,
    ]);
  };

  const handleToggleActive = (product) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, isActive: p.isActive === false } : p
      )
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Name',
      'SKU',
      'Barcode',
      'Category',
      'Variant',
      'Unit',
      'Purchase Cost',
      'Selling Price',
      'Tax %',
      'Stock',
      'Min Stock',
      'Status',
    ];
    const rows = products.map((p) => [
      p.id,
      `"${String(p.name).replace(/"/g, '""')}"`,
      p.sku,
      p.barcode || '',
      p.category,
      `"${String(p.variant || '').replace(/"/g, '""')}"`,
      p.unit,
      p.purchaseCost,
      p.sellingPrice,
      p.taxRate ?? 0,
      p.stock,
      p.minStock,
      getStockStatus(p),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventory-catalogue-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const lowStockAlertCount = useMemo(
    () => products.filter((p) => Number(p.stock) <= Number(p.minStock)).length,
    [products]
  );

  return (
    <div className="space-y-5">
      {/* Phase 1A: Compact Professional Inventory Header */}
      <PageHeader
        title="Inventory & Stock Control"
        subtitle="Manage product catalogue, stock levels, barcode adjustments, and bulk imports."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (activeTab !== 'products') setActiveTab('products');
              }}
              placeholder="Quick search SKU / name..."
              className="w-full sm:w-52"
            />
            <ReusableButton
              size="sm"
              variant="ghost"
              icon={Download}
              onClick={handleExportCsv}
            >
              Export
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={FileSpreadsheet}
              onClick={() => setActiveTab('import')}
            >
              Bulk Import
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={ScanBarcode}
              onClick={() => setActiveTab('scan')}
            >
              Scan & Update Stock
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="primary"
              icon={Plus}
              onClick={() => {
                setEditTarget(null);
                setPrefillBarcode('');
                setProductModalOpen(true);
              }}
            >
              Add Product
            </ReusableButton>
          </div>
        }
      />

      {/* Phase 1B: 5 Inventory Overview Cards */}
      <InventoryOverviewCards
        products={products}
        stockFilter={stockFilter}
        onSelectStockFilter={(next) => {
          setStockFilter(next);
          if (activeTab !== 'products') setActiveTab('products');
        }}
      />

      {/* Phase 1C: 5-Tab Inventory Navigation */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full sm:min-w-0 rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap',
                  active
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
                {tab.id === 'products' && lowStockAlertCount > 0 && (
                  <span
                    className={cn(
                      'ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-warning-100 text-warning-800'
                    )}
                  >
                    {lowStockAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 0: Smart Inventory Overview */}
      {activeTab === 'overview' && (
        <SmartInventoryOverviewTab onSwitchTab={setActiveTab} />
      )}

      {/* Tab 1: Product Catalogue */}
      {activeTab === 'products' && (
        <ProductCatalogueTab
          products={products}
          search={search}
          onSearchChange={setSearch}
          catFilter={catFilter}
          onCatFilterChange={setCatFilter}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
          activeFilter={activeFilter}
          onActiveFilterChange={setActiveFilter}
          onViewProduct={(p) => setViewProduct(p)}
          onEditProduct={(p) => {
            setEditTarget(p);
            setPrefillBarcode('');
            setProductModalOpen(true);
          }}
          onAdjustStock={(p) => {
            setAdjustForm((prev) => ({ ...prev, productId: p.id }));
            setAdjustOpen(true);
          }}
          onScanProduct={(p) => {
            setScanPrefillBarcode(p.barcode || p.sku);
            setActiveTab('scan');
          }}
          onDuplicateProduct={handleDuplicateProduct}
          onToggleActive={handleToggleActive}
          onRecordWastage={(p) => {
            setWastageForm((prev) => ({ ...prev, productId: p.id }));
            setWastageOpen(true);
          }}
          onAddProduct={() => {
            setEditTarget(null);
            setPrefillBarcode('');
            setProductModalOpen(true);
          }}
        />
      )}

      {/* Smart Rack Management */}
      {activeTab === 'racks' && <SmartRackManagementTab />}

      {/* Smart Rack Live Monitoring */}
      {activeTab === 'monitoring' && <SmartRackMonitoringTab />}

      {/* Restaurant Recipe-Based Inventory */}
      {activeTab === 'recipes' && <RecipeInventoryTab />}

      {/* Tab 2: Stock Movements (Preserved + Enhanced) */}
      {activeTab === 'stock' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Boxes className="h-4 w-4 text-navy-700" />
              <span>
                Track manual adjustments, POS deductions, goods receipts, and branch stock transfers.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={SlidersHorizontal}
                onClick={() => setAdjustOpen(true)}
              >
                Adjust Stock
              </ReusableButton>
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={ArrowLeftRight}
                onClick={() => setTransferOpen(true)}
              >
                Branch Transfer
              </ReusableButton>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ReusableCard title="Fast-Moving Products" subtitle="High turnover items">
              <ul className="space-y-2 text-xs">
                {products
                  .filter((p) => p.velocity === 'Fast')
                  .map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium text-navy-900">{p.name}</span>
                      <StatusBadge tone="success">
                        {p.stock} {p.unit} left
                      </StatusBadge>
                    </li>
                  ))}
              </ul>
            </ReusableCard>
            <ReusableCard
              title="Slow-Moving Products"
              subtitle="Monitor for clearance or transfer"
            >
              <ul className="space-y-2 text-xs">
                {products
                  .filter((p) => p.velocity === 'Slow')
                  .map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium text-navy-900">{p.name}</span>
                      <StatusBadge tone="warning">
                        {p.stock} {p.unit} left
                      </StatusBadge>
                    </li>
                  ))}
              </ul>
            </ReusableCard>
          </div>

          <ReusableCard title="Stock Movement History" padding="none">
            <div className="space-y-3 p-4">
              <div className="grid gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  placeholder="Filter product..."
                  value={movProductFilter}
                  onChange={(e) => setMovProductFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
                />
                <select
                  value={movTypeFilter}
                  onChange={(e) => setMovTypeFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                >
                  <option value="">All Movement Types</option>
                  {MOVEMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Filter branch..."
                  value={movBranchFilter}
                  onChange={(e) => setMovBranchFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Filter user..."
                  value={movUserFilter}
                  onChange={(e) => setMovUserFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
                />
                <input
                  type="date"
                  value={movDateFilter}
                  onChange={(e) => setMovDateFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs"
                />
              </div>

              <ReusableTable
                data={movements.filter((m) => {
                  const okProd = !movProductFilter || m.productName?.toLowerCase().includes(movProductFilter.toLowerCase());
                  const okType = !movTypeFilter || m.type === movTypeFilter;
                  const okBranch = !movBranchFilter || m.branch?.toLowerCase().includes(movBranchFilter.toLowerCase());
                  const okUser = !movUserFilter || (m.user || '').toLowerCase().includes(movUserFilter.toLowerCase());
                  const okDate = !movDateFilter || (m.date || '').startsWith(movDateFilter);
                  return okProd && okType && okBranch && okUser && okDate;
                })}
                columns={[
                  { key: 'date', header: 'Date & Time' },
                  { key: 'productName', header: 'Product', render: (r) => <span className="font-medium text-navy-900">{r.productName}</span> },
                  { key: 'type', header: 'Type', render: (r) => <StatusBadge tone="neutral">{r.type}</StatusBadge> },
                  {
                    key: 'change',
                    header: 'Qty',
                    align: 'right',
                    render: (r) => (
                      <span
                        className={
                          r.change >= 0
                            ? 'font-semibold text-teal-700 tabular-nums'
                            : 'font-semibold text-rose-600 tabular-nums'
                        }
                      >
                        {r.change >= 0 ? `+${r.change}` : r.change} {r.unit || ''}
                      </span>
                    ),
                  },
                  { key: 'previousStock', header: 'Prev Stock', align: 'right', render: (r) => (r.previousStock ?? '—') },
                  { key: 'balanceAfter', header: 'New Expected', align: 'right' },
                  {
                    key: 'physicalStock',
                    header: 'Physical',
                    align: 'right',
                    render: (r) => (r.physicalStock != null ? `${r.physicalStock} ${r.unit || ''}` : '—'),
                  },
                  { key: 'source', header: 'Source', render: (r) => r.source || r.branch },
                  { key: 'reference', header: 'Txn ID' },
                  { key: 'user', header: 'User', render: (r) => r.user || 'Staff' },
                  { key: 'reason', header: 'Reason', render: (r) => r.reason || '—' },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Tab 3: Scan & Update Stock */}
      {activeTab === 'scan' && (
        <ScanUpdateStockTab
          products={products}
          initialBarcode={scanPrefillBarcode}
          onApplyAdjustment={handleScannerAdjustment}
          onCreateProductWithBarcode={(barcode) => {
            setEditTarget(null);
            setPrefillBarcode(barcode);
            setProductModalOpen(true);
          }}
        />
      )}

      {/* Tab 4: Bulk Import */}
      {activeTab === 'import' && (
        <BulkImportTab
          existingProducts={products}
          onConfirmImport={handleBulkImportConfirm}
        />
      )}

      {/* Tab 5: Batches, Expiry & Wastage (Preserved) */}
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
                      <StatusBadge
                        tone={r.status === 'Expiring Soon' ? 'warning' : 'success'}
                        dot
                      >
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
              <ReusableButton
                size="sm"
                variant="danger"
                icon={Trash2}
                onClick={() => setWastageOpen(true)}
              >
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
                    render: (r) => (
                      <span className="font-semibold text-rose-700 tabular-nums">
                        {formatINR(r.costImpact)}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Add / Edit Product Drawer */}
      <ProductFormModal
        isOpen={productModalOpen}
        onClose={() => {
          setProductModalOpen(false);
          setEditTarget(null);
          setPrefillBarcode('');
        }}
        initialData={editTarget}
        prefillBarcode={prefillBarcode}
        onSave={handleSaveProduct}
      />

      {/* Enhanced View Product Detail Modal */}
      <Modal
        isOpen={Boolean(viewProduct)}
        onClose={() => setViewProduct(null)}
        title={viewProduct?.name}
        subtitle={
          viewProduct
            ? `${viewProduct.sku} • ${viewProduct.category}`
            : ''
        }
        size="md"
        footer={
          viewProduct && (
            <>
              <ReusableButton
                size="sm"
                variant="secondary"
                onClick={() => setViewProduct(null)}
              >
                Close
              </ReusableButton>
              <ReusableButton
                size="sm"
                icon={Edit3}
                onClick={() => {
                  const target = viewProduct;
                  setViewProduct(null);
                  setEditTarget(target);
                  setProductModalOpen(true);
                }}
              >
                Edit Product
              </ReusableButton>
            </>
          )
        }
      >
        {viewProduct && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <ProductThumbnail product={viewProduct} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    tone={
                      getStockStatus(viewProduct) === 'In Stock'
                        ? 'success'
                        : getStockStatus(viewProduct) === 'Low Stock'
                          ? 'warning'
                          : 'danger'
                    }
                    dot
                  >
                    {getStockStatus(viewProduct)}
                  </StatusBadge>
                  <span className="text-xs text-slate-500">
                    {viewProduct.variant} ({viewProduct.unit})
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-600">
                  Barcode: {viewProduct.barcode || '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-xs text-slate-500">Purchase Cost</span>
                <p className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                  {formatINR(viewProduct.purchaseCost)}
                </p>
              </div>
              <div className="rounded-lg border border-navy-200 bg-navy-50/30 p-3">
                <span className="text-xs text-navy-700">Selling Price</span>
                <p className="mt-0.5 font-bold text-navy-950 tabular-nums">
                  {formatINR(viewProduct.sellingPrice)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-xs text-slate-500">Available Stock</span>
                <p className="mt-0.5 font-bold text-navy-900 tabular-nums">
                  {viewProduct.stock} {viewProduct.unit}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-xs text-slate-500">Min Stock Alert</span>
                <p className="mt-0.5 font-medium text-slate-700 tabular-nums">
                  {viewProduct.minStock} {viewProduct.unit}
                </p>
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500">
                Description
              </span>
              <p className="mt-1 text-sm text-slate-700">
                {viewProduct.description || '—'}
              </p>
            </div>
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
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setAdjustOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="adjust-form" size="sm">
              Apply Adjustment
            </ReusableButton>
          </>
        }
      >
        <form id="adjust-form" onSubmit={handleStockAdjust} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select
              value={adjustForm.productId}
              onChange={(e) =>
                setAdjustForm((p) => ({ ...p, productId: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Adjustment Qty (+ or -)
            </label>
            <input
              type="number"
              value={adjustForm.delta}
              onChange={(e) =>
                setAdjustForm((p) => ({ ...p, delta: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reason</label>
            <input
              type="text"
              value={adjustForm.reason}
              onChange={(e) =>
                setAdjustForm((p) => ({ ...p, reason: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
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
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setTransferOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="transfer-form" size="sm">
              Confirm Transfer
            </ReusableButton>
          </>
        }
      >
        <form id="transfer-form" onSubmit={handleBranchTransfer} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select
              value={transferForm.productId}
              onChange={(e) =>
                setTransferForm((p) => ({ ...p, productId: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">From</label>
              <input
                value={transferForm.fromBranch}
                onChange={(e) =>
                  setTransferForm((p) => ({ ...p, fromBranch: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">To</label>
              <input
                value={transferForm.toBranch}
                onChange={(e) =>
                  setTransferForm((p) => ({ ...p, toBranch: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Transfer Quantity
            </label>
            <input
              type="number"
              min={1}
              value={transferForm.qty}
              onChange={(e) =>
                setTransferForm((p) => ({ ...p, qty: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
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
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setWastageOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton
              type="submit"
              form="wastage-form"
              size="sm"
              variant="danger"
            >
              Save Wastage
            </ReusableButton>
          </>
        }
      >
        <form id="wastage-form" onSubmit={handleAddWastage} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select
              value={wastageForm.productId}
              onChange={(e) =>
                setWastageForm((p) => ({ ...p, productId: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Quantity Lost
            </label>
            <input
              type="number"
              min={1}
              value={wastageForm.qty}
              onChange={(e) =>
                setWastageForm((p) => ({ ...p, qty: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Reason</label>
            <input
              type="text"
              value={wastageForm.reason}
              onChange={(e) =>
                setWastageForm((p) => ({ ...p, reason: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
