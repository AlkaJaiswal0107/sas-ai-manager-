import { useMemo, useState } from 'react';
import {
  Bell,
  Calculator,
  Edit3,
  Eye,
  Plus,
} from 'lucide-react';
import {
  INITIAL_CUSTOMER_LEDGER,
  INITIAL_DAY_CLOSING_HISTORY,
} from '@/mock-data/finance';
import { INITIAL_SUPPLIERS } from '@/mock-data/suppliers';
import { EXPENSE_CATEGORIES, INITIAL_EXPENSES } from '@/mock-data/expenses';
import { PageHeader, StatusBadge } from '@/components/common';
import {
  ConfirmationDialog,
  Modal,
  ReusableButton,
  ReusableCard,
  SearchInput,
} from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('udhaar');

  // Customer Udhaar Ledger
  const [customers, setCustomers] = useState(INITIAL_CUSTOMER_LEDGER);
  const [custSearch, setCustSearch] = useState('');
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [repayNote, setRepayNote] = useState('Cash partial repayment');
  const [reminderNotice, setReminderNotice] = useState('');

  // Supplier Ledger
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);

  // Expenses
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [expForm, setExpForm] = useState({
    date: '2026-12-18',
    category: EXPENSE_CATEGORIES[0],
    amount: '',
    paymentType: 'Cash',
    notes: '',
  });

  // Day Closing
  const [closingHistory, setClosingHistory] = useState(INITIAL_DAY_CLOSING_HISTORY);
  const [closingForm, setClosingForm] = useState({
    openingFloat: 1000,
    cashSales: 5000,
    cashIn: 500,
    cashOut: 200,
    expenses: 300,
    cashReturns: 0,
    countedCash: 6000,
  });
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const expectedCash = useMemo(() => {
    return (
      Number(closingForm.openingFloat || 0) +
      Number(closingForm.cashSales || 0) +
      Number(closingForm.cashIn || 0) -
      Number(closingForm.cashOut || 0) -
      Number(closingForm.expenses || 0) -
      Number(closingForm.cashReturns || 0)
    );
  }, [closingForm]);

  const cashVariance = Number(closingForm.countedCash || 0) - expectedCash;

  const handleRecordRepayment = (e) => {
    e.preventDefault();
    const amt = Number(repayAmount);
    if (!activeCustomer || amt <= 0) return;

    const updatedTx = {
      id: `TX-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'Repayment',
      amount: -amt,
      note: repayNote.trim() || 'Partial repayment',
    };

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== activeCustomer.id) return c;
        const nextOut = Math.max(0, c.outstanding - amt);
        return {
          ...c,
          totalRepayments: c.totalRepayments + amt,
          outstanding: nextOut,
          transactions: [updatedTx, ...c.transactions],
        };
      })
    );

    setActiveCustomer((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        totalRepayments: prev.totalRepayments + amt,
        outstanding: Math.max(0, prev.outstanding - amt),
        transactions: [updatedTx, ...prev.transactions],
      };
    });

    setRepayAmount('');
  };

  const openExpenseModal = (exp = null) => {
    setEditExpense(exp);
    setExpForm(
      exp
        ? { ...exp }
        : {
            date: new Date().toISOString().slice(0, 10),
            category: EXPENSE_CATEGORIES[0],
            amount: '',
            paymentType: 'Cash',
            notes: '',
          }
    );
    setExpModalOpen(true);
  };

  const handleSaveExpense = (e) => {
    e.preventDefault();
    const amt = Number(expForm.amount);
    if (amt <= 0) return;
    if (editExpense) {
      setExpenses((prev) =>
        prev.map((ex) =>
          ex.id === editExpense.id ? { ...ex, ...expForm, amount: amt } : ex
        )
      );
    } else {
      setExpenses((prev) => [
        {
          id: `EXP-0${prev.length + 1}`,
          ...expForm,
          amount: amt,
        },
        ...prev,
      ]);
    }
    setExpModalOpen(false);
  };

  const handleSaveDayClose = () => {
    const status =
      cashVariance === 0
        ? 'Balanced'
        : cashVariance > 0
        ? 'Overage'
        : 'Shortage';
    const record = {
      id: `DC-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      branch: 'Main Branch',
      ...closingForm,
      expectedCash,
      variance: cashVariance,
      status,
    };
    setClosingHistory((prev) => [record, ...prev]);
    setConfirmCloseOpen(false);
  };

  const filteredCustomers = customers.filter((c) => {
    const q = custSearch.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
  });

  const totalExpenseAmt = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance, Udhaar Ledger & Day Closing"
        subtitle="Customer credit sales, supplier settlements, daily expenses, and cash drawer reconciliation."
        actions={
          reminderNotice && <StatusBadge tone="success">{reminderNotice}</StatusBadge>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1 w-fit">
        {[
          { id: 'udhaar', label: 'Customer Udhaar Ledger' },
          { id: 'supplier', label: 'Supplier Ledger' },
          { id: 'expenses', label: 'Expenses' },
          { id: 'dayclose', label: 'Day Closing' },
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

      {/* 1. CUSTOMER UDHAAR LEDGER */}
      {activeTab === 'udhaar' && (
        <ReusableCard
          title="Customer Udhaar Ledger"
          subtitle="Track credit sales, partial repayments, ageing, statements, and consent-based reminders"
          padding="none"
          actions={
            <SearchInput
              value={custSearch}
              onChange={(e) => setCustSearch(e.target.value)}
              placeholder="Search customer or phone..."
              className="w-60"
            />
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
                  key: 'totalCreditSales',
                  header: 'Credit Sales',
                  align: 'right',
                  render: (r) => formatINR(r.totalCreditSales),
                },
                {
                  key: 'totalRepayments',
                  header: 'Repayments',
                  align: 'right',
                  render: (r) => formatINR(r.totalRepayments),
                },
                {
                  key: 'outstanding',
                  header: 'Outstanding',
                  align: 'right',
                  render: (r) => (
                    <span className="font-bold text-rose-700">
                      {formatINR(r.outstanding)}
                    </span>
                  ),
                },
                { key: 'dueDate', header: 'Due Date' },
                {
                  key: 'ageing',
                  header: 'Ageing',
                  render: (r) => (
                    <StatusBadge
                      tone={r.ageing.includes('Overdue') ? 'danger' : 'warning'}
                    >
                      {r.ageing}
                    </StatusBadge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  align: 'right',
                  render: (r) => (
                    <div className="inline-flex items-center gap-1.5">
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={Eye}
                        onClick={() => setActiveCustomer(r)}
                      >
                        Ledger
                      </ReusableButton>
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={Bell}
                        onClick={() => {
                          setReminderNotice(
                            `Consent-based reminder previewed for ${r.name}`
                          );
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

      {/* 2. SUPPLIER LEDGER */}
      {activeTab === 'supplier' && (
        <ReusableCard
          title="Supplier Ledger"
          subtitle="Track supplier purchases, outstanding balances, and manual settlements"
          padding="none"
        >
          <div className="p-4">
            <ReusableTable
              data={suppliers}
              columns={[
                { key: 'name', header: 'Supplier' },
                {
                  key: 'totalPurchases',
                  header: 'Total Purchases',
                  align: 'right',
                  render: (r) => formatINR(r.totalPurchases),
                },
                {
                  key: 'outstandingBalance',
                  header: 'Outstanding',
                  align: 'right',
                  render: (r) => (
                    <span className="font-bold text-rose-700">
                      {formatINR(r.outstandingBalance)}
                    </span>
                  ),
                },
                { key: 'dueDate', header: 'Due Date' },
                {
                  key: 'action',
                  header: 'Manual Settlement',
                  align: 'right',
                  render: (r) =>
                    r.outstandingBalance > 0 ? (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setSuppliers((prev) =>
                            prev.map((s) =>
                              s.id === r.id
                                ? { ...s, outstandingBalance: 0 }
                                : s
                            )
                          )
                        }
                      >
                        Mark Settled
                      </ReusableButton>
                    ) : (
                      <StatusBadge tone="success">Settled</StatusBadge>
                    ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* 3. EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <ReusableCard
            title={`Shop Expenses (Total: ${formatINR(totalExpenseAmt)})`}
            padding="none"
            actions={
              <ReusableButton
                size="sm"
                variant="primary"
                icon={Plus}
                onClick={() => openExpenseModal(null)}
              >
                Add Expense
              </ReusableButton>
            }
          >
            <div className="p-4">
              <ReusableTable
                data={expenses}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'category', header: 'Category' },
                  { key: 'paymentType', header: 'Payment Label' },
                  { key: 'notes', header: 'Notes' },
                  {
                    key: 'amount',
                    header: 'Amount',
                    align: 'right',
                    render: (r) => (
                      <span className="font-semibold text-navy-900">
                        {formatINR(r.amount)}
                      </span>
                    ),
                  },
                  {
                    key: 'actions',
                    header: 'Actions',
                    align: 'right',
                    render: (r) => (
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={Edit3}
                        onClick={() => openExpenseModal(r)}
                      >
                        Edit
                      </ReusableButton>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* 4. DAY CLOSING */}
      {activeTab === 'dayclose' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ReusableCard
                title="Daily Cash Reconciliation"
                subtitle="Expected Cash = Opening Float + Cash Sales + Cash In − Cash Out − Expenses − Cash Returns"
              >
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  {[
                    { key: 'openingFloat', label: 'Opening Cash Float (₹)' },
                    { key: 'cashSales', label: 'Total Cash Sales (₹)' },
                    { key: 'cashIn', label: 'Cash In (₹)' },
                    { key: 'cashOut', label: 'Cash Out (₹)' },
                    { key: 'expenses', label: 'Cash Expenses (₹)' },
                    { key: 'cashReturns', label: 'Cash Returns (₹)' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-medium text-slate-700">
                        {field.label}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={closingForm[field.key]}
                        onChange={(e) =>
                          setClosingForm((p) => ({
                            ...p,
                            [field.key]: Number(e.target.value || 0),
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-navy-900">
                      Actual Counted Cash (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={closingForm.countedCash}
                      onChange={(e) =>
                        setClosingForm((p) => ({
                          ...p,
                          countedCash: Number(e.target.value || 0),
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-lg border-2 border-navy-200 px-3 text-base font-bold text-navy-950"
                    />
                  </div>
                </div>
              </ReusableCard>
            </div>

            <div className="lg:col-span-5">
              <ReusableCard
                title="Closing Summary"
                footer={
                  <ReusableButton
                    variant="accent"
                    className="w-full"
                    icon={Calculator}
                    onClick={() => setConfirmCloseOpen(true)}
                  >
                    Save Day Closing
                  </ReusableButton>
                }
              >
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                    <span className="text-slate-600">Expected Cash</span>
                    <span className="font-bold text-navy-950">
                      {formatINR(expectedCash)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-50 p-3">
                    <span className="text-slate-600">Actual Counted Cash</span>
                    <span className="font-bold text-navy-950">
                      {formatINR(closingForm.countedCash)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="font-medium text-slate-700">
                      Cash Variance
                    </span>
                    <StatusBadge
                      tone={
                        cashVariance === 0
                          ? 'success'
                          : cashVariance > 0
                          ? 'info'
                          : 'danger'
                      }
                      dot
                    >
                      {cashVariance === 0
                        ? 'Balanced (₹0)'
                        : cashVariance > 0
                        ? `Overage (+${formatINR(cashVariance)})`
                        : `Shortage (${formatINR(cashVariance)})`}
                    </StatusBadge>
                  </div>
                </div>
              </ReusableCard>
            </div>
          </div>

          <ReusableCard title="Day Closing History" padding="none">
            <div className="p-4">
              <ReusableTable
                data={closingHistory}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'branch', header: 'Branch' },
                  {
                    key: 'expectedCash',
                    header: 'Expected',
                    align: 'right',
                    render: (r) => formatINR(r.expectedCash),
                  },
                  {
                    key: 'countedCash',
                    header: 'Counted',
                    align: 'right',
                    render: (r) => formatINR(r.countedCash),
                  },
                  {
                    key: 'variance',
                    header: 'Variance',
                    align: 'right',
                    render: (r) => formatINR(r.variance),
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge
                        tone={
                          r.status === 'Balanced'
                            ? 'success'
                            : r.status === 'Overage'
                            ? 'info'
                            : 'danger'
                        }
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
        </div>
      )}

      {/* Customer Ledger & Partial Repayment Modal */}
      <Modal
        isOpen={Boolean(activeCustomer)}
        onClose={() => setActiveCustomer(null)}
        title={activeCustomer ? `Udhaar Ledger — ${activeCustomer.name}` : ''}
        subtitle={
          activeCustomer
            ? `${activeCustomer.phone} • Due Date: ${activeCustomer.dueDate}`
            : ''
        }
        size="lg"
      >
        {activeCustomer && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-center">
              <div>
                <p className="text-xs text-slate-500">Credit Sales</p>
                <p className="font-semibold text-navy-900">
                  {formatINR(activeCustomer.totalCreditSales)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Repayments</p>
                <p className="font-semibold text-teal-700">
                  {formatINR(activeCustomer.totalRepayments)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Outstanding</p>
                <p className="font-bold text-rose-700">
                  {formatINR(activeCustomer.outstanding)}
                </p>
              </div>
            </div>

            {activeCustomer.outstanding > 0 && (
              <form
                onSubmit={handleRecordRepayment}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3"
              >
                <input
                  type="number"
                  min={1}
                  max={activeCustomer.outstanding}
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value)}
                  placeholder="Repayment (₹)"
                  className="h-9 w-36 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  value={repayNote}
                  onChange={(e) => setRepayNote(e.target.value)}
                  placeholder="Note (e.g. Cash / UPI)"
                  className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <ReusableButton type="submit" size="sm" variant="accent">
                  Record Repayment
                </ReusableButton>
              </form>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Transaction Statement
              </p>
              <ReusableTable
                data={activeCustomer.transactions}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'type', header: 'Type' },
                  { key: 'note', header: 'Note' },
                  {
                    key: 'amount',
                    header: 'Amount',
                    align: 'right',
                    render: (r) => (
                      <span
                        className={
                          r.amount < 0
                            ? 'font-semibold text-teal-700'
                            : 'font-semibold text-navy-900'
                        }
                      >
                        {formatINR(Math.abs(r.amount))}
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            {activeCustomer.corrections?.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-semibold text-navy-900">Correction History:</p>
                {activeCustomer.corrections.map((c) => (
                  <p key={c.id}>
                    {c.date}: {c.note}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title={editExpense ? 'Edit Expense' : 'Add Expense'}
        size="sm"
        footer={
          <>
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setExpModalOpen(false)}
            >
              Cancel
            </ReusableButton>
            <ReusableButton type="submit" form="exp-form" size="sm">
              Save Expense
            </ReusableButton>
          </>
        }
      >
        <form id="exp-form" onSubmit={handleSaveExpense} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-700">Date</label>
            <input
              type="date"
              value={expForm.date}
              onChange={(e) => setExpForm((p) => ({ ...p, date: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Category</label>
            <select
              value={expForm.category}
              onChange={(e) => setExpForm((p) => ({ ...p, category: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Amount (₹)</label>
            <input
              type="number"
              min={1}
              required
              value={expForm.amount}
              onChange={(e) => setExpForm((p) => ({ ...p, amount: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Payment Type</label>
            <select
              value={expForm.paymentType}
              onChange={(e) => setExpForm((p) => ({ ...p, paymentType: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Notes</label>
            <input
              type="text"
              value={expForm.notes}
              onChange={(e) => setExpForm((p) => ({ ...p, notes: e.target.value }))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={confirmCloseOpen}
        onClose={() => setConfirmCloseOpen(false)}
        onConfirm={handleSaveDayClose}
        variant="primary"
        title="Confirm Day Closing?"
        message={`Expected cash is ${formatINR(expectedCash)} and counted cash is ${formatINR(closingForm.countedCash)} (Variance: ${formatINR(cashVariance)}).`}
        confirmLabel="Save Closing"
      />
    </div>
  );
}
