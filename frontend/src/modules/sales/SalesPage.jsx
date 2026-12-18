import { useMemo, useState } from 'react';
import {
  Barcode,
  Eye,
  Minus,
  Plus,
  Receipt,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { INITIAL_PRODUCTS, PRODUCT_CATEGORIES } from '@/mock-data/products';
import { INITIAL_INVOICES } from '@/mock-data/invoices';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  FilterDropdown,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { InvoicePreviewModal } from './components/InvoicePreviewModal';
import { ReturnWorkflowModal } from './components/ReturnWorkflowModal';
import { formatINR } from '@/utils/formatters';

export default function SalesPage() {
  const [activeTab, setActiveTab] = useState('pos');
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);

  // POS Search & Cart state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState([
    {
      productId: 'PRD-101',
      name: 'Sugar 1kg',
      price: 100,
      taxRate: 5,
      qty: 3,
      maxStock: 10,
    },
  ]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountAuthorised, setDiscountAuthorised] = useState(true);

  // Payment labels state
  const [paymentLabel, setPaymentLabel] = useState('Mixed');
  const [splitAmounts, setSplitAmounts] = useState({
    Cash: 200,
    Credit: 100,
    UPI: 0,
    Card: 0,
  });
  const [posError, setPosError] = useState('');

  // History filters & modals
  const [historySearch, setHistorySearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [returnTarget, setReturnTarget] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q);
      const matchCat = !categoryFilter || p.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [products, search, categoryFilter]);

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setPosError('');
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((c) =>
          c.productId === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.sellingPrice,
          taxRate: product.taxRate,
          qty: 1,
          maxStock: product.stock,
        },
      ];
    });
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    const found = products.find(
      (p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase()
    );
    if (found) {
      addToCart(found);
      setBarcodeInput('');
      setPosError('');
    } else {
      setPosError(`No product matched barcode/SKU "${code}".`);
    }
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId
            ? { ...c, qty: Math.min(c.maxStock, c.qty + delta) }
            : c
        )
        .filter((c) => c.qty > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const totals = useMemo(() => {
    const gross = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const effectiveDiscount = discountAuthorised
      ? Math.round((gross * Number(discountPercent || 0)) / 100)
      : 0;
    const discountedTotal = Math.max(0, gross - effectiveDiscount);
    const tax = cart.reduce((sum, item) => {
      const lineTotal = item.price * item.qty;
      const share = gross > 0 ? lineTotal / gross : 0;
      const netLine = Math.max(0, lineTotal - effectiveDiscount * share);
      return sum + Math.round((netLine * item.taxRate) / 100);
    }, 0);
    const subtotal = Math.max(0, discountedTotal - tax);
    return {
      gross,
      discount: effectiveDiscount,
      subtotal,
      tax,
      finalTotal: discountedTotal,
    };
  }, [cart, discountPercent, discountAuthorised]);

  const handlePaymentLabelChange = (mode) => {
    setPaymentLabel(mode);
    setPosError('');
    if (mode !== 'Mixed') {
      setSplitAmounts({
        Cash: mode === 'Cash' ? totals.finalTotal : 0,
        UPI: mode === 'UPI' ? totals.finalTotal : 0,
        Card: mode === 'Card' ? totals.finalTotal : 0,
        Credit: mode === 'Credit' ? totals.finalTotal : 0,
      });
    }
  };

  const handleGenerateBill = () => {
    if (!cart.length) {
      setPosError('Add at least one item to the cart.');
      return;
    }
    if (Number(discountPercent) > 0 && !discountAuthorised) {
      setPosError('Authorised manager/owner approval required for discount.');
      return;
    }

    const activeSplit =
      paymentLabel === 'Mixed'
        ? splitAmounts
        : {
            Cash: paymentLabel === 'Cash' ? totals.finalTotal : 0,
            UPI: paymentLabel === 'UPI' ? totals.finalTotal : 0,
            Card: paymentLabel === 'Card' ? totals.finalTotal : 0,
            Credit: paymentLabel === 'Credit' ? totals.finalTotal : 0,
          };

    const splitSum = Object.values(activeSplit).reduce(
      (s, v) => s + Number(v || 0),
      0
    );

    if (splitSum !== totals.finalTotal) {
      setPosError(
        `Payment split (${formatINR(splitSum)}) must equal bill total (${formatINR(totals.finalTotal)}).`
      );
      return;
    }

    const nextInvId = `INV-${String(invoices.length + 1).padStart(3, '0')}`;
    const newInvoice = {
      id: nextInvId,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      branch: 'Main Branch',
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim() || '—',
      paymentLabel,
      paymentSplit: activeSplit,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.finalTotal,
      status: 'Completed',
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        qty: c.qty,
        price: c.price,
        total: c.price * c.qty,
      })),
    };

    // Deduct stock in local mock state
    setProducts((prev) =>
      prev.map((p) => {
        const line = cart.find((c) => c.productId === p.id);
        if (!line) return p;
        const nextStock = Math.max(0, p.stock - line.qty);
        return {
          ...p,
          stock: nextStock,
          status: nextStock <= p.minStock ? 'Low Stock' : 'Active',
        };
      })
    );

    setInvoices((prev) => [newInvoice, ...prev]);
    setPreviewInvoice(newInvoice);
    setCart([]);
    setDiscountPercent(0);
    setPosError('');
  };

  const handleConfirmReturn = ({ invoiceId, returnQtys, reason }) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'Returned',
              returnReason: reason,
              returnApprover: 'Owner / Manager',
            }
          : inv
      )
    );
    setProducts((prev) =>
      prev.map((p) => {
        const addedBack = Number(returnQtys[p.id] || 0);
        if (!addedBack) return p;
        const nextStock = p.stock + addedBack;
        return {
          ...p,
          stock: nextStock,
          status: nextStock <= p.minStock ? 'Low Stock' : 'Active',
        };
      })
    );
    setReturnTarget(null);
  };

  const filteredInvoices = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q);
      const matchPay = !paymentFilter || inv.paymentLabel === paymentFilter;
      return matchSearch && matchPay;
    });
  }, [invoices, historySearch, paymentFilter]);

  const invoiceColumns = [
    {
      key: 'id',
      header: 'Invoice #',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.id}</p>
          <p className="text-xs text-slate-500">
            {row.date} • {row.time}
          </p>
        </div>
      ),
    },
    { key: 'customerName', header: 'Customer' },
    { key: 'branch', header: 'Branch' },
    {
      key: 'paymentLabel',
      header: 'Payment Label',
      render: (row) => <StatusBadge tone="primary">{row.paymentLabel}</StatusBadge>,
    },
    {
      key: 'total',
      header: 'Total',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-navy-900">{formatINR(row.total)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          tone={row.status === 'Returned' ? 'warning' : 'success'}
          dot
        >
          {row.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <ReusableButton
            size="sm"
            variant="ghost"
            icon={Eye}
            onClick={() => setPreviewInvoice(row)}
          >
            View
          </ReusableButton>
          {row.status !== 'Returned' && (
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={RotateCcw}
              onClick={() => setReturnTarget(row)}
            >
              Return
            </ReusableButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Billing (POS)"
        subtitle="Counter billing, payment label recording, invoice printing, and returns linked to original bills."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {[
              { id: 'pos', label: 'POS Counter' },
              { id: 'history', label: `Bill History & Returns (${invoices.length})` },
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
        }
      />

      {activeTab === 'pos' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Product Search & Selection */}
          <div className="lg:col-span-7 space-y-4">
            <ReusableCard padding="md">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SearchInput
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search product name, SKU, or barcode..."
                    className="flex-1 min-w-[200px]"
                  />
                  <FilterDropdown
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                    placeholder="All Categories"
                    options={PRODUCT_CATEGORIES.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                  />
                </div>

                <form onSubmit={handleBarcodeSubmit} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      placeholder="Scan or type barcode (e.g. 8901010001011) & press Enter"
                      className="h-9 w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs focus:border-teal-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <ReusableButton type="submit" size="sm" variant="secondary">
                    Add Barcode
                  </ReusableButton>
                </form>
              </div>
            </ReusableCard>

            <ReusableCard title="Available Products" padding="md">
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 hover:border-teal-400 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.variant} • Stock:{' '}
                        <span
                          className={
                            product.stock <= product.minStock
                              ? 'font-semibold text-rose-600'
                              : 'font-medium text-teal-700'
                          }
                        >
                          {product.stock}
                        </span>
                      </p>
                      <p className="mt-1 text-sm font-bold text-navy-950">
                        {formatINR(product.sellingPrice)}
                      </p>
                    </div>
                    <ReusableButton
                      size="sm"
                      variant="primary"
                      icon={Plus}
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product)}
                    >
                      Add
                    </ReusableButton>
                  </div>
                ))}
              </div>
            </ReusableCard>
          </div>

          {/* Right: Cart, Discount, Payment Labels & Bill Generation */}
          <div className="lg:col-span-5">
            <ReusableCard
              title="Current Bill"
              subtitle="Record payment labels only (no gateway)"
              actions={
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
                  <ShoppingCart className="h-3.5 w-3.5 text-teal-600" />
                  {cart.reduce((s, c) => s + c.qty, 0)} items
                </span>
              }
            >
              <div className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Customer Name"
                    className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>

                {/* Cart Items */}
                <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      Cart is empty. Add products from the left.
                    </p>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-navy-900">
                            {item.name}
                          </p>
                          <p className="text-slate-500">
                            {formatINR(item.price)} × {item.qty}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, -1)}
                            className="h-6 w-6 rounded border border-slate-300 bg-white flex items-center justify-center hover:bg-slate-100"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-semibold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, 1)}
                            className="h-6 w-6 rounded border border-slate-300 bg-white flex items-center justify-center hover:bg-slate-100"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="ml-1 text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Authorised Discount */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">Discount %:</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="h-7 w-14 rounded border border-slate-300 px-2 text-right text-xs"
                    />
                  </div>
                  <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={discountAuthorised}
                      onChange={(e) => setDiscountAuthorised(e.target.checked)}
                      className="h-3.5 w-3.5 rounded text-teal-600"
                    />
                    <span>Manager Authorised</span>
                  </label>
                </div>

                {/* Totals */}
                <div className="space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Taxable Subtotal</span>
                    <span>{formatINR(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Discount</span>
                    <span>-{formatINR(totals.discount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Included GST</span>
                    <span>{formatINR(totals.tax)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-navy-950">
                    <span>Bill Total</span>
                    <span>{formatINR(totals.finalTotal)}</span>
                  </div>
                </div>

                {/* Payment Recording Labels */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Payment Label (Record Only)
                  </p>
                  <div className="grid grid-cols-5 gap-1">
                    {['Cash', 'UPI', 'Card', 'Credit', 'Mixed'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handlePaymentLabelChange(mode)}
                        className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                          paymentLabel === mode
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {paymentLabel === 'Mixed' && (
                    <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-2.5 text-xs">
                      {['Cash', 'Credit', 'UPI', 'Card'].map((k) => (
                        <div key={k} className="flex items-center justify-between gap-2">
                          <span className="text-slate-600">{k} (₹)</span>
                          <input
                            type="number"
                            min={0}
                            value={splitAmounts[k]}
                            onChange={(e) =>
                              setSplitAmounts((prev) => ({
                                ...prev,
                                [k]: Number(e.target.value || 0),
                              }))
                            }
                            className="h-7 w-20 rounded border border-slate-300 px-2 text-right"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {posError && (
                  <p className="text-xs font-medium text-rose-600">{posError}</p>
                )}

                <ReusableButton
                  variant="accent"
                  className="w-full"
                  icon={Receipt}
                  onClick={handleGenerateBill}
                >
                  Issue Bill & Print Preview
                </ReusableButton>
              </div>
            </ReusableCard>
          </div>
        </div>
      ) : (
        <ReusableCard
          title="Sales History & Returns"
          subtitle="Search invoices, inspect line items, or process manager-approved returns"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search invoice # or customer..."
                className="w-56"
              />
              <FilterDropdown
                value={paymentFilter}
                onChange={setPaymentFilter}
                placeholder="All Payments"
                options={[
                  { value: 'Cash', label: 'Cash' },
                  { value: 'UPI', label: 'UPI' },
                  { value: 'Card', label: 'Card' },
                  { value: 'Credit', label: 'Credit' },
                  { value: 'Mixed', label: 'Mixed' },
                ]}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable columns={invoiceColumns} data={filteredInvoices} />
          </div>
        </ReusableCard>
      )}

      <InvoicePreviewModal
        invoice={previewInvoice}
        isOpen={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
      />

      <ReturnWorkflowModal
        invoice={returnTarget}
        isOpen={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        onConfirmReturn={handleConfirmReturn}
      />
    </div>
  );
}
