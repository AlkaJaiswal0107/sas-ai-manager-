import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Eye,
  PackageCheck,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { INITIAL_SUPPLIERS } from '@/mock-data/suppliers';
import {
  INITIAL_PURCHASE_ORDERS,
  INITIAL_PURCHASE_RETURNS,
  INITIAL_SUPPLIER_INVOICES,
} from '@/mock-data/purchases';
import { INITIAL_PRODUCTS } from '@/mock-data/products';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export default function PurchasesPage() {
  const [activeTab, setActiveTab] = useState('pos');
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [orders, setOrders] = useState(INITIAL_PURCHASE_ORDERS);
  const [supplierInvoices, setSupplierInvoices] = useState(INITIAL_SUPPLIER_INVOICES);
  const [returns, setReturns] = useState(INITIAL_PURCHASE_RETURNS);
  const [stockPreview, setStockPreview] = useState(INITIAL_PRODUCTS);

  const [search, setSearch] = useState('');
  const [reminderNotice, setReminderNotice] = useState('');

  // Create PO Modal
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [poForm, setPoForm] = useState({
    supplierId: INITIAL_SUPPLIERS[0].id,
    productId: INITIAL_PRODUCTS[0].id,
    qty: 10,
    rate: 42,
    taxRate: 5,
    saveAs: 'Approved',
  });

  // Goods Receipt Modal
  const [receiptTarget, setReceiptTarget] = useState(null);
  const [receiptInputs, setReceiptInputs] = useState({});

  // Supplier Modal & Detail
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [supForm, setSupForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    openingBalance: 0,
  });
  const [viewSupplier, setViewSupplier] = useState(null);
  const [settlementAmount, setSettlementAmount] = useState('');

  const handleCreatePo = (e) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === poForm.supplierId);
    const prod = stockPreview.find((p) => p.id === poForm.productId);
    if (!sup || !prod) return;

    const qty = Math.max(1, Number(poForm.qty));
    const rate = Math.max(0, Number(poForm.rate));
    const subtotal = qty * rate;
    const tax = Math.round((subtotal * Number(poForm.taxRate || 0)) / 100);
    const newPo = {
      id: `PO-${104 + orders.length}`,
      supplierId: sup.id,
      supplierName: sup.name,
      date: new Date().toISOString().slice(0, 10),
      dueDate: '2026-12-30',
      approvalState: poForm.saveAs,
      receiptStatus: 'Pending',
      subtotal,
      tax,
      total: subtotal + tax,
      items: [
        {
          productId: prod.id,
          name: prod.name,
          orderedQty: qty,
          receivedQty: 0,
          damagedQty: 0,
          rate,
        },
      ],
    };
    setOrders((prev) => [newPo, ...prev]);
    setPoModalOpen(false);
  };

  const openReceiptModal = (po) => {
    setReceiptTarget(po);
    const init = {};
    po.items.forEach((it) => {
      const pending = Math.max(0, it.orderedQty - it.receivedQty);
      init[it.productId] = { receiveNow: pending, damagedNow: 0 };
    });
    setReceiptInputs(init);
  };

  const handleConfirmReceipt = (e) => {
    e.preventDefault();
    if (!receiptTarget) return;

    setOrders((prev) =>
      prev.map((po) => {
        if (po.id !== receiptTarget.id) return po;
        const updatedItems = po.items.map((it) => {
          const inp = receiptInputs[it.productId] || { receiveNow: 0, damagedNow: 0 };
          const addGood = Math.max(
            0,
            Math.min(it.orderedQty - it.receivedQty, Number(inp.receiveNow || 0))
          );
          const addDmg = Math.max(0, Number(inp.damagedNow || 0));
          return {
            ...it,
            receivedQty: it.receivedQty + addGood,
            damagedQty: it.damagedQty + addDmg,
          };
        });
        const allDone = updatedItems.every((it) => it.receivedQty >= it.orderedQty);
        const anyDone = updatedItems.some((it) => it.receivedQty > 0);
        return {
          ...po,
          items: updatedItems,
          receiptStatus: allDone ? 'Received' : anyDone ? 'Partial' : 'Pending',
        };
      })
    );

    // Update simulated stock for physically received good quantities
    setStockPreview((prev) =>
      prev.map((p) => {
        const inp = receiptInputs[p.id];
        if (!inp || !Number(inp.receiveNow)) return p;
        return { ...p, stock: p.stock + Number(inp.receiveNow) };
      })
    );

    setReceiptTarget(null);
  };

  const handleAddSupplier = (e) => {
    e.preventDefault();
    if (!supForm.name.trim()) return;
    const bal = Number(supForm.openingBalance || 0);
    setSuppliers((prev) => [
      {
        id: `SUP-0${prev.length + 1}`,
        ...supForm,
        openingBalance: bal,
        outstandingBalance: bal,
        dueDate: '2026-12-30',
        totalPurchases: 0,
      },
      ...prev,
    ]);
    setSupModalOpen(false);
    setSupForm({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      openingBalance: 0,
    });
  };

  const handleManualSettlement = (e) => {
    e.preventDefault();
    const amt = Number(settlementAmount);
    if (!viewSupplier || amt <= 0) return;
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === viewSupplier.id
          ? { ...s, outstandingBalance: Math.max(0, s.outstandingBalance - amt) }
          : s
      )
    );
    setViewSupplier((prev) =>
      prev
        ? { ...prev, outstandingBalance: Math.max(0, prev.outstandingBalance - amt) }
        : null
    );
    setSettlementAmount('');
  };

  const handleSettleInvoice = (invId) => {
    setSupplierInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId ? { ...inv, paid: inv.amount, status: 'Settled' } : inv
      )
    );
  };

  const filteredSuppliers = suppliers.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases & Suppliers"
        subtitle="Manage vendors, purchase orders, partial goods receipts, supplier invoices, and manual settlements."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {reminderNotice && <StatusBadge tone="success">{reminderNotice}</StatusBadge>}
            <ReusableButton size="sm" variant="secondary" icon={Plus} onClick={() => setSupModalOpen(true)}>
              Add Supplier
            </ReusableButton>
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => setPoModalOpen(true)}>
              Create PO
            </ReusableButton>
          </div>
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'pos', label: `Purchase Orders (${orders.length})` },
          { id: 'suppliers', label: `Suppliers (${suppliers.length})` },
          { id: 'invoices', label: 'Invoices & Purchase Returns' },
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

      {activeTab === 'pos' && (
        <ReusableCard title="Purchase Orders & Goods Receipts" padding="none">
          <div className="p-4">
            <ReusableTable
              data={orders}
              columns={[
                {
                  key: 'id',
                  header: 'PO #',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.id}</p>
                      <p className="text-xs text-slate-500">{r.date}</p>
                    </div>
                  ),
                },
                { key: 'supplierName', header: 'Supplier' },
                {
                  key: 'total',
                  header: 'Total',
                  align: 'right',
                  render: (r) => <span className="font-semibold">{formatINR(r.total)}</span>,
                },
                {
                  key: 'approvalState',
                  header: 'Approval',
                  render: (r) => (
                    <StatusBadge tone={r.approvalState === 'Approved' ? 'success' : 'warning'}>
                      {r.approvalState}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'receiptStatus',
                  header: 'Receipt',
                  render: (r) => (
                    <StatusBadge
                      tone={
                        r.receiptStatus === 'Received'
                          ? 'success'
                          : r.receiptStatus === 'Partial'
                          ? 'info'
                          : 'neutral'
                      }
                      dot
                    >
                      {r.receiptStatus}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex items-center gap-1.5">
                      {r.approvalState !== 'Approved' && (
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={CheckCircle2}
                          onClick={() =>
                            setOrders((prev) =>
                              prev.map((po) =>
                                po.id === r.id ? { ...po, approvalState: 'Approved' } : po
                              )
                            )
                          }
                        >
                          Approve
                        </ReusableButton>
                      )}
                      {r.receiptStatus !== 'Received' && (
                        <ReusableButton
                          size="sm"
                          variant="accent"
                          icon={PackageCheck}
                          onClick={() => openReceiptModal(r)}
                        >
                          Receive Goods
                        </ReusableButton>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {activeTab === 'suppliers' && (
        <ReusableCard
          title="Supplier Directory"
          padding="none"
          actions={
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search supplier or contact..."
              className="w-60"
            />
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredSuppliers}
              columns={[
                {
                  key: 'name',
                  header: 'Supplier',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.contactPerson} • {r.phone}</p>
                    </div>
                  ),
                },
                { key: 'address', header: 'Address' },
                {
                  key: 'outstandingBalance',
                  header: 'Amount Due',
                  align: 'right',
                  render: (r) => (
                    <span className={r.outstandingBalance > 0 ? 'font-bold text-rose-700' : 'text-teal-700 font-medium'}>
                      {formatINR(r.outstandingBalance)}
                    </span>
                  ),
                },
                { key: 'dueDate', header: 'Due Date' },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex items-center gap-1.5">
                      <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewSupplier(r)}>
                        Profile
                      </ReusableButton>
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={Bell}
                        onClick={() => {
                          setReminderNotice(`Due-date reminder queued for ${r.name}`);
                          setTimeout(() => setReminderNotice(''), 2500);
                        }}
                      >
                        Remind
                      </ReusableButton>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {activeTab === 'invoices' && (
        <div className="space-y-5">
          <ReusableCard title="Supplier Invoices & Manual Settlements" padding="none">
            <div className="p-4">
              <ReusableTable
                data={supplierInvoices}
                columns={[
                  { key: 'id', header: 'Invoice #' },
                  { key: 'poId', header: 'PO Ref' },
                  { key: 'supplierName', header: 'Supplier' },
                  { key: 'dueDate', header: 'Due Date' },
                  {
                    key: 'amount',
                    header: 'Amount',
                    align: 'right',
                    render: (r) => formatINR(r.amount),
                  },
                  {
                    key: 'paid',
                    header: 'Settled',
                    align: 'right',
                    render: (r) => formatINR(r.paid),
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Settled' ? 'success' : 'warning'} dot>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                  {
                    key: 'action',
                    header: 'Action',
                    align: 'right',
                    render: (r) =>
                      r.status !== 'Settled' && (
                        <ReusableButton size="sm" variant="secondary" onClick={() => handleSettleInvoice(r.id)}>
                          Record Settlement
                        </ReusableButton>
                      ),
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard
            title="Purchase Returns"
            padding="none"
            actions={
              <ReusableButton
                size="sm"
                variant="secondary"
                icon={RotateCcw}
                onClick={() =>
                  setReturns((prev) => [
                    {
                      id: `PRET-0${prev.length + 1}`,
                      poId: 'PO-104',
                      supplierName: 'Ambala Agro Distributors',
                      productName: 'Basmati Rice 5kg',
                      qty: 1,
                      reason: 'Torn sack on inspection',
                      date: new Date().toISOString().slice(0, 10),
                      creditNote: '₹460',
                    },
                    ...prev,
                  ])
                }
              >
                Log Sample Return
              </ReusableButton>
            }
          >
            <div className="p-4">
              <ReusableTable
                data={returns}
                columns={[
                  { key: 'id', header: 'Return #' },
                  { key: 'poId', header: 'PO Ref' },
                  { key: 'supplierName', header: 'Supplier' },
                  { key: 'productName', header: 'Product' },
                  { key: 'qty', header: 'Qty', align: 'right' },
                  { key: 'reason', header: 'Reason' },
                  { key: 'creditNote', header: 'Credit Note', align: 'right' },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Create PO Modal */}
      <Modal
        isOpen={poModalOpen}
        onClose={() => setPoModalOpen(false)}
        title="Create Purchase Order"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setPoModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="po-form" size="sm">Create PO</ReusableButton>
          </>
        }
      >
        <form id="po-form" onSubmit={handleCreatePo} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Supplier</label>
            <select value={poForm.supplierId} onChange={(e) => setPoForm((p) => ({ ...p, supplierId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Product</label>
            <select value={poForm.productId} onChange={(e) => setPoForm((p) => ({ ...p, productId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {stockPreview.map((pr) => <option key={pr.id} value={pr.id}>{pr.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Quantity</label>
            <input type="number" min={1} value={poForm.qty} onChange={(e) => setPoForm((p) => ({ ...p, qty: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Purchase Rate (₹)</label>
            <input type="number" min={1} value={poForm.rate} onChange={(e) => setPoForm((p) => ({ ...p, rate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Tax %</label>
            <input type="number" min={0} value={poForm.taxRate} onChange={(e) => setPoForm((p) => ({ ...p, taxRate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Status</label>
            <select value={poForm.saveAs} onChange={(e) => setPoForm((p) => ({ ...p, saveAs: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="Draft">Save Draft</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Approved">Approved</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Partial Goods Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        title={receiptTarget ? `Goods Receipt — ${receiptTarget.id}` : ''}
        subtitle={receiptTarget ? `Supplier: ${receiptTarget.supplierName}` : ''}
        size="lg"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setReceiptTarget(null)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="receipt-form" size="sm" variant="accent">Confirm Receipt & Update Stock</ReusableButton>
          </>
        }
      >
        {receiptTarget && (
          <form id="receipt-form" onSubmit={handleConfirmReceipt} className="space-y-3">
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-slate-500">Product</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-500">Ordered</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-500">Already Rcvd</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-500">Receive Now</th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-500">Damaged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {receiptTarget.items.map((it) => {
                    const pending = Math.max(0, it.orderedQty - it.receivedQty);
                    const inp = receiptInputs[it.productId] || { receiveNow: pending, damagedNow: 0 };
                    return (
                      <tr key={it.productId}>
                        <td className="px-3 py-2 font-medium text-navy-900">{it.name}</td>
                        <td className="px-3 py-2 text-right">{it.orderedQty}</td>
                        <td className="px-3 py-2 text-right">{it.receivedQty}</td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            max={pending}
                            value={inp.receiveNow}
                            onChange={(e) =>
                              setReceiptInputs((prev) => ({
                                ...prev,
                                [it.productId]: { ...inp, receiveNow: Number(e.target.value) },
                              }))
                            }
                            className="h-7 w-16 rounded border border-slate-300 px-2 text-right"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <input
                            type="number"
                            min={0}
                            value={inp.damagedNow}
                            onChange={(e) =>
                              setReceiptInputs((prev) => ({
                                ...prev,
                                [it.productId]: { ...inp, damagedNow: Number(e.target.value) },
                              }))
                            }
                            className="h-7 w-16 rounded border border-slate-300 px-2 text-right"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Supplier Modal */}
      <Modal
        isOpen={supModalOpen}
        onClose={() => setSupModalOpen(false)}
        title="Add Supplier"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setSupModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="sup-form" size="sm">Save Supplier</ReusableButton>
          </>
        }
      >
        <form id="sup-form" onSubmit={handleAddSupplier} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Supplier Name *</label><input required value={supForm.name} onChange={(e) => setSupForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Contact Person</label><input value={supForm.contactPerson} onChange={(e) => setSupForm((p) => ({ ...p, contactPerson: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Phone</label><input value={supForm.phone} onChange={(e) => setSupForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Email</label><input value={supForm.email} onChange={(e) => setSupForm((p) => ({ ...p, email: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-medium text-slate-700">Address</label><input value={supForm.address} onChange={(e) => setSupForm((p) => ({ ...p, address: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Opening Balance (₹)</label><input type="number" min={0} value={supForm.openingBalance} onChange={(e) => setSupForm((p) => ({ ...p, openingBalance: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* Supplier Profile & Manual Settlement Modal */}
      <Modal
        isOpen={Boolean(viewSupplier)}
        onClose={() => setViewSupplier(null)}
        title={viewSupplier?.name}
        subtitle={viewSupplier ? `${viewSupplier.contactPerson} • ${viewSupplier.phone}` : ''}
      >
        {viewSupplier && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
              <div><p className="text-xs text-slate-500">Outstanding Due</p><p className="text-lg font-bold text-rose-700">{formatINR(viewSupplier.outstandingBalance)}</p></div>
              <div><p className="text-xs text-slate-500">Due Date</p><p className="font-semibold text-navy-900">{viewSupplier.dueDate}</p></div>
            </div>
            {viewSupplier.outstandingBalance > 0 && (
              <form onSubmit={handleManualSettlement} className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={viewSupplier.outstandingBalance}
                  value={settlementAmount}
                  onChange={(e) => setSettlementAmount(e.target.value)}
                  placeholder="Manual settlement amount (₹)"
                  className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <ReusableButton type="submit" size="sm" variant="accent">Record Settlement</ReusableButton>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
