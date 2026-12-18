import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Package,
  Plus,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  INITIAL_ORDERS,
  INITIAL_REFERRALS,
  INITIAL_WHOLESALERS,
} from '@/mock-data/orders';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  ConfirmationDialog,
  FilterDropdown,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

const STATUS_TONE = {
  New: 'info',
  Confirmed: 'primary',
  Packing: 'warning',
  Dispatched: 'info',
  Delivered: 'success',
  Failed: 'danger',
  Cancelled: 'neutral',
  Returned: 'warning',
};

const STAFF_OPTIONS = ['Unassigned', 'Ramesh Kumar', 'Priya Nair', 'Suresh Yadav'];

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [wholesalers] = useState(INITIAL_WHOLESALERS);
  const [referrals, setReferrals] = useState(INITIAL_REFERRALS);

  // Filters
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({
    customerName: '',
    phone: '',
    source: 'Counter',
    itemsSummary: '',
    promisedTime: 'Today, 6:30 PM',
  });

  const [podTarget, setPodTarget] = useState(null);
  const [podNote, setPodNote] = useState('Delivered to customer at doorstep');
  const [cancelTarget, setCancelTarget] = useState(null);

  // Referral Modal
  const [refModalOpen, setRefModalOpen] = useState(false);
  const [refForm, setRefForm] = useState({
    shopName: 'Sharma General Store',
    wholesalerName: INITIAL_WHOLESALERS[0].name,
    purchaseRef: 'PO-910',
    returnRef: 'None',
    grossPurchase: 15000,
    returnsAmount: 0,
    ratePct: 2.5,
  });

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.itemsSummary.toLowerCase().includes(q);
      const matchSrc = !sourceFilter || o.source === sourceFilter;
      const matchStatus = !statusFilter || o.status === statusFilter;
      return matchQ && matchSrc && matchStatus;
    });
  }, [orders, search, sourceFilter, statusFilter]);

  const handleCreateOrder = (e) => {
    e.preventDefault();
    if (!orderForm.customerName.trim() || !orderForm.itemsSummary.trim()) return;
    setOrders((prev) => [
      {
        id: `ORD-0${prev.length + 1}`,
        ...orderForm,
        stockStatus: 'Available',
        stockReserved: false,
        assignedStaff: 'Unassigned',
        status: 'New',
        podNote: '',
      },
      ...prev,
    ]);
    setNewOrderOpen(false);
    setOrderForm({
      customerName: '',
      phone: '',
      source: 'Counter',
      itemsSummary: '',
      promisedTime: 'Today, 6:30 PM',
    });
  };

  const updateOrder = (id, patch) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const handleConfirmDelivery = (e) => {
    e.preventDefault();
    if (!podTarget) return;
    updateOrder(podTarget.id, {
      status: 'Delivered',
      stockStatus: 'Released',
      stockReserved: false,
      podNote: podNote.trim() || 'Delivered (POD recorded)',
    });
    setPodTarget(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    updateOrder(cancelTarget.id, {
      status: 'Cancelled',
      stockReserved: false,
      stockStatus: 'Released',
    });
    setCancelTarget(null);
  };

  const handleAddReferral = (e) => {
    e.preventDefault();
    setReferrals((prev) => [
      {
        id: `REF-${101 + prev.length}`,
        date: new Date().toISOString().slice(0, 10),
        ...refForm,
        grossPurchase: Number(refForm.grossPurchase || 0),
        returnsAmount: Number(refForm.returnsAmount || 0),
        ratePct: Number(refForm.ratePct || 0),
        status: 'Pending Review',
      },
      ...prev,
    ]);
    setRefModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders, Delivery & Wholesaler Referrals"
        subtitle="Capture counter/inbox orders, reserve stock, dispatch deliveries, and track wholesaler referral commissions (no funds moved)."
        actions={
          activeTab === 'orders' ? (
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => setNewOrderOpen(true)}>
              New Order
            </ReusableButton>
          ) : (
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => setRefModalOpen(true)}>
              Add Referral Record
            </ReusableButton>
          )
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'orders', label: `Order Fulfilment (${orders.length})` },
          { id: 'wholesalers', label: `Wholesaler Referrals (${referrals.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === t.id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'orders' ? (
        <ReusableCard
          title="Order Management & Delivery Tracking"
          subtitle="Confirm stock → Reserve / Pack → Assign delivery → Dispatch / Proof → Close / Cancel"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order #, customer..."
                className="w-52"
              />
              <FilterDropdown
                value={sourceFilter}
                onChange={setSourceFilter}
                placeholder="All Sources"
                options={[
                  { value: 'Counter', label: 'Counter' },
                  { value: 'Inbox', label: 'Inbox' },
                  { value: 'Phone', label: 'Phone' },
                ]}
              />
              <FilterDropdown
                value={statusFilter}
                onChange={setStatusFilter}
                placeholder="All Statuses"
                options={Object.keys(STATUS_TONE).map((s) => ({ value: s, label: s }))}
              />
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredOrders}
              columns={[
                {
                  key: 'id',
                  header: 'Order',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.id}</p>
                      <p className="text-xs text-slate-500">{r.itemsSummary}</p>
                    </div>
                  ),
                },
                {
                  key: 'customerName',
                  header: 'Customer',
                  render: (r) => (
                    <div>
                      <p className="font-medium">{r.customerName}</p>
                      <p className="text-xs text-slate-500">{r.phone}</p>
                    </div>
                  ),
                },
                {
                  key: 'source',
                  header: 'Source',
                  render: (r) => <StatusBadge tone="primary">{r.source}</StatusBadge>,
                },
                {
                  key: 'stockStatus',
                  header: 'Stock',
                  render: (r) => (
                    <StatusBadge tone={r.stockReserved ? 'info' : r.stockStatus === 'Available' ? 'success' : 'neutral'}>
                      {r.stockStatus}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'assignedStaff',
                  header: 'Assigned Staff',
                  render: (r) => (
                    <select
                      aria-label={`Assign staff for ${r.id}`}
                      value={r.assignedStaff}
                      onChange={(e) => updateOrder(r.id, { assignedStaff: e.target.value })}
                      className="h-8 rounded border border-slate-300 bg-white px-2 text-xs"
                    >
                      {STAFF_OPTIONS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  ),
                },
                { key: 'promisedTime', header: 'Promised' },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => (
                    <div>
                      <StatusBadge tone={STATUS_TONE[r.status] || 'neutral'} dot>
                        {r.status}
                      </StatusBadge>
                      {r.podNote && (
                        <p className="mt-0.5 text-[10px] text-slate-500 max-w-[140px] truncate">
                          POD: {r.podNote}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Workflow',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex flex-wrap items-center justify-end gap-1">
                      {r.status === 'New' && (
                        <ReusableButton
                          size="sm"
                          variant="accent"
                          onClick={() =>
                            updateOrder(r.id, {
                              status: 'Confirmed',
                              stockReserved: true,
                              stockStatus: 'Reserved',
                            })
                          }
                        >
                          Confirm & Reserve
                        </ReusableButton>
                      )}
                      {r.status === 'Confirmed' && (
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={Package}
                          onClick={() => updateOrder(r.id, { status: 'Packing' })}
                        >
                          Pack
                        </ReusableButton>
                      )}
                      {r.status === 'Packing' && (
                        <ReusableButton
                          size="sm"
                          variant="primary"
                          icon={Truck}
                          onClick={() => updateOrder(r.id, { status: 'Dispatched' })}
                        >
                          Dispatch
                        </ReusableButton>
                      )}
                      {r.status === 'Dispatched' && (
                        <ReusableButton
                          size="sm"
                          variant="accent"
                          icon={CheckCircle2}
                          onClick={() => setPodTarget(r)}
                        >
                          Deliver (POD)
                        </ReusableButton>
                      )}
                      {r.status === 'Delivered' && (
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={RotateCcw}
                          onClick={() => updateOrder(r.id, { status: 'Returned' })}
                        >
                          Return
                        </ReusableButton>
                      )}
                      {['New', 'Confirmed', 'Packing', 'Dispatched'].includes(r.status) && (
                        <ReusableButton
                          size="sm"
                          variant="danger"
                          icon={XCircle}
                          onClick={() => setCancelTarget(r)}
                        >
                          Cancel
                        </ReusableButton>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      ) : (
        <div className="space-y-5">
          <ReusableCard title="Approved Wholesalers" padding="none">
            <div className="p-4">
              <ReusableTable
                data={wholesalers}
                columns={[
                  { key: 'name', header: 'Wholesaler' },
                  { key: 'category', header: 'Category' },
                  { key: 'commissionRule', header: 'Agreed Commission Rule' },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => <StatusBadge tone="success" dot>{r.status}</StatusBadge>,
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard
            title="Referral & Commission Reconciliation Report"
            subtitle="Commission calculation preview only. No funds are moved."
            padding="none"
          >
            <div className="p-4">
              <ReusableTable
                data={referrals}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'shopName', header: 'Referred Shop' },
                  { key: 'wholesalerName', header: 'Wholesaler' },
                  { key: 'purchaseRef', header: 'Purchase Ref' },
                  { key: 'returnRef', header: 'Return Ref' },
                  {
                    key: 'net',
                    header: 'Commission Preview',
                    align: 'right',
                    render: (r) => {
                      const netBase = Math.max(0, r.grossPurchase - r.returnsAmount);
                      const comm = Math.round((netBase * r.ratePct) / 100);
                      return (
                        <span className="font-bold text-teal-700">
                          {formatINR(comm)} ({r.ratePct}%)
                        </span>
                      );
                    },
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Reconciled' ? 'success' : 'warning'} dot>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                  {
                    key: 'action',
                    header: 'Action',
                    align: 'right',
                    render: (r) =>
                      r.status !== 'Reconciled' && (
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setReferrals((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, status: 'Reconciled' } : x))
                            )
                          }
                        >
                          Mark Reconciled
                        </ReusableButton>
                      ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* New Order Modal */}
      <Modal
        isOpen={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="Create New Order"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setNewOrderOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="new-order-form" size="sm">Create Order</ReusableButton>
          </>
        }
      >
        <form id="new-order-form" onSubmit={handleCreateOrder} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Customer Name *</label><input required value={orderForm.customerName} onChange={(e) => setOrderForm((p) => ({ ...p, customerName: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Phone</label><input value={orderForm.phone} onChange={(e) => setOrderForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Order Source</label>
            <select value={orderForm.source} onChange={(e) => setOrderForm((p) => ({ ...p, source: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="Counter">Counter</option>
              <option value="Inbox">Inbox</option>
              <option value="Phone">Phone</option>
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Promised Time</label><input value={orderForm.promisedTime} onChange={(e) => setOrderForm((p) => ({ ...p, promisedTime: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-medium text-slate-700">Items Summary *</label><input required value={orderForm.itemsSummary} onChange={(e) => setOrderForm((p) => ({ ...p, itemsSummary: e.target.value }))} placeholder="e.g. Sugar 1kg (2), Milk 1L (1)" className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* Proof of Delivery Placeholder Modal */}
      <Modal
        isOpen={Boolean(podTarget)}
        onClose={() => setPodTarget(null)}
        title={podTarget ? `Mark Delivered — ${podTarget.id}` : ''}
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setPodTarget(null)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="pod-form" size="sm" variant="accent">Confirm Delivery</ReusableButton>
          </>
        }
      >
        <form id="pod-form" onSubmit={handleConfirmDelivery} className="space-y-3 text-sm">
          <p className="text-xs text-slate-600">
            Record proof-of-delivery placeholder note for {podTarget?.customerName}.
          </p>
          <textarea
            rows={3}
            value={podNote}
            onChange={(e) => setPodNote(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
          />
        </form>
      </Modal>

      {/* Add Referral Modal */}
      <Modal
        isOpen={refModalOpen}
        onClose={() => setRefModalOpen(false)}
        title="Add Wholesaler Referral Record"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setRefModalOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="ref-form" size="sm">Save Referral</ReusableButton>
          </>
        }
      >
        <form id="ref-form" onSubmit={handleAddReferral} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Shop Name</label><input value={refForm.shopName} onChange={(e) => setRefForm((p) => ({ ...p, shopName: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Wholesaler</label>
            <select value={refForm.wholesalerName} onChange={(e) => setRefForm((p) => ({ ...p, wholesalerName: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {wholesalers.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Purchase Ref</label><input value={refForm.purchaseRef} onChange={(e) => setRefForm((p) => ({ ...p, purchaseRef: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Gross Purchase (₹)</label><input type="number" value={refForm.grossPurchase} onChange={(e) => setRefForm((p) => ({ ...p, grossPurchase: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Returns (₹)</label><input type="number" value={refForm.returnsAmount} onChange={(e) => setRefForm((p) => ({ ...p, returnsAmount: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Commission Rate (%)</label><input type="number" step="0.1" value={refForm.ratePct} onChange={(e) => setRefForm((p) => ({ ...p, ratePct: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        variant="danger"
        title={`Cancel Order ${cancelTarget?.id}?`}
        message="Cancelling this order will release its mock stock reservation back to available inventory."
        confirmLabel="Cancel Order & Release Stock"
      />
    </div>
  );
}
