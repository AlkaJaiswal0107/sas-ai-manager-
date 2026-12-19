import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Barcode,
  Eye,
  Maximize2,
  Minimize2,
  Minus,
  Package,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  ShoppingCart,
  Store,
  Trash2,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/mock-data/products';
import { INITIAL_INVOICES } from '@/mock-data/invoices';
import { INITIAL_CUSTOMERS } from '@/mock-data/customers';
import { useSmartInventory } from '@/app/SmartInventoryContext';
import { StatusBadge } from '@/components/common';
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
import { useWorkspace } from '@/app/AppProviders';

export default function SalesPage() {
  const navigate = useNavigate();
  const {
    selectedBusiness,
    branches,
    selectedBranchId,
    activeRole,
    rolePresets,
  } = useWorkspace();
  const posRef = useRef(null);
  const searchRef = useRef(null);
  const [activeTab, setActiveTab] = useState('pos');
  const [mobileView, setMobileView] = useState('products');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('walk-in');
  const {
    products,
    recordPosSale,
    recordPosReturn,
    recordManualMovement,
  } = useSmartInventory();
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [rackVerificationBanner, setRackVerificationBanner] = useState(null);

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

  const selectedBranchName = branches.find((branch) => branch.id === selectedBranchId && branch.id !== 'all')?.name
    || branches.find((branch) => branch.id !== 'all')?.name
    || 'Main Branch';
  const cashierLabel = rolePresets.find((role) => role.value === activeRole)?.label || 'Cashier';
  const nextInvoiceNumber = `INV-${String(invoices.length + 1).padStart(3, '0')}`;

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const enterFullscreen = async () => {
    setIsFullscreen(true);
    if (document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Fixed-position counter layout remains available if browser fullscreen is denied.
      }
    }
  };

  const exitFullscreen = async () => {
    setIsFullscreen(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // Keep the POS fixed fallback usable if exiting browser fullscreen fails.
      }
    }
  };

  const toggleFullscreen = () => (isFullscreen ? exitFullscreen() : enterFullscreen());

  const selectCustomer = (customerId) => {
    setSelectedCustomerId(customerId);
    if (customerId === 'walk-in') {
      setCustomerName('Walk-in Customer');
      setCustomerPhone('');
      return;
    }
    const customer = INITIAL_CUSTOMERS.find((entry) => entry.id === customerId);
    if (customer) {
      setCustomerName(customer.name);
      setCustomerPhone(customer.phone);
    }
  };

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

    const nextInvId = nextInvoiceNumber;
    const newInvoice = {
      id: nextInvId,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      branch: selectedBranchName,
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

    // Deduct stock ONCE via SmartInventoryContext & verify against Smart Rack
    const saleResult = recordPosSale({
      transactionId: nextInvId,
      items: newInvoice.items,
      paymentLabel,
      branchName: selectedBranchName,
      user: cashierLabel,
    });

    if (!saleResult.duplicate) {
      setInvoices((prev) => [newInvoice, ...prev]);
      setPreviewInvoice(newInvoice);
      setRackVerificationBanner({
        invoiceId: nextInvId,
        verifications: saleResult.verifications,
      });
    }

    setCart([]);
    setDiscountPercent(0);
    setPosError('');
    setMobileView('products');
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
    const returnItems = Object.entries(returnQtys)
      .filter(([, qty]) => Number(qty) > 0)
      .map(([productId, qty]) => ({ productId, qty: Number(qty) }));
    recordPosReturn({
      transactionId: `RET-${invoiceId}`,
      items: returnItems,
      branchName: selectedBranchName,
      user: cashierLabel,
      reason: reason || 'Customer Return',
    });
    setReturnTarget(null);
  };

  const handleCancelInvoice = (invoice) => {
    if (invoice.status === 'Cancelled' || invoice.status === 'Returned') return;
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoice.id ? { ...inv, status: 'Cancelled' } : inv
      )
    );
    (invoice.items || []).forEach((item) => {
      recordManualMovement({
        productId: item.productId,
        type: 'Manual Adjustment',
        delta: Number(item.qty || 0),
        branch: selectedBranchName,
        source: 'POS Bill Cancelled',
        reference: `CAN-${invoice.id}`,
        user: cashierLabel,
        reason: `Cancelled bill ${invoice.id} — stock restored`,
      });
    });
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
          {row.status === 'Completed' && (
            <>
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={RotateCcw}
                onClick={() => setReturnTarget(row)}
              >
                Return
              </ReusableButton>
              <ReusableButton
                size="sm"
                variant="ghost"
                onClick={() => handleCancelInvoice(row)}
              >
                Cancel
              </ReusableButton>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div ref={posRef} className={isFullscreen ? 'fixed inset-0 z-[100] flex flex-col overflow-hidden bg-slate-100 p-3 sm:p-5' : 'space-y-5'}>
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-700"><Store size={20}/></span><div><h1 className="font-bold text-slate-900">{selectedBusiness?.name || 'AI Shop Manager'} <span className="font-medium text-slate-500">· {selectedBranchName}</span></h1><p className="text-xs text-slate-500">{new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · {cashierLabel}</p></div></div>
        <div className="flex items-center gap-2"><div className="hidden rounded-lg border bg-slate-50 p-1 sm:flex">{[{id:'pos',label:'Counter'},{id:'history',label:`Bills & returns (${invoices.length})`}].map((tab)=><button key={tab.id} onClick={()=>setActiveTab(tab.id)} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${activeTab===tab.id?'bg-white text-blue-700 shadow-sm':'text-slate-600'}`}>{tab.label}</button>)}</div><button onClick={toggleFullscreen} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">{isFullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>}<span className="hidden sm:inline">{isFullscreen?'Exit fullscreen':'Full screen'}</span></button><button onClick={()=>{if(isFullscreen)exitFullscreen();navigate('/dashboard');}} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">{isFullscreen?'Exit POS':'Dashboard'}</button></div>
      </header>
      <nav className="flex gap-2 sm:hidden"><button onClick={()=>setActiveTab('pos')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${activeTab==='pos'?'bg-blue-700 text-white':'border bg-white text-slate-600'}`}>Counter</button><button onClick={()=>setActiveTab('history')} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${activeTab==='history'?'bg-blue-700 text-white':'border bg-white text-slate-600'}`}>Bills & returns</button></nav>

      {rackVerificationBanner && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-navy-900">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">
              Smart Rack Verification for {rackVerificationBanner.invoiceId} (Single POS deduction recorded)
            </span>
            <button
              type="button"
              onClick={() => setRackVerificationBanner(null)}
              className="text-indigo-700 underline"
            >
              Dismiss
            </button>
          </div>
          {rackVerificationBanner.verifications?.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {rackVerificationBanner.verifications.map((v, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                >
                  <span className="font-medium">{v.productName}:</span>
                  <span>
                    Exp {v.expected} {v.unit} | Rack {v.physical} {v.unit}
                  </span>
                  <StatusBadge
                    tone={
                      v.status === 'Stock Verified'
                        ? 'success'
                        : v.status === 'Device Offline'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {v.status === 'Stock Variance'
                      ? `${Math.abs(v.variance)} ${v.unit} Variance`
                      : v.status}
                  </StatusBadge>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-slate-600">
              No Smart Rack linked to items in this bill; expected stock updated.
            </p>
          )}
        </div>
      )}

      {activeTab === 'pos' ? (
        <div className={`grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(340px,410px)] ${isFullscreen ? 'min-h-0 flex-1 overflow-hidden' : ''}`}>
          {/* Left: Product Search & Selection */}
          <div className={`space-y-4 ${mobileView === 'cart' ? 'hidden lg:block' : ''} ${isFullscreen ? 'min-h-0 overflow-y-auto' : ''}`}>
            <ReusableCard padding="md">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[200px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input ref={searchRef}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products, SKU or barcode · Ctrl+K"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  /></div>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Product categories">
                  {['', ...PRODUCT_CATEGORIES].map((category) => <button key={category || 'all'} type="button" onClick={() => setCategoryFilter(category)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${categoryFilter===category?'border-blue-700 bg-blue-700 text-white':'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'}`}>{category || 'All products'}</button>)}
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

            <ReusableCard title="Products" subtitle={`${filteredProducts.length} items · tap a product to add`} padding="md">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex min-h-28 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-300 hover:shadow-sm"
                  >
                    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100 text-slate-400">{(product.imageUrl||product.image)?<img src={product.imageUrl||product.image} alt="" className="h-full w-full object-cover"/>:<Package size={25}/>}</div><div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">
                        {product.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{product.sku} · {product.variant}</p>
                      <p className="text-xs text-slate-500">
                        Stock:{' '}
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
                    <button aria-label={`Add ${product.name} to bill`} disabled={product.stock<=0} onClick={() => addToCart(product)} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"><Plus size={18}/></button>
                  </div>
                ))}
                {!filteredProducts.length&&<p className="col-span-full py-8 text-center text-sm text-slate-500">No matching products. Try another name or category.</p>}
              </div>
            </ReusableCard>
          </div>

          {/* Right: Cart, Discount, Payment Labels & Bill Generation */}
          <div className={`${mobileView === 'products' ? 'hidden lg:block' : ''} ${isFullscreen ? 'min-h-0 overflow-y-auto' : ''}`}>
            <ReusableCard
              title={`Current bill · ${nextInvoiceNumber}`}
              subtitle="Review items and collect payment"
              actions={
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
                  <ShoppingCart className="h-3.5 w-3.5 text-teal-600" />
                  {cart.reduce((s, c) => s + c.qty, 0)} items
                </span>
              }
            >
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-600">Customer</label>
                <select value={selectedCustomerId} onChange={(e)=>selectCustomer(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"><option value="walk-in">Walk-in customer</option>{INITIAL_CUSTOMERS.map((customer)=><option key={customer.id} value={customer.id}>{customer.name}{customer.phone?` · ${customer.phone}`:''}</option>)}<option value="manual">Enter customer details</option></select>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {setCustomerName(e.target.value);setSelectedCustomerId('manual');}}
                    placeholder="Customer Name"
                    className="h-8 rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => {setCustomerPhone(e.target.value);setSelectedCustomerId('manual');}}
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
                  <div className="flex items-end justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                    <span>Amount to collect</span>
                    <span className="text-2xl text-blue-800">{formatINR(totals.finalTotal)}</span>
                  </div>
                </div>

                {/* Payment Recording Labels */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Payment method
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

                <button type="button" onClick={handleGenerateBill} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"><Receipt size={18}/>Complete sale · {formatINR(totals.finalTotal)}</button>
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

      {activeTab === 'pos' && !isFullscreen && <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-slate-200 bg-white p-3 shadow-[0_-4px_14px_rgba(15,23,42,0.08)] lg:hidden"><div><p className="text-[11px] text-slate-500">{cart.reduce((sum,item)=>sum+item.qty,0)} items · Amount to collect</p><p className="text-lg font-bold text-slate-900">{formatINR(totals.finalTotal)}</p></div><button onClick={()=>setMobileView(mobileView==='products'?'cart':'products')} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white">{mobileView==='products'?'View bill':'Back to products'}</button></div>}

      <InvoicePreviewModal
        invoice={previewInvoice}
        isOpen={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        shopName={selectedBusiness?.name}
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
