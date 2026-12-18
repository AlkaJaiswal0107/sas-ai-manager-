import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Barcode,
  CheckCircle2,
  Equal,
  Minus,
  PackagePlus,
  PackageSearch,
  Plus,
  ScanBarcode,
  Search,
  X,
} from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { ProductThumbnail } from './ProductThumbnail';
import { getStockStatus } from './ProductCatalogueTab';
import { formatINR } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const ADJUSTMENT_REASONS = [
  'Supplier Stock Receipt',
  'Physical Count Correction',
  'Shelf Restock',
  'Damaged / Spoiled',
  'Customer Return',
  'Internal Consumption',
];

const STOCK_STATUS_TONE = {
  'In Stock': 'success',
  'Low Stock': 'warning',
  'Out of Stock': 'danger',
};

/**
 * Dedicated Scan & Update Stock workspace for USB keyboard-wedge barcode scanners and manual lookup.
 */
export function ScanUpdateStockTab({
  products = [],
  initialBarcode = '',
  onApplyAdjustment,
  onCreateProductWithBarcode,
}) {
  const inputRef = useRef(null);
  const [barcodeInput, setBarcodeInput] = useState(initialBarcode);
  const [activeBarcode, setActiveBarcode] = useState(initialBarcode);
  const [manualQuery, setManualQuery] = useState('');
  const [mode, setMode] = useState('add'); // 'add' | 'remove' | 'set'
  const [qty, setQty] = useState(5);
  const [reason, setReason] = useState(ADJUSTMENT_REASONS[0]);
  const [reference, setReference] = useState('');
  const [previewExpanded, setPreviewExpanded] = useState(true);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (initialBarcode) {
      setBarcodeInput(initialBarcode);
      setActiveBarcode(initialBarcode);
    }
  }, [initialBarcode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const matchedProduct = useMemo(() => {
    const code = activeBarcode.trim().toLowerCase();
    if (!code) return null;
    return (
      products.find(
        (p) =>
          (p.barcode && p.barcode.toLowerCase() === code) ||
          p.sku.toLowerCase() === code
      ) || null
    );
  }, [products, activeBarcode]);

  const searchSuggestions = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode && p.barcode.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [products, manualQuery]);

  const handleScanSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);
    setActiveBarcode(barcodeInput.trim());
    setPreviewExpanded(true);
  };

  const handleClear = () => {
    setBarcodeInput('');
    setActiveBarcode('');
    setManualQuery('');
    setFeedback(null);
    inputRef.current?.focus();
  };

  const handleSelectProduct = (product) => {
    const code = product.barcode || product.sku;
    setBarcodeInput(code);
    setActiveBarcode(code);
    setManualQuery('');
    setFeedback(null);
    setPreviewExpanded(true);
  };

  const numericQty = Math.max(0, Number(qty) || 0);
  const currentStock = Number(matchedProduct?.stock || 0);

  const { delta, nextStock } = useMemo(() => {
    if (!matchedProduct) return { delta: 0, nextStock: 0 };
    if (mode === 'add') {
      return { delta: numericQty, nextStock: currentStock + numericQty };
    }
    if (mode === 'remove') {
      const next = Math.max(0, currentStock - numericQty);
      return { delta: next - currentStock, nextStock: next };
    }
    // set
    return { delta: numericQty - currentStock, nextStock: numericQty };
  }, [matchedProduct, mode, numericQty, currentStock]);

  const nextStatus = matchedProduct
    ? getStockStatus({ ...matchedProduct, stock: nextStock })
    : 'In Stock';

  const handleConfirm = () => {
    if (!matchedProduct) return;
    if (mode !== 'set' && numericQty <= 0) return;

    onApplyAdjustment({
      productId: matchedProduct.id,
      nextStock,
      delta,
      reason,
      reference: reference.trim() || 'SCAN-ADJ',
    });

    setFeedback({
      productName: matchedProduct.name,
      previousStock: currentStock,
      newStock: nextStock,
      unit: matchedProduct.unit,
    });
    setReference('');
  };

  return (
    <div className="space-y-5">
      {/* Scanner Input Workspace */}
      <ReusableCard className="border-navy-200/80">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
              <ScanBarcode className="h-3.5 w-3.5" />
              <span>USB Scanner & Manual Lookup Ready</span>
            </div>
            <h2 className="text-lg font-semibold text-navy-950">
              Scan & Update Stock
            </h2>
            <p className="text-xs text-slate-500">
              Focus the barcode field below and scan with a connected USB barcode scanner (presses Enter automatically) or type a barcode / SKU.
            </p>
          </div>

          {/* Quick Demo Barcodes */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              Quick Demo:
            </span>
            {products.slice(0, 3).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProduct(p)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-700 hover:border-navy-300 hover:bg-navy-50"
              >
                {p.barcode} ({p.name.split(' ')[0]})
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setBarcodeInput('8901010999999');
                setActiveBarcode('8901010999999');
                setFeedback(null);
              }}
              className="rounded-md border border-danger-200 bg-danger-50/70 px-2 py-1 font-mono text-[11px] text-danger-700 hover:bg-danger-100"
            >
              8901010999999 (Unknown)
            </button>
          </div>
        </div>

        <form onSubmit={handleScanSubmit} className="mt-4 grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Scan or Enter Barcode / SKU
            </label>
            <div className="relative flex items-center">
              <ScanBarcode className="pointer-events-none absolute left-3.5 h-5 w-5 text-navy-700" />
              <input
                ref={inputRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Scan barcode here (e.g. 8901010001011) and press Enter..."
                className="h-12 w-full rounded-xl border-2 border-navy-200 bg-white pl-11 pr-24 font-mono text-sm font-medium text-navy-950 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500"
              />
              {barcodeInput && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear barcode"
                  className="absolute right-24 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <ReusableButton
                type="submit"
                size="md"
                className="absolute right-1.5 h-9 rounded-lg"
              >
                Lookup
              </ReusableButton>
            </div>
          </div>

          {/* Search product option */}
          <div className="relative lg:col-span-5">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Or Search Product by Name
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Type product name, e.g. Milk, Sugar, Rice..."
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50/60 pl-10 pr-4 text-sm focus:bg-white"
              />
            </div>

            {searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[76px] z-30 rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                {searchSuggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProduct(p)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left hover:bg-lavender-50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductThumbnail product={p} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-navy-900">
                          {p.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {p.sku} • {p.barcode}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-navy-900 tabular-nums">
                      {p.stock} {p.unit}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>
      </ReusableCard>

      {/* Feedback Banner after Adjustment */}
      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-xs text-success-800">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success-600" />
            <span>
              <strong>{feedback.productName}</strong> updated in frontend state:{' '}
              <strong>
                {feedback.previousStock} → {feedback.newStock} {feedback.unit}
              </strong>{' '}
              (logged to Stock Movements).
            </span>
          </div>
          <span className="rounded bg-white/80 px-2 py-0.5 text-[11px] font-medium text-success-700">
            UI Demo State Only
          </span>
        </div>
      )}

      {/* Result Area */}
      {!activeBarcode ? (
        <ReusableCard className="py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
            <Barcode className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-navy-950">
            Ready for Barcode Scan
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
            Scan an item barcode or choose one of the quick demo barcodes above to inspect stock levels and apply adjustments.
          </p>
        </ReusableCard>
      ) : !matchedProduct ? (
        /* Unknown Barcode State */
        <ReusableCard className="border-danger-200 bg-danger-50/30 py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-100 text-danger-700">
            <PackageSearch className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-navy-950">
            Product Not Found
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
            No product in the catalogue matches barcode{' '}
            <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-navy-900 border border-slate-200">
              {activeBarcode}
            </span>
            .
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <ReusableButton
              size="md"
              variant="secondary"
              onClick={handleClear}
            >
              Scan Another
            </ReusableButton>
            <ReusableButton
              size="md"
              icon={PackagePlus}
              onClick={() => onCreateProductWithBarcode(activeBarcode)}
            >
              Create New Product
            </ReusableButton>
          </div>
        </ReusableCard>
      ) : (
        /* Existing Product Found + Stock Adjustment Panel */
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Found Product Details */}
          <ReusableCard className="lg:col-span-5 space-y-4">
            <div className="flex items-start gap-3.5">
              <ProductThumbnail product={matchedProduct} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    tone={STOCK_STATUS_TONE[getStockStatus(matchedProduct)]}
                    dot
                  >
                    {getStockStatus(matchedProduct)}
                  </StatusBadge>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {matchedProduct.category}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-navy-950">
                  {matchedProduct.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {matchedProduct.variant || matchedProduct.unit} •{' '}
                  {formatINR(matchedProduct.sellingPrice)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
              <div>
                <span className="text-[11px] text-slate-500">SKU</span>
                <p className="mt-0.5 font-mono font-semibold text-navy-900">
                  {matchedProduct.sku}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Barcode</span>
                <p className="mt-0.5 font-mono font-semibold text-navy-900">
                  {matchedProduct.barcode || '—'}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Current Stock</span>
                <p className="mt-0.5 text-lg font-bold text-navy-950 tabular-nums">
                  {matchedProduct.stock}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    {matchedProduct.unit}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">
                  Minimum Stock Level
                </span>
                <p className="mt-0.5 text-lg font-bold text-slate-700 tabular-nums">
                  {matchedProduct.minStock}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    {matchedProduct.unit}
                  </span>
                </p>
              </div>
            </div>
          </ReusableCard>

          {/* Right: Stock Adjustment Panel */}
          <ReusableCard
            title="Stock Adjustment"
            subtitle="Choose adjustment type, enter quantity, and preview the resulting stock"
            className="lg:col-span-7"
          >
            <div className="space-y-4">
              {/* Mode Selector */}
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                {[
                  { id: 'add', label: 'Add Stock', icon: Plus },
                  { id: 'remove', label: 'Remove Stock', icon: Minus },
                  { id: 'set', label: 'Set Quantity', icon: Equal },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={cn(
                        'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all',
                        active
                          ? 'bg-navy-900 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-white hover:text-navy-900'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {mode === 'set'
                      ? `New Stock Quantity (${matchedProduct.unit})`
                      : `Adjustment Quantity (${matchedProduct.unit})`}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 text-base font-bold text-navy-950 tabular-nums"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[1, 5, 10, 25].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQty(preset)}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-navy-300 hover:bg-navy-50"
                      >
                        {mode === 'set' ? preset : `+${preset}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Adjustment Reason
                    </label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {ADJUSTMENT_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Reference / Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. PO-109, Shelf Audit #4"
                      className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Live Preview Box */}
              {previewExpanded && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
                      Stock Adjustment Preview
                    </span>
                    <StatusBadge tone={STOCK_STATUS_TONE[nextStatus]} dot>
                      Result: {nextStatus}
                    </StatusBadge>
                  </div>

                  <div className="grid grid-cols-3 items-center gap-2 text-center">
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                      <p className="text-[11px] text-slate-500">Current Stock</p>
                      <p className="mt-0.5 text-lg font-bold text-slate-800 tabular-nums">
                        {currentStock}
                      </p>
                    </div>

                    <div className="flex flex-col items-center justify-center">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums',
                          delta > 0
                            ? 'bg-success-100 text-success-800'
                            : delta < 0
                              ? 'bg-danger-100 text-danger-800'
                              : 'bg-slate-200 text-slate-700'
                        )}
                      >
                        {delta > 0 ? `+${delta}` : delta} {matchedProduct.unit}
                      </span>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 text-slate-400" />
                    </div>

                    <div className="rounded-lg border-2 border-navy-300 bg-white p-2.5">
                      <p className="text-[11px] font-medium text-navy-700">
                        New Stock Preview
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-navy-950 tabular-nums">
                        {nextStock}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <ReusableButton
                  size="md"
                  variant="secondary"
                  onClick={() => setPreviewExpanded((v) => !v)}
                >
                  Preview Stock Adjustment
                </ReusableButton>
                <ReusableButton
                  size="md"
                  variant="primary"
                  disabled={mode !== 'set' && numericQty <= 0}
                  onClick={handleConfirm}
                >
                  Confirm Adjustment
                </ReusableButton>
              </div>
            </div>
          </ReusableCard>
        </div>
      )}
    </div>
  );
}
