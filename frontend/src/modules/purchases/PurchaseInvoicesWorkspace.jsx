import { useEffect, useMemo, useState } from 'react';
import { Eye, FileDown, Printer, Search, X } from 'lucide-react';
import { ReusableCard, ReusableButton, Modal } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { formatINR } from '@/utils/formatters';
import { downloadPurchaseInvoicePdf } from './utils/purchasePdf';

const fieldClass = 'h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-600';

export default function PurchaseInvoicesWorkspace({ invoices, suppliers, products, onSave, onAddSupplier, onRecordPayment, onCreateReturn, startNew, onStartConsumed }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [paymentInvoice, setPaymentInvoice] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [recordPaymentMethod, setRecordPaymentMethod] = useState('Bank transfer');
  const [recordPaymentDate, setRecordPaymentDate] = useState(new Date().toISOString().slice(0,10));
  const [recordPaymentReference, setRecordPaymentReference] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [supplierSearch, setSupplierSearch] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0,10));
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0,10));
  const [dueDate, setDueDate] = useState('');
  const [reference, setReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank transfer');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0,10));
  const [paymentReference, setPaymentReference] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [extraDiscount, setExtraDiscount] = useState('0');
  const [charges, setCharges] = useState('0');
  const [taxMode, setTaxMode] = useState('intra');
  const [productId, setProductId] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [barcode, setBarcode] = useState('');
  const [lines, setLines] = useState([]);
  const [formError, setFormError] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', unit: 'unit', price: '', taxRate: '0' });
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [extraProducts, setExtraProducts] = useState([]);
  useEffect(()=>{if(startNew){setShowForm(true);onStartConsumed?.();}},[startNew,onStartConsumed]);
  const allProducts = [...products, ...extraProducts];
  const productMatches = allProducts.filter((product)=>`${product.name} ${product.sku} ${product.barcode||''}`.toLowerCase().includes(productSearch.toLowerCase()));
  const supplierMatches = suppliers.filter((supplier)=>`${supplier.name} ${supplier.companyName||''} ${supplier.phone||''}`.toLowerCase().includes(supplierSearch.toLowerCase()));
  const totals = useMemo(() => {
    const gross = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
    const lineDiscount = lines.reduce((sum, line) => sum + line.discount, 0);
    const additionalDiscount = Math.min(Math.max(0, gross-lineDiscount), Math.max(0, Number(extraDiscount) || 0));
    const taxable = Math.max(0, gross - lineDiscount - additionalDiscount);
    const tax = lines.reduce((sum, line) => {
      const base = Math.max(0, line.qty * line.price - line.discount);
      const share = gross - lineDiscount > 0 ? base / (gross - lineDiscount) : 0;
      const net = Math.max(0, base - additionalDiscount * share);
      return sum + Math.round(net * line.taxRate / 100);
    }, 0);
    const preRound = taxable + tax + Math.max(0, Number(charges) || 0);
    const grand = Math.round(preRound);
    return { gross, lineDiscount, additionalDiscount, taxable, tax, cgst: taxMode==='intra'?Math.round(tax/2):0, sgst: taxMode==='intra'?tax-Math.round(tax/2):0, igst: taxMode==='inter'?tax:0, charges: Math.max(0,Number(charges)||0), roundOff: grand-preRound, grand };
  }, [lines, extraDiscount, charges, taxMode]);
  const paidAmount = Math.min(totals.grand, Math.max(0, Number(amountPaid) || 0));
  const balance = Math.max(0, totals.grand - paidAmount);
  const status = balance === 0 && totals.grand > 0 ? 'Paid' : paidAmount > 0 ? 'Partially paid' : 'Unpaid';
  const filtered = invoices.filter((invoice) => {
    const match = `${invoice.id} ${invoice.supplierName}`.toLowerCase().includes(search.toLowerCase());
    const paymentStatus = invoice.status === 'Settled' ? 'Paid' : invoice.paid > 0 ? 'Partially paid' : 'Unpaid';
    return match && (!supplierFilter || invoice.supplierName===supplierFilter) && (!dateFrom || invoice.date>=dateFrom) && (!dateTo || invoice.date<=dateTo) && (statusFilter === 'All statuses' || statusFilter === paymentStatus);
  });
  const summary = invoices.reduce((acc, invoice) => ({ total: acc.total + invoice.amount, paid: acc.paid + invoice.paid, count: acc.count + 1 }), {total:0,paid:0,count:0});

  const resetForm = () => { setShowForm(false); setLines([]); setInvoiceNo(''); setSupplierId(''); setReference(''); setDueDate(''); setExtraDiscount('0'); setCharges('0'); setAmountPaid(''); setFormError(''); setProductSearch(''); setSupplierSearch(''); setPaymentReference(''); };
  const addLine = (selectedId) => {
    const product = allProducts.find((item) => item.id === selectedId);
    if (!product) return;
    setLines((prev) => {
      const found = prev.find((item) => item.productId === product.id);
      if (found) return prev.map((item) => item.productId === product.id ? {...item, qty: item.qty + 1} : item);
      return [...prev, { productId: product.id, name: product.name, sku: product.sku, unit: product.unit || 'unit', qty: 1, price: Number(product.purchaseCost || product.cost || product.sellingPrice || 0), discount: 0, taxRate: Number(product.taxRate || 0) }];
    });
    setFormError('');
    setProductId(''); setBarcode('');
  };
  const scanProduct = (event) => { event?.preventDefault?.(); const code=barcode.trim().toLowerCase(); const found=allProducts.find((p)=>p.barcode?.toLowerCase()===code || p.sku?.toLowerCase()===code); if(found) addLine(found.id); else setFormError(`No product found for “${barcode}”. Add it as a new product if needed.`); };
  const buildInvoiceObject = (supplier) => ({
    id: `PINV-${String(invoices.length + 1).padStart(3, '0')}`,
    supplierInvoiceNumber: invoiceNo.trim(),
    supplierName: supplier.name,
    supplierId: supplier.id,
    poId: 'Direct purchase',
    date: invoiceDate,
    purchaseDate,
    dueDate: dueDate || invoiceDate,
    amount: totals.grand,
    paid: paidAmount,
    status: status === 'Paid' ? 'Settled' : status,
    paymentMethod,
    paymentDate,
    paymentReference,
    purchaseReference: reference,
    taxMode,
    items: lines.map((line) => ({ ...line, total: line.qty * line.price - line.discount })),
    subtotal: totals.gross,
    discount: totals.lineDiscount + totals.additionalDiscount,
    tax: totals.tax,
    charges: totals.charges,
  });
  const savePurchase = (event, alsoPdf = false) => {
    event?.preventDefault?.();
    const supplier = suppliers.find((item) => item.id === supplierId);
    if (!supplier || !lines.length) { setFormError('Select a supplier and add at least one product.'); return; }
    const invoice = buildInvoiceObject(supplier);
    onSave(invoice);
    if (alsoPdf) {
      downloadPurchaseInvoicePdf(invoice, supplier);
    }
    resetForm();
  };
  const addUnregistered = (event) => { event?.preventDefault?.(); if (!newProduct.name.trim()) { setFormError('Enter a product name before adding the demo item.'); return; } const item={...newProduct,id:`LOCAL-${Date.now()}`,cost:Number(newProduct.price)||0}; setExtraProducts((prev)=>[...prev,item]); addLine(item.id); setNewProduct({name:'',sku:'',unit:'unit',price:'',taxRate:'0'}); setShowNewProduct(false); };

  const compactFieldClass =
    'h-9 min-w-0 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs sm:text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';
  const compactSelectClass =
    'h-9 min-w-0 w-full rounded-lg border border-slate-300 bg-white pl-2.5 pr-6 text-xs text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';
  const compactLabelClass = 'mb-1 block text-[11px] font-semibold text-slate-600';

  if (showForm) return (
    <form onSubmit={savePurchase} className="space-y-3 pb-20 lg:pb-2">
      {/* Compact Header with inline Save / Cancel */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={resetForm}
            className="text-xs font-semibold text-blue-700 hover:underline"
          >
            ← Purchase invoices
          </button>
          <div className="flex items-baseline gap-2">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              New purchase
            </h2>
            <p className="hidden text-xs text-slate-500 md:inline">
              Enter supplier bill, add items, and record payment in one view.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 xl:inline-block">
            Frontend demo · changes stay in this session
          </span>
          <ReusableButton type="button" size="sm" variant="secondary" onClick={resetForm}>
            Cancel
          </ReusableButton>
          <ReusableButton
            type="button"
            size="sm"
            variant="secondary"
            icon={FileDown}
            onClick={() => savePurchase(null, true)}
          >
            Save &amp; PDF
          </ReusableButton>
          <ReusableButton type="submit" size="sm" variant="primary">
            Save purchase · {formatINR(totals.grand)}
          </ReusableButton>
        </div>
      </div>

      {/* Top Strip: Supplier & Invoice Details (Balanced 2-Row Grid, Zero Clipping) */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
            Supplier &amp; invoice details
          </h3>
          {supplierId && (
            <p className="truncate text-[11px] text-slate-500">
              {suppliers.find((s) => s.id === supplierId)?.phone || 'No phone'} ·{' '}
              {suppliers.find((s) => s.id === supplierId)?.address || 'No address'} · GSTIN{' '}
              {suppliers.find((s) => s.id === supplierId)?.gstin || '—'}
            </p>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          {/* Row 1: Supplier (6) + Invoice No (3) + Ref/Branch (3) */}
          <div className="sm:col-span-2 lg:col-span-6">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-600">
                Supplier *
              </label>
              <button
                type="button"
                className="text-[11px] font-semibold text-blue-700 hover:underline"
                onClick={() => onAddSupplier()}
              >
                + Add supplier
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="Search suppliers"
                value={supplierSearch}
                onChange={(e) => setSupplierSearch(e.target.value)}
                placeholder="Search name / phone"
                className={compactFieldClass}
              />
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className={compactSelectClass}
              >
                <option value="">Choose supplier</option>
                {supplierMatches.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className={compactLabelClass}>Supplier invoice no.</label>
            <input
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              placeholder="e.g. INV-2048"
              className={compactFieldClass}
            />
          </div>

          <div className="lg:col-span-3">
            <label className={compactLabelClass}>Reference / branch</label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional reference"
              className={compactFieldClass}
            />
          </div>

          {/* Row 2: Three full-width date fields (4 + 4 + 4) */}
          <div className="lg:col-span-4">
            <label className={compactLabelClass}>Invoice date *</label>
            <input
              required
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className={compactFieldClass}
            />
          </div>

          <div className="lg:col-span-4">
            <label className={compactLabelClass}>Purchase date</label>
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className={compactFieldClass}
            />
          </div>

          <div className="lg:col-span-4">
            <label className={compactLabelClass}>Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={compactFieldClass}
            />
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Left = Products, Right = Summary + Payment */}
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_430px] xl:items-stretch">
        {/* Left: Products on this invoice */}
        <ReusableCard
          title="Products on this invoice"
          subtitle="Search by product, SKU or scan barcode"
          padding="sm"
          className="flex h-full flex-col"
          bodyClassName="flex flex-1 flex-col"
          actions={
            <button
              type="button"
              onClick={() => setShowNewProduct(true)}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              + New product
            </button>
          }
        >
          <div className="mb-2.5 grid gap-2 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <input
                aria-label="Search products"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search product name or SKU"
                className={compactFieldClass}
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={productId}
                onChange={(e) => {
                  if (e.target.value) addLine(e.target.value);
                }}
                className={compactSelectClass}
              >
                <option value="">Select product to add</option>
                {productMatches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.sku}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-1.5 sm:col-span-4">
              <input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    scanProduct();
                  }
                }}
                placeholder="Scan barcode"
                className={compactFieldClass}
              />
              <button
                type="button"
                onClick={() => scanProduct()}
                className="h-9 shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Add
              </button>
            </div>
          </div>

          {lines.length ? (
            <div className="flex-1 max-h-[380px] overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 text-left text-[11px] text-slate-500">
                  <tr>
                    {[
                      'Product / SKU',
                      'Qty',
                      'Unit',
                      'Price',
                      'Disc.',
                      'GST',
                      'Total',
                      '',
                    ].map((heading) => (
                      <th key={heading} className="px-2.5 py-2 font-semibold whitespace-nowrap">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lines.map((line) => (
                    <tr key={line.productId} className="hover:bg-slate-50/60">
                      <td className="px-2.5 py-2">
                        <p className="font-semibold text-slate-800">{line.name}</p>
                        <p className="text-[11px] text-slate-500">{line.sku}</p>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          aria-label={`${line.name} quantity`}
                          min="1"
                          type="number"
                          value={line.qty}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.productId === line.productId
                                  ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) }
                                  : x
                              )
                            )
                          }
                          className="h-8 w-14 rounded border border-slate-300 px-1.5 text-xs"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-slate-600">{line.unit}</td>
                      <td className="px-2 py-1.5">
                        <input
                          aria-label={`${line.name} purchase price`}
                          min="0"
                          type="number"
                          value={line.price}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.productId === line.productId
                                  ? { ...x, price: Math.max(0, Number(e.target.value) || 0) }
                                  : x
                              )
                            )
                          }
                          className="h-8 w-18 rounded border border-slate-300 px-1.5 text-xs"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          aria-label={`${line.name} discount`}
                          min="0"
                          type="number"
                          value={line.discount}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((x) =>
                                x.productId === line.productId
                                  ? {
                                      ...x,
                                      discount: Math.min(
                                        x.qty * x.price,
                                        Math.max(0, Number(e.target.value) || 0)
                                      ),
                                    }
                                  : x
                              )
                            )
                          }
                          className="h-8 w-14 rounded border border-slate-300 px-1.5 text-xs"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-slate-600">{line.taxRate}%</td>
                      <td className="px-2 py-1.5 font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                        {formatINR(Math.max(0, line.qty * line.price - line.discount))}
                      </td>
                      <td className="px-1.5 py-1.5">
                        <button
                          type="button"
                          aria-label={`Remove ${line.name}`}
                          onClick={() =>
                            setLines((prev) =>
                              prev.filter((x) => x.productId !== line.productId)
                            )
                          }
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-xs sm:text-sm text-slate-500">
              No items yet. Search above or scan a barcode to get started.
            </div>
          )}

          {showNewProduct && (
            <div className="mt-2.5 rounded-lg border border-blue-100 bg-blue-50/50 p-2.5">
              <div className="mb-2 flex justify-between">
                <p className="text-xs font-semibold text-navy-900">
                  Add a product for this demo
                </p>
                <button
                  type="button"
                  onClick={() => setShowNewProduct(false)}
                  aria-label="Close new product"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
                <input
                  required
                  placeholder="Product name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className={compactFieldClass}
                />
                <input
                  placeholder="SKU"
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                  className={compactFieldClass}
                />
                <input
                  placeholder="Unit"
                  value={newProduct.unit}
                  onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                  className={compactFieldClass}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Purchase price"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className={compactFieldClass}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="GST %"
                  value={newProduct.taxRate}
                  onChange={(e) => setNewProduct({ ...newProduct, taxRate: e.target.value })}
                  className={compactFieldClass}
                />
                <button
                  type="button"
                  onClick={addUnregistered}
                  className="h-9 rounded-lg bg-blue-700 px-3 text-xs font-bold text-white"
                >
                  Add item
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Demo-only item; it is not added to your inventory catalogue.
              </p>
            </div>
          )}
        </ReusableCard>

        {/* Right: Compact Purchase Summary + Payment */}
        <div className="min-w-0 space-y-3">
          {/* Purchase Summary */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Purchase summary
              </h3>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 mr-1.5">Grand total</span>
                <span className="text-lg font-bold text-blue-800 tabular-nums">
                  {formatINR(totals.grand)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              {[
                ['Subtotal', totals.gross],
                ['Item discount', -totals.lineDiscount],
                ['Additional discount', -totals.additionalDiscount],
                ['Taxable amount', totals.taxable],
                ...(taxMode === 'inter'
                  ? [['IGST', totals.igst]]
                  : [
                      ['CGST', totals.cgst],
                      ['SGST', totals.sgst],
                    ]),
                ['Additional charges', totals.charges],
                ['Round off', totals.roundOff],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2 text-slate-600 min-w-0">
                  <span className="truncate">{label}</span>
                  <span className="font-medium text-slate-800 tabular-nums shrink-0">
                    {value < 0 ? '−' : ''}
                    {formatINR(Math.abs(value))}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-2">
              <div className="min-w-0">
                <label className={compactLabelClass}>Tax treatment</label>
                <select
                  aria-label="Tax treatment"
                  value={taxMode}
                  onChange={(e) => setTaxMode(e.target.value)}
                  className={compactSelectClass}
                >
                  <option value="intra">CGST + SGST</option>
                  <option value="inter">IGST</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className={compactLabelClass}>Addl. discount</label>
                <input
                  type="number"
                  min="0"
                  value={extraDiscount}
                  onChange={(e) => setExtraDiscount(e.target.value)}
                  className={compactFieldClass}
                />
              </div>
              <div className="min-w-0">
                <label className={compactLabelClass}>Addl. charges</label>
                <input
                  type="number"
                  min="0"
                  value={charges}
                  onChange={(e) => setCharges(e.target.value)}
                  className={compactFieldClass}
                />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card space-y-2.5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Payment
                </h3>
                <p className="text-[11px] text-slate-500">
                  Outstanding: <strong className="text-slate-800">{formatINR(balance)}</strong>
                </p>
              </div>
              <StatusBadge
                tone={status === 'Paid' ? 'success' : status === 'Unpaid' ? 'warning' : 'info'}
              >
                {status}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-7 min-w-0">
                <label className={compactLabelClass}>Payment status</label>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5">
                  {[
                    ['Paid', totals.grand],
                    ['Partial', Math.round(totals.grand / 2)],
                    ['Unpaid', 0],
                  ].map(([label, value]) => (
                    <button
                      type="button"
                      key={label}
                      onClick={() => setAmountPaid(String(value))}
                      className={`rounded-md py-1.5 text-[11px] font-semibold ${
                        (label === 'Paid' && paidAmount === totals.grand) ||
                        (label === 'Unpaid' && paidAmount === 0) ||
                        (label === 'Partial' && paidAmount > 0 && paidAmount < totals.grand)
                          ? 'bg-white text-blue-800 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-span-5 min-w-0">
                <label className={compactLabelClass}>Amount paid</label>
                <input
                  type="number"
                  min="0"
                  max={totals.grand}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder="0"
                  className={compactFieldClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <label className={compactLabelClass}>Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={compactSelectClass}
                >
                  {['Cash', 'UPI', 'Card', 'Bank transfer', 'Credit'].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label className={compactLabelClass}>Payment date</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className={compactFieldClass}
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className={compactLabelClass}>Payment reference (optional)</label>
              <input
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Transaction / cheque reference"
                className={compactFieldClass}
              />
            </div>
          </div>
        </div>
      </div>

      {formError && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {formError}
        </p>
      )}

      {/* Mobile sticky footer */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between border-t bg-white p-3 shadow-lg xl:hidden">
        <div className="text-xs font-semibold text-navy-900">
          Total: {formatINR(totals.grand)}
        </div>
        <div className="flex gap-2">
          <ReusableButton type="button" size="sm" variant="secondary" onClick={resetForm}>
            Cancel
          </ReusableButton>
          <ReusableButton type="submit" size="sm" variant="primary">
            Save purchase
          </ReusableButton>
        </div>
      </div>
    </form>
  );

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Purchase invoices</h2><p className="text-sm text-slate-500">Record a supplier bill directly—no purchase order required.</p></div></div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[['Total purchases',summary.total],['Paid amount',summary.paid],['Outstanding',Math.max(0,summary.total-summary.paid)],['Invoices',summary.count]].map(([label,value])=><div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-1 text-xl font-bold text-slate-900">{label==='Invoices'?value:formatINR(value)}</p></div>)}</div>
    <ReusableCard title="Recent supplier invoices" subtitle="Search and filter payments" padding="none" actions={<div className="flex flex-wrap gap-2"><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search invoice or supplier" className="h-9 w-52 rounded-lg border pl-9 pr-2 text-sm"/></div><select aria-label="Filter by supplier" value={supplierFilter} onChange={(e)=>setSupplierFilter(e.target.value)} className="h-9 rounded-lg border bg-white px-2 text-sm"><option value="">All suppliers</option>{suppliers.map((supplier)=><option key={supplier.id}>{supplier.name}</option>)}</select><input aria-label="Date from" type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="h-9 rounded-lg border px-2 text-xs"/><input aria-label="Date to" type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="h-9 rounded-lg border px-2 text-xs"/><select aria-label="Filter by payment status" value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)} className="h-9 rounded-lg border bg-white px-2 text-sm">{['All statuses','Paid','Partially paid','Unpaid'].map((s)=><option key={s}>{s}</option>)}</select></div>}>
      <div className="overflow-x-auto"><table className="min-w-[930px] w-full text-sm"><thead className="bg-slate-50 text-left text-xs text-slate-500"><tr>{['Invoice','Supplier','Purchase date','Due date','Total','Paid','Balance','Status','Actions'].map((h)=><th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((inv)=><tr key={inv.id} className="hover:bg-slate-50/70"><td className="px-4 py-3 font-semibold text-slate-900">{inv.id}</td><td className="px-4 py-3">{inv.supplierName}</td><td className="px-4 py-3 text-slate-600">{inv.purchaseDate||inv.date}</td><td className="px-4 py-3 text-slate-600">{inv.dueDate||'—'}</td><td className="px-4 py-3 font-semibold">{formatINR(inv.amount)}</td><td className="px-4 py-3">{formatINR(inv.paid)}</td><td className="px-4 py-3">{formatINR(Math.max(0,inv.amount-inv.paid))}</td><td className="px-4 py-3"><StatusBadge tone={inv.paid>=inv.amount?'success':inv.paid?'info':'warning'} dot>{inv.paid>=inv.amount?'Paid':inv.paid?'Partially paid':'Unpaid'}</StatusBadge></td><td className="px-4 py-3"><div className="flex items-center gap-1"><button aria-label={`View invoice ${inv.id}`} onClick={()=>setViewInvoice(inv)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Eye size={16}/></button><button aria-label={`Save PDF ${inv.id}`} title="Save as PDF" onClick={()=>downloadPurchaseInvoicePdf(inv, suppliers.find((s)=>s.id===inv.supplierId || s.name===inv.supplierName))} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><FileDown size={16}/></button>{inv.paid<inv.amount&&<button onClick={()=>{setPaymentInvoice(inv);setPaymentAmount(String(inv.amount-inv.paid));setPaymentError('');}} className="whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Record payment</button>}<button onClick={()=>onCreateReturn(inv.id)} className="whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Return</button></div></td></tr>)}</tbody></table>{!filtered.length&&<p className="p-8 text-center text-sm text-slate-500">No matching invoices.</p>}</div>
    </ReusableCard>
    <Modal isOpen={Boolean(viewInvoice)} onClose={()=>setViewInvoice(null)} title={viewInvoice?`Purchase ${viewInvoice.id}`:'Purchase invoice'} subtitle={viewInvoice?`${viewInvoice.supplierName} · ${viewInvoice.date}`:''} footer={<div className="flex justify-between gap-2"><ReusableButton variant="secondary" onClick={()=>downloadPurchaseInvoicePdf(viewInvoice, suppliers.find((s)=>s.id===viewInvoice.supplierId || s.name===viewInvoice.supplierName))} icon={Printer}>Save PDF / Print</ReusableButton><ReusableButton onClick={()=>setViewInvoice(null)}>Close</ReusableButton></div>}>{viewInvoice&&<div className="space-y-3"><p className="text-xs text-slate-500">Supplier invoice reference: {viewInvoice.supplierInvoiceNumber||'Not entered'} · Payment: {viewInvoice.status}</p>{viewInvoice.items?.length?<div className="divide-y rounded-lg border">{viewInvoice.items.map((line,i)=><div key={line.productId||i} className="flex justify-between p-3 text-sm"><span>{line.name} · {line.qty} × {formatINR(line.price)}</span><strong>{formatINR(line.total||line.qty*line.price)}</strong></div>)}</div>:<p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Line details are not available for this imported demo invoice.</p>}<div className="flex justify-between border-t pt-3 font-bold"><span>Total</span><span>{formatINR(viewInvoice.amount)}</span></div><p className="text-xs text-slate-500">This interface uses local demo state only; no inventory or finance record was changed.</p></div>}</Modal>
    <Modal isOpen={Boolean(paymentInvoice)} onClose={()=>setPaymentInvoice(null)} title={paymentInvoice?`Record payment · ${paymentInvoice.id}`:'Record payment'} subtitle={paymentInvoice?`${paymentInvoice.supplierName} · balance ${formatINR(paymentInvoice.amount-paymentInvoice.paid)}`:''} footer={<div className="flex justify-end gap-2"><ReusableButton variant="secondary" onClick={()=>setPaymentInvoice(null)}>Cancel</ReusableButton><ReusableButton form="record-purchase-payment" type="submit">Save payment</ReusableButton></div>}><form id="record-purchase-payment" onSubmit={(event)=>{event.preventDefault();const amount=Number(paymentAmount);const balance=paymentInvoice?paymentInvoice.amount-paymentInvoice.paid:0;if(!paymentInvoice||amount<=0||amount>balance){setPaymentError(`Enter an amount between ${formatINR(1)} and ${formatINR(balance)}.`);return;}onRecordPayment(paymentInvoice.id,amount,{method:recordPaymentMethod,date:recordPaymentDate,reference:recordPaymentReference});setPaymentInvoice(null);setRecordPaymentReference('');}} className="space-y-3"><div><label className={labelClass}>Amount paid · max {formatINR(paymentInvoice?paymentInvoice.amount-paymentInvoice.paid:0)}</label><input required type="number" min="1" max={paymentInvoice?paymentInvoice.amount-paymentInvoice.paid:0} value={paymentAmount} onChange={(e)=>{setPaymentAmount(e.target.value);setPaymentError('');}} className={fieldClass}/></div>{paymentError&&<p role="alert" className="text-xs text-rose-700">{paymentError}</p>}<div className="grid grid-cols-2 gap-3"><div><label className={labelClass}>Payment method</label><select value={recordPaymentMethod} onChange={(e)=>setRecordPaymentMethod(e.target.value)} className={fieldClass}>{['Cash','UPI','Card','Bank transfer','Credit'].map((method)=><option key={method}>{method}</option>)}</select></div><div><label className={labelClass}>Payment date</label><input type="date" value={recordPaymentDate} onChange={(e)=>setRecordPaymentDate(e.target.value)} className={fieldClass}/></div></div><div><label className={labelClass}>Reference (optional)</label><input value={recordPaymentReference} onChange={(e)=>setRecordPaymentReference(e.target.value)} placeholder="Transaction / cheque reference" className={fieldClass}/></div><p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Demo only: payment details remain in frontend state and do not update actual finance records.</p></form></Modal>
  </div>;
}
