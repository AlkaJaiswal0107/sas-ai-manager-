import { useMemo, useState } from 'react';
import { Award, Eye, Gift, Plus, RotateCcw, UserPlus } from 'lucide-react';
import {
  INITIAL_CUSTOMERS,
  INITIAL_REWARD_HISTORY,
  INITIAL_VOUCHERS,
} from '@/mock-data/customers';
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

export default function CustomersPage() {
  const [activeTab, setActiveTab] = useState('crm');
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);
  const [rewardHistory, setRewardHistory] = useState(INITIAL_REWARD_HISTORY);

  // CRM Filters
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('');
  const [inactiveOnly, setInactiveOnly] = useState(false);

  // Modals
  const [viewCustomer, setViewCustomer] = useState(null);
  const [addCustOpen, setAddCustOpen] = useState(false);
  const [custForm, setCustForm] = useState({
    name: '',
    phone: '',
    email: '',
    segment: 'New',
    leadStage: 'Enquiry',
    consentStatus: 'Opted-in (WhatsApp)',
    preferences: '',
    followUpStaff: 'Priya Nair',
    followUpDue: '2026-12-25',
  });

  // Loyalty Modals
  const [issueOpen, setIssueOpen] = useState(false);
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    customerId: INITIAL_CUSTOMERS[0].id,
    discountLabel: '₹100 Off',
    expiryDate: '2027-01-31',
  });
  const [reverseTarget, setReverseTarget] = useState(null);
  const [loyaltyMsg, setLoyaltyMsg] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q);
      const matchSeg = !segmentFilter || c.segment === segmentFilter;
      const matchInactive = !inactiveOnly || c.isInactive;
      return matchQ && matchSeg && matchInactive;
    });
  }, [customers, search, segmentFilter, inactiveOnly]);

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!custForm.name.trim() || !custForm.phone.trim()) return;
    const newCust = {
      id: `CUS-${101 + customers.length}`,
      ...custForm,
      notes: 'Newly added customer.',
      visitFrequency: '0 visits',
      lastVisit: '—',
      isInactive: false,
      followUpStatus: 'Pending',
      loyaltyPoints: 0,
      pointsEarned: 0,
      pointsRedeemed: 0,
      purchaseHistory: [],
    };
    setCustomers((prev) => [newCust, ...prev]);
    setAddCustOpen(false);
    setCustForm({
      name: '',
      phone: '',
      email: '',
      segment: 'New',
      leadStage: 'Enquiry',
      consentStatus: 'Opted-in (WhatsApp)',
      preferences: '',
      followUpStaff: 'Priya Nair',
      followUpDue: '2026-12-25',
    });
  };

  const handleUpdateFollowUp = (customerId, field, value) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, [field]: value } : c))
    );
    setViewCustomer((prev) =>
      prev && prev.id === customerId ? { ...prev, [field]: value } : prev
    );
  };

  const handleIssueVoucher = (e) => {
    e.preventDefault();
    const code = voucherForm.code.trim().toUpperCase();
    if (!code) return;
    if (vouchers.some((v) => v.code === code)) {
      setLoyaltyMsg(`Voucher code ${code} already exists.`);
      return;
    }
    const cust = customers.find((c) => c.id === voucherForm.customerId);
    const newV = {
      id: `VCH-0${vouchers.length + 1}`,
      code,
      customerId: voucherForm.customerId,
      customerName: cust?.name || 'Customer',
      discountLabel: voucherForm.discountLabel,
      issueDate: new Date().toISOString().slice(0, 10),
      expiryDate: voucherForm.expiryDate,
      status: 'Issued',
    };
    setVouchers((prev) => [newV, ...prev]);
    setIssueOpen(false);
    setVoucherForm((p) => ({ ...p, code: '' }));
    setLoyaltyMsg(`Issued voucher ${code}`);
    setTimeout(() => setLoyaltyMsg(''), 2500);
  };

  const handleRedeemVoucher = (voucher) => {
    if (voucher.status === 'Redeemed') {
      setLoyaltyMsg(`Duplicate redemption blocked for ${voucher.code}.`);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === voucher.id ? { ...v, status: 'Redeemed', redeemedDate: today } : v
      )
    );
    setRewardHistory((prev) => [
      {
        id: `RWD-${Date.now()}`,
        date: today,
        customerName: voucher.customerName,
        action: `Redeemed ${voucher.code} (${voucher.discountLabel})`,
        points: 'Voucher',
        status: 'Applied',
      },
      ...prev,
    ]);
    setLoyaltyMsg(`Voucher ${voucher.code} redeemed.`);
    setTimeout(() => setLoyaltyMsg(''), 2500);
  };

  const handleConfirmReverse = () => {
    if (!reverseTarget) return;
    setVouchers((prev) =>
      prev.map((v) =>
        v.id === reverseTarget.id ? { ...v, status: 'Issued', redeemedDate: undefined } : v
      )
    );
    setRewardHistory((prev) => [
      {
        id: `RWD-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        customerName: reverseTarget.customerName,
        action: `Reversed redemption for ${reverseTarget.code}`,
        points: 'Reversed',
        status: 'Reversed',
      },
      ...prev,
    ]);
    setReverseTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers — CRM & Loyalty"
        subtitle="Customer profiles, consent, lead follow-ups, loyalty points, and promotional vouchers (no cash-out)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {loyaltyMsg && <StatusBadge tone="info">{loyaltyMsg}</StatusBadge>}
            {activeTab === 'crm' ? (
              <ReusableButton size="sm" variant="primary" icon={UserPlus} onClick={() => setAddCustOpen(true)}>
                Add Customer
              </ReusableButton>
            ) : (
              <ReusableButton size="sm" variant="primary" icon={Plus} onClick={() => setIssueOpen(true)}>
                Issue Voucher
              </ReusableButton>
            )}
          </div>
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {[
          { id: 'crm', label: `Customer CRM (${customers.length})` },
          { id: 'loyalty', label: `Loyalty & Vouchers (${vouchers.length})` },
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

      {activeTab === 'crm' ? (
        <ReusableCard
          title="Customer Directory"
          padding="none"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, email..."
                className="w-56"
              />
              <FilterDropdown
                value={segmentFilter}
                onChange={setSegmentFilter}
                placeholder="All Segments"
                options={[
                  { value: 'VIP', label: 'VIP' },
                  { value: 'Regular', label: 'Regular' },
                  { value: 'New', label: 'New' },
                  { value: 'At-Risk', label: 'At-Risk' },
                ]}
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inactiveOnly}
                  onChange={(e) => setInactiveOnly(e.target.checked)}
                  className="h-4 w-4 rounded text-teal-600"
                />
                <span>Inactive Only</span>
              </label>
            </div>
          }
        >
          <div className="p-4">
            <ReusableTable
              data={filteredCustomers}
              columns={[
                {
                  key: 'name',
                  header: 'Customer',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.phone}</p>
                    </div>
                  ),
                },
                {
                  key: 'segment',
                  header: 'Segment',
                  render: (r) => (
                    <StatusBadge tone={r.segment === 'VIP' ? 'primary' : r.segment === 'At-Risk' ? 'danger' : 'success'}>
                      {r.segment}
                    </StatusBadge>
                  ),
                },
                { key: 'leadStage', header: 'Lead Stage' },
                {
                  key: 'consentStatus',
                  header: 'Consent',
                  render: (r) => (
                    <StatusBadge tone={r.consentStatus.includes('Opted-out') ? 'danger' : 'info'}>
                      {r.consentStatus}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'lastVisit',
                  header: 'Last Visit',
                  render: (r) => (
                    <div>
                      <p className="text-xs font-medium">{r.lastVisit}</p>
                      <p className="text-[11px] text-slate-500">{r.visitFrequency}</p>
                    </div>
                  ),
                },
                {
                  key: 'followUp',
                  header: 'Follow-up',
                  render: (r) => (
                    <div>
                      <p className="text-xs font-medium text-navy-900">{r.followUpStaff}</p>
                      <p className="text-[11px] text-slate-500">Due: {r.followUpDue}</p>
                    </div>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <ReusableButton size="sm" variant="ghost" icon={Eye} onClick={() => setViewCustomer(r)}>
                      Profile
                    </ReusableButton>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      ) : (
        <div className="space-y-5">
          <ReusableCard title="Customer Loyalty Balances" padding="none">
            <div className="p-4">
              <ReusableTable
                data={customers}
                columns={[
                  { key: 'name', header: 'Customer' },
                  { key: 'pointsEarned', header: 'Earned', align: 'right' },
                  { key: 'pointsRedeemed', header: 'Redeemed', align: 'right' },
                  {
                    key: 'loyaltyPoints',
                    header: 'Available Points',
                    align: 'right',
                    render: (r) => (
                      <span className="inline-flex items-center gap-1 font-bold text-teal-700">
                        <Award className="h-3.5 w-3.5" />
                        {r.loyaltyPoints}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard title="Promotional Vouchers & Gift Codes" subtitle="Duplicate redemption is blocked automatically." padding="none">
            <div className="p-4">
              <ReusableTable
                data={vouchers}
                columns={[
                  {
                    key: 'code',
                    header: 'Code',
                    render: (r) => (
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-navy-900">
                        <Gift className="h-3.5 w-3.5 text-teal-600" />
                        {r.code}
                      </span>
                    ),
                  },
                  { key: 'customerName', header: 'Customer' },
                  { key: 'discountLabel', header: 'Offer' },
                  { key: 'issueDate', header: 'Issued' },
                  { key: 'expiryDate', header: 'Expires' },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Redeemed' ? 'neutral' : 'success'} dot>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                  {
                    key: 'actions',
                    header: 'Actions',
                    align: 'right',
                    render: (r) =>
                      r.status === 'Issued' ? (
                        <ReusableButton size="sm" variant="accent" onClick={() => handleRedeemVoucher(r)}>
                          Redeem
                        </ReusableButton>
                      ) : (
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={RotateCcw}
                          onClick={() => setReverseTarget(r)}
                        >
                          Reverse
                        </ReusableButton>
                      ),
                  },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard title="Reward & Redemption History" padding="none">
            <div className="p-4">
              <ReusableTable
                data={rewardHistory}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'customerName', header: 'Customer' },
                  { key: 'action', header: 'Activity' },
                  { key: 'points', header: 'Points / Type', align: 'right' },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge tone={r.status === 'Reversed' ? 'warning' : 'success'}>
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Customer Profile & Follow-up Modal */}
      <Modal
        isOpen={Boolean(viewCustomer)}
        onClose={() => setViewCustomer(null)}
        title={viewCustomer?.name}
        subtitle={viewCustomer ? `${viewCustomer.phone} • ${viewCustomer.email}` : ''}
        size="lg"
      >
        {viewCustomer && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
              <div><span className="text-xs text-slate-500">Preferences:</span><p className="font-medium">{viewCustomer.preferences || '—'}</p></div>
              <div><span className="text-xs text-slate-500">Consent:</span><p className="font-medium">{viewCustomer.consentStatus}</p></div>
              <div><span className="text-xs text-slate-500">Notes:</span><p className="text-slate-700">{viewCustomer.notes}</p></div>
              <div><span className="text-xs text-slate-500">Visit Frequency:</span><p className="font-medium">{viewCustomer.visitFrequency} (Last: {viewCustomer.lastVisit})</p></div>
            </div>

            <div className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-3 text-xs">
              <div>
                <label className="block font-medium text-slate-600">Lead Stage</label>
                <select
                  value={viewCustomer.leadStage}
                  onChange={(e) => handleUpdateFollowUp(viewCustomer.id, 'leadStage', e.target.value)}
                  className="mt-1 h-8 w-full rounded border border-slate-300 px-2"
                >
                  <option value="Enquiry">Enquiry</option>
                  <option value="First Purchase">First Purchase</option>
                  <option value="Repeat Buyer">Repeat Buyer</option>
                  <option value="Loyal Advocate">Loyal Advocate</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-600">Assign Follow-up Staff</label>
                <select
                  value={viewCustomer.followUpStaff}
                  onChange={(e) => handleUpdateFollowUp(viewCustomer.id, 'followUpStaff', e.target.value)}
                  className="mt-1 h-8 w-full rounded border border-slate-300 px-2"
                >
                  <option value="Ramesh Kumar">Ramesh Kumar</option>
                  <option value="Priya Nair">Priya Nair</option>
                  <option value="Suresh Yadav">Suresh Yadav</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-600">Follow-up Status</label>
                <select
                  value={viewCustomer.followUpStatus}
                  onChange={(e) => handleUpdateFollowUp(viewCustomer.id, 'followUpStatus', e.target.value)}
                  className="mt-1 h-8 w-full rounded border border-slate-300 px-2"
                >
                  <option value="Pending">Pending</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Purchase History</p>
              <ReusableTable
                data={viewCustomer.purchaseHistory}
                emptyTitle="No purchases recorded yet"
                columns={[
                  { key: 'id', header: 'Invoice #' },
                  { key: 'date', header: 'Date' },
                  { key: 'items', header: 'Items' },
                  { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatINR(r.amount) },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Add Customer Modal */}
      <Modal
        isOpen={addCustOpen}
        onClose={() => setAddCustOpen(false)}
        title="Add Customer"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setAddCustOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="add-cust-form" size="sm">Save Customer</ReusableButton>
          </>
        }
      >
        <form id="add-cust-form" onSubmit={handleAddCustomer} className="grid gap-3 sm:grid-cols-2 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Name *</label><input required value={custForm.name} onChange={(e) => setCustForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Phone *</label><input required value={custForm.phone} onChange={(e) => setCustForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Email</label><input value={custForm.email} onChange={(e) => setCustForm((p) => ({ ...p, email: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Consent Status</label>
            <select value={custForm.consentStatus} onChange={(e) => setCustForm((p) => ({ ...p, consentStatus: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              <option value="Opted-in (WhatsApp & SMS)">Opted-in (WhatsApp & SMS)</option>
              <option value="Opted-in (SMS)">Opted-in (SMS)</option>
              <option value="Opted-out">Opted-out</option>
            </select>
          </div>
          <div className="sm:col-span-2"><label className="block text-xs font-medium text-slate-700">Preferences</label><input value={custForm.preferences} onChange={(e) => setCustForm((p) => ({ ...p, preferences: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      {/* Issue Voucher Modal */}
      <Modal
        isOpen={issueOpen}
        onClose={() => setIssueOpen(false)}
        title="Issue Promotional Voucher"
        size="sm"
        footer={
          <>
            <ReusableButton size="sm" variant="secondary" onClick={() => setIssueOpen(false)}>Cancel</ReusableButton>
            <ReusableButton type="submit" form="voucher-form" size="sm">Issue Voucher</ReusableButton>
          </>
        }
      >
        <form id="voucher-form" onSubmit={handleIssueVoucher} className="space-y-3 text-sm">
          <div><label className="block text-xs font-medium text-slate-700">Voucher Code *</label><input required value={voucherForm.code} onChange={(e) => setVoucherForm((p) => ({ ...p, code: e.target.value }))} placeholder="e.g. FESTIVE150" className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 uppercase" /></div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Customer</label>
            <select value={voucherForm.customerId} onChange={(e) => setVoucherForm((p) => ({ ...p, customerId: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3">
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div><label className="block text-xs font-medium text-slate-700">Offer Label</label><input value={voucherForm.discountLabel} onChange={(e) => setVoucherForm((p) => ({ ...p, discountLabel: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
          <div><label className="block text-xs font-medium text-slate-700">Expiry Date</label><input type="date" value={voucherForm.expiryDate} onChange={(e) => setVoucherForm((p) => ({ ...p, expiryDate: e.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" /></div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(reverseTarget)}
        onClose={() => setReverseTarget(null)}
        onConfirm={handleConfirmReverse}
        variant="danger"
        title={`Reverse Redemption for ${reverseTarget?.code}?`}
        message="This will mark the voucher as Issued again and log a reversal entry in reward history."
        confirmLabel="Reverse Redemption"
      />
    </div>
  );
}
