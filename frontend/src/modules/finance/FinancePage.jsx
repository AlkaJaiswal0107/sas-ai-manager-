import { useMemo, useState } from 'react';
import {
  Bell,
  Calculator,
  Edit3,
  Eye,
  FileText,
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
import { FinanceOverviewCards } from './components/FinanceOverviewCards';
import { TermLabel } from './components/TermLabel';
import { formatINR } from '@/utils/formatters';

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('udhaar');

  // Customer Udhaar Ledger / Accounts Receivable
  const [customers, setCustomers] = useState(INITIAL_CUSTOMER_LEDGER);
  const [custSearch, setCustSearch] = useState('');
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [repayNote, setRepayNote] = useState('Cash partial repayment');
  const [reminderNotice, setReminderNotice] = useState('');

  // Supplier Ledger / Accounts Payable
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [activeSupplier, setActiveSupplier] = useState(null);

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

  // Day Closing / Cash Reconciliation
  const [closingHistory, setClosingHistory] = useState(
    INITIAL_DAY_CLOSING_HISTORY
  );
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
      note: repayNote.trim() || 'Partial payment',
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

  // Aggregated dashboard metrics (strictly derived from existing state)
  const totalAccountsReceivable = useMemo(
    () => customers.reduce((sum, c) => sum + Number(c.outstanding || 0), 0),
    [customers]
  );
  const totalOverdueReceivable = useMemo(
    () =>
      customers
        .filter((c) => c.ageing?.includes('Overdue'))
        .reduce((sum, c) => sum + Number(c.outstanding || 0), 0),
    [customers]
  );
  const totalAccountsPayable = useMemo(
    () =>
      suppliers.reduce(
        (sum, s) => sum + Number(s.outstandingBalance || 0),
        0
      ),
    [suppliers]
  );
  const totalExpenseAmt = useMemo(
    () => expenses.reduce((s, e) => s + Number(e.amount || 0), 0),
    [expenses]
  );
  const moneyReceivedToday =
    Number(closingForm.cashSales || 0) + Number(closingForm.cashIn || 0);
  const moneyPaidToday =
    Number(closingForm.cashOut || 0) +
    Number(closingForm.expenses || 0) +
    Number(closingForm.cashReturns || 0);

  // Expense summary by category
  const expenseByCategory = useMemo(() => {
    const map = {};
    expenses.forEach((ex) => {
      map[ex.category] = (map[ex.category] || 0) + Number(ex.amount || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  // Combined transaction history for Transaction History tab
  const allTransactions = useMemo(() => {
    const customerTx = customers.flatMap((c) =>
      (c.transactions || []).map((t) => ({
        id: `${c.id}-${t.id}`,
        date: t.date,
        party: c.name,
        category:
          t.amount < 0 ? 'Payment Received (Partial Payment)' : 'Credit Sale',
        status: t.amount < 0 ? 'Partial Payment' : 'Pending Payment',
        reference: t.id,
        notes: t.note,
        amount: Math.abs(t.amount),
        direction: t.amount < 0 ? 'in' : 'credit',
      }))
    );

    const expenseTx = expenses.map((ex) => ({
      id: ex.id,
      date: ex.date,
      party: ex.category,
      category: `Operating Expense (${ex.paymentType})`,
      status: 'Payment Settlement',
      reference: ex.id,
      notes: ex.notes,
      amount: ex.amount,
      direction: 'out',
    }));

    return [...customerTx, ...expenseTx].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [customers, expenses]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance & Money Management"
        subtitle="Manage money coming into and going out of your business."
        actions={
          reminderNotice && (
            <StatusBadge tone="success">{reminderNotice}</StatusBadge>
          )
        }
      />

      {/* 1. Finance Overview Cards */}
      <FinanceOverviewCards
        accountsReceivable={totalAccountsReceivable}
        accountsPayable={totalAccountsPayable}
        totalExpenses={totalExpenseAmt}
        cashPosition={expectedCash}
        moneyReceivedToday={moneyReceivedToday}
        moneyPaidToday={moneyPaidToday}
        onNavigateTab={setActiveTab}
      />

      {/* Tabs */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full sm:min-w-0 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {[
            {
              id: 'udhaar',
              label: 'Customer Ledger / Accounts Receivable',
            },
            { id: 'supplier', label: 'Accounts Payable' },
            { id: 'expenses', label: 'Expense Management' },
            {
              id: 'dayclose',
              label: 'Cash Reconciliation & Day Closing',
            },
            { id: 'transactions', label: 'Transaction History' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. CUSTOMER LEDGER / ACCOUNTS RECEIVABLE */}
      {activeTab === 'udhaar' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
              <TermLabel
                label="Accounts Receivable"
                explanation="Money your customers still need to pay you."
              />
              <p className="mt-1.5 text-xl font-bold text-navy-950 tabular-nums">
                {formatINR(totalAccountsReceivable)}
              </p>
            </div>
            <div className="rounded-xl border border-danger-200 bg-danger-50/40 p-4 shadow-card">
              <TermLabel
                label="Overdue Amount"
                explanation="Money that has not been received by its due date."
              />
              <p className="mt-1.5 text-xl font-bold text-danger-700 tabular-nums">
                {formatINR(totalOverdueReceivable)}
              </p>
            </div>
          </div>

          <ReusableCard
            title="Customer Ledger / Accounts Receivable"
            subtitle="Track customer credit sales, payments received and remaining balances."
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
                    header: (
                      <TermLabel
                        size="xs"
                        label="Customer"
                        explanation="Shop customer with credit account."
                      />
                    ),
                    render: (r) => (
                      <div>
                        <p className="font-semibold text-navy-900">{r.name}</p>
                        <p className="text-xs text-slate-500">{r.phone}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'totalCreditSales',
                    align: 'right',
                    className: 'min-w-[160px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Credit Sales"
                        explanation="Products sold to customers on credit or udhaar."
                      />
                    ),
                    render: (r) => (
                      <span className="tabular-nums">
                        {formatINR(r.totalCreditSales)}
                      </span>
                    ),
                  },
                  {
                    key: 'totalRepayments',
                    align: 'right',
                    className: 'min-w-[160px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Payments Received"
                        explanation="Money already collected from customers."
                      />
                    ),
                    render: (r) => (
                      <span className="text-teal-700 font-medium tabular-nums">
                        {formatINR(r.totalRepayments)}
                      </span>
                    ),
                  },
                  {
                    key: 'outstanding',
                    align: 'right',
                    className: 'min-w-[165px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Outstanding Balance"
                        explanation="Money the customer still needs to pay."
                      />
                    ),
                    render: (r) => (
                      <span className="font-bold text-rose-700 tabular-nums">
                        {formatINR(r.outstanding)}
                      </span>
                    ),
                  },
                  {
                    key: 'dueDate',
                    className: 'min-w-[155px]',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Due Date"
                        explanation="The date by which payment should be received."
                      />
                    ),
                  },
                  {
                    key: 'ageing',
                    className: 'min-w-[175px]',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Ageing Analysis"
                        explanation="Shows how long customer payments have been pending."
                      />
                    ),
                    render: (r) => (
                      <div>
                        <StatusBadge
                          tone={
                            r.ageing.includes('Overdue') ? 'danger' : 'warning'
                          }
                        >
                          {r.ageing}
                        </StatusBadge>
                        {r.ageing.includes('Overdue') && (
                          <p className="mt-0.5 text-[11px] text-danger-700">
                            Overdue: {formatINR(r.outstanding)}
                          </p>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'actions',
                    align: 'right',
                    className: 'min-w-[180px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Customer Statement"
                        explanation="A complete record of sales, payments and remaining dues."
                      />
                    ),
                    render: (r) => (
                      <div className="inline-flex items-center gap-1.5">
                        <ReusableButton
                          size="sm"
                          variant="secondary"
                          icon={Eye}
                          onClick={() => setActiveCustomer(r)}
                        >
                          Statement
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
        </div>
      )}

      {/* 3. SUPPLIER LEDGER / ACCOUNTS PAYABLE */}
      {activeTab === 'supplier' && (
        <ReusableCard
          title="Accounts Payable"
          subtitle="Track purchase invoices, supplier payments and remaining balances."
          padding="none"
        >
          <div className="p-4">
            <ReusableTable
              data={suppliers}
              columns={[
                {
                  key: 'name',
                  header: (
                    <TermLabel
                      size="xs"
                      label="Supplier"
                      explanation="Vendor you purchase stock from."
                    />
                  ),
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-navy-900">{r.name}</p>
                      <p className="text-xs text-slate-500">{r.phone}</p>
                    </div>
                  ),
                },
                {
                  key: 'totalPurchases',
                  align: 'right',
                  className: 'min-w-[170px]',
                  header: (
                    <TermLabel
                      size="xs"
                      align="right"
                      label="Purchase Amount"
                      explanation="Total value of products purchased from a supplier."
                    />
                  ),
                  render: (r) => (
                    <span className="tabular-nums">
                      {formatINR(r.totalPurchases)}
                    </span>
                  ),
                },
                {
                  key: 'amountPaid',
                  align: 'right',
                  className: 'min-w-[165px]',
                  header: (
                    <TermLabel
                      size="xs"
                      align="right"
                      label="Amount Paid"
                      explanation="Money already paid to the supplier."
                    />
                  ),
                  render: (r) => (
                    <span className="font-medium text-teal-700 tabular-nums">
                      {formatINR(
                        Math.max(0, r.totalPurchases - r.outstandingBalance)
                      )}
                    </span>
                  ),
                },
                {
                  key: 'outstandingBalance',
                  align: 'right',
                  className: 'min-w-[175px]',
                  header: (
                    <TermLabel
                      size="xs"
                      align="right"
                      label="Outstanding Payable"
                      explanation="Money still to be paid to the supplier."
                    />
                  ),
                  render: (r) => (
                    <span className="font-bold text-rose-700 tabular-nums">
                      {formatINR(r.outstandingBalance)}
                    </span>
                  ),
                },
                {
                  key: 'dueDate',
                  className: 'min-w-[165px]',
                  header: (
                    <TermLabel
                      size="xs"
                      label="Payment Due Date"
                      explanation="The date by which the supplier should be paid."
                    />
                  ),
                },
                {
                  key: 'action',
                  align: 'right',
                  className: 'min-w-[220px]',
                  header: (
                    <TermLabel
                      size="xs"
                      align="right"
                      label="Payment Settlement"
                      explanation="The process of completing a pending payment."
                    />
                  ),
                  render: (r) => (
                    <div className="inline-flex items-center gap-1.5">
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={FileText}
                        onClick={() => setActiveSupplier(r)}
                      >
                        Statement
                      </ReusableButton>
                      {r.outstandingBalance > 0 ? (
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
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </ReusableCard>
      )}

      {/* 4. EXPENSE MANAGEMENT */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-12">
            <ReusableCard className="lg:col-span-5">
              <TermLabel
                size="md"
                label="Operating Expenses"
                explanation="Regular costs of running your shop, such as rent and electricity."
              />
              <p className="mt-2 text-2xl font-bold text-navy-950 tabular-nums">
                {formatINR(totalExpenseAmt)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {expenses.length} recorded expense entries
              </p>
            </ReusableCard>

            <ReusableCard className="lg:col-span-7">
              <TermLabel
                size="md"
                label="Expense Summary"
                explanation="A quick view of where your business money is being spent."
              />
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {expenseByCategory.map(([cat, amt]) => (
                  <div
                    key={cat}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-slate-700">
                      {cat}
                    </span>
                    <span className="font-bold text-navy-950 tabular-nums">
                      {formatINR(amt)}
                    </span>
                  </div>
                ))}
              </div>
            </ReusableCard>
          </div>

          <ReusableCard
            title="Expense Management"
            subtitle="Record and track all money spent on running your business."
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
                  {
                    key: 'category',
                    className: 'min-w-[190px]',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Expense Category"
                        explanation="The type of expense, such as salary, rent or transport."
                      />
                    ),
                  },
                  {
                    key: 'paymentType',
                    className: 'min-w-[175px]',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Payment Method"
                        explanation="How the expense was paid, such as cash, UPI or card."
                      />
                    ),
                  },
                  { key: 'notes', header: 'Notes' },
                  {
                    key: 'amount',
                    align: 'right',
                    className: 'min-w-[165px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Expense Amount"
                        explanation="The total money spent on this expense."
                      />
                    ),
                    render: (r) => (
                      <span className="font-semibold text-navy-900 tabular-nums">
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

      {/* 5. CASH RECONCILIATION & DAY CLOSING */}
      {activeTab === 'dayclose' && (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ReusableCard
                title="Cash Reconciliation & Day Closing"
                subtitle="Compare the cash recorded in the system with the actual cash in your drawer before closing the day."
              >
                <div className="grid gap-4 sm:grid-cols-2 text-sm">
                  {[
                    {
                      key: 'openingFloat',
                      label: 'Opening Cash Balance (₹)',
                      explanation:
                        'Cash available in the drawer when the business day started.',
                    },
                    {
                      key: 'cashSales',
                      label: 'Cash Sales (₹)',
                      explanation: 'Money received through cash sales.',
                    },
                    {
                      key: 'cashIn',
                      label: 'Cash Collections (₹)',
                      explanation:
                        'Cash received from customers who previously owed money.',
                    },
                    {
                      key: 'cashOut',
                      label: 'Cash Payments (₹)',
                      explanation:
                        'Cash paid to suppliers or for other business needs.',
                    },
                    {
                      key: 'expenses',
                      label: 'Cash Expenses (₹)',
                      explanation:
                        'Expenses paid directly from the cash drawer.',
                    },
                    {
                      key: 'cashReturns',
                      label: 'Refund (₹)',
                      explanation:
                        'Money returned to a customer or received back from a supplier, depending on the transaction.',
                    },
                  ].map((field) => (
                    <div key={field.key}>
                      <TermLabel
                        size="xs"
                        label={field.label}
                        explanation={field.explanation}
                      />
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
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2 rounded-xl border border-navy-200 bg-navy-50/30 p-3.5">
                    <TermLabel
                      size="sm"
                      label="Actual Closing Cash (₹)"
                      explanation="The cash amount you physically count in your drawer."
                    />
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
                      className="mt-2 h-10 w-full rounded-lg border-2 border-navy-200 bg-white px-3 text-base font-bold text-navy-950 tabular-nums"
                    />
                  </div>
                </div>
              </ReusableCard>
            </div>

            <div className="lg:col-span-5">
              <ReusableCard
                title="Closing Summary"
                subtitle="A final overview of the day’s cash movements."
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
                  <div className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 p-3">
                    <TermLabel
                      size="xs"
                      label="Expected Closing Cash"
                      explanation="The amount of cash the system calculates you should have."
                    />
                    <span className="shrink-0 font-bold text-navy-950 tabular-nums">
                      {formatINR(expectedCash)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 p-3">
                    <TermLabel
                      size="xs"
                      label="Actual Closing Cash"
                      explanation="The cash amount you physically count in your drawer."
                    />
                    <span className="shrink-0 font-bold text-navy-950 tabular-nums">
                      {formatINR(closingForm.countedCash)}
                    </span>
                  </div>

                  <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <TermLabel
                        size="xs"
                        label="Cash Variance"
                        explanation="The difference between expected cash and counted cash."
                      />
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
                            ? `Cash Surplus (+${formatINR(cashVariance)})`
                            : `Cash Shortage (${formatINR(cashVariance)})`}
                      </StatusBadge>
                    </div>
                    {cashVariance !== 0 && (
                      <p className="text-[11px] text-slate-500">
                        {cashVariance < 0
                          ? 'Cash Shortage: The cash counted is less than the expected amount.'
                          : 'Cash Surplus: The cash counted is more than the expected amount.'}
                      </p>
                    )}
                  </div>
                </div>
              </ReusableCard>
            </div>
          </div>

          <ReusableCard
            title="Day Closing History"
            subtitle="Past daily cash reconciliation records."
            padding="none"
          >
            <div className="p-4">
              <ReusableTable
                data={closingHistory}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'branch', header: 'Branch' },
                  {
                    key: 'expectedCash',
                    align: 'right',
                    className: 'min-w-[165px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Expected Closing Cash"
                        explanation="System-calculated cash amount."
                      />
                    ),
                    render: (r) => formatINR(r.expectedCash),
                  },
                  {
                    key: 'countedCash',
                    align: 'right',
                    className: 'min-w-[165px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Actual Closing Cash"
                        explanation="Physically counted cash in drawer."
                      />
                    ),
                    render: (r) => formatINR(r.countedCash),
                  },
                  {
                    key: 'variance',
                    align: 'right',
                    className: 'min-w-[155px]',
                    header: (
                      <TermLabel
                        size="xs"
                        align="right"
                        label="Cash Variance"
                        explanation="Difference between expected and counted."
                      />
                    ),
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
                        {r.status === 'Overage'
                          ? 'Cash Surplus'
                          : r.status === 'Shortage'
                            ? 'Cash Shortage'
                            : 'Balanced'}
                      </StatusBadge>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* 6. TRANSACTION HISTORY */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
              <TermLabel
                label="Payment Settlement"
                explanation="The process of completing a pending payment."
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
              <TermLabel
                label="Partial Payment"
                explanation="Only part of the total amount has been paid."
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
              <TermLabel
                label="Pending Payment"
                explanation="Payment is still waiting to be received or paid."
              />
            </div>
          </div>

          <ReusableCard
            title="Transaction History"
            subtitle="A record of all money received and paid."
            padding="none"
          >
            <div className="p-4">
              <ReusableTable
                data={allTransactions}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'party', header: 'Customer / Expense' },
                  { key: 'category', header: 'Transaction Type' },
                  {
                    key: 'reference',
                    className: 'min-w-[165px]',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Payment Reference"
                        explanation="A transaction number or reference that helps identify the payment."
                      />
                    ),
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => (
                      <StatusBadge
                        tone={
                          r.status === 'Payment Settlement'
                            ? 'success'
                            : r.status === 'Partial Payment'
                              ? 'info'
                              : 'warning'
                        }
                      >
                        {r.status}
                      </StatusBadge>
                    ),
                  },
                  {
                    key: 'amount',
                    align: 'right',
                    header: 'Amount (₹)',
                    render: (r) => (
                      <span
                        className={
                          r.direction === 'in'
                            ? 'font-semibold text-teal-700 tabular-nums'
                            : 'font-semibold text-navy-900 tabular-nums'
                        }
                      >
                        {formatINR(r.amount)}
                      </span>
                    ),
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      )}

      {/* Customer Statement & Partial Payment Modal */}
      <Modal
        isOpen={Boolean(activeCustomer)}
        onClose={() => setActiveCustomer(null)}
        title={
          activeCustomer ? `Customer Statement — ${activeCustomer.name}` : ''
        }
        subtitle={
          activeCustomer
            ? `A complete record of sales, payments and remaining dues. (${activeCustomer.phone} • Due: ${activeCustomer.dueDate})`
            : ''
        }
        size="lg"
      >
        {activeCustomer && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-3">
              <div>
                <TermLabel
                  size="xs"
                  label="Credit Sales"
                  explanation="Products sold on credit or udhaar."
                />
                <p className="mt-1 font-semibold text-navy-900 tabular-nums">
                  {formatINR(activeCustomer.totalCreditSales)}
                </p>
              </div>
              <div>
                <TermLabel
                  size="xs"
                  label="Payments Received"
                  explanation="Money already collected from customer."
                />
                <p className="mt-1 font-semibold text-teal-700 tabular-nums">
                  {formatINR(activeCustomer.totalRepayments)}
                </p>
              </div>
              <div>
                <TermLabel
                  size="xs"
                  label="Outstanding Balance"
                  explanation="Money the customer still needs to pay."
                />
                <p className="mt-1 font-bold text-rose-700 tabular-nums">
                  {formatINR(activeCustomer.outstanding)}
                </p>
              </div>
            </div>

            {activeCustomer.outstanding > 0 && (
              <form
                onSubmit={handleRecordRepayment}
                className="space-y-2.5 rounded-lg border border-slate-200 p-3"
              >
                <TermLabel
                  size="xs"
                  label="Payment Settlement / Partial Payment"
                  explanation="Record a full or partial payment received from this customer."
                />
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={activeCustomer.outstanding}
                    value={repayAmount}
                    onChange={(e) => setRepayAmount(e.target.value)}
                    placeholder="Amount received (₹)"
                    className="h-9 w-40 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={repayNote}
                    onChange={(e) => setRepayNote(e.target.value)}
                    placeholder="Payment Reference / Note (e.g. UPI Ref #102)"
                    className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                  />
                  <ReusableButton type="submit" size="sm" variant="accent">
                    Record Payment
                  </ReusableButton>
                </div>
              </form>
            )}

            <div>
              <TermLabel
                size="xs"
                label="Transaction History"
                explanation="A record of all money received and paid."
                className="mb-2"
              />
              <ReusableTable
                data={activeCustomer.transactions}
                columns={[
                  { key: 'date', header: 'Date' },
                  { key: 'type', header: 'Type' },
                  {
                    key: 'note',
                    header: (
                      <TermLabel
                        size="xs"
                        label="Payment Reference"
                        explanation="Transaction note or reference."
                      />
                    ),
                  },
                  {
                    key: 'amount',
                    header: 'Amount',
                    align: 'right',
                    render: (r) => (
                      <span
                        className={
                          r.amount < 0
                            ? 'font-semibold text-teal-700 tabular-nums'
                            : 'font-semibold text-navy-900 tabular-nums'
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
                <p className="font-semibold text-navy-900">
                  Correction History:
                </p>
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

      {/* Supplier Statement Modal */}
      <Modal
        isOpen={Boolean(activeSupplier)}
        onClose={() => setActiveSupplier(null)}
        title={
          activeSupplier ? `Supplier Statement — ${activeSupplier.name}` : ''
        }
        subtitle="A complete record of purchases, payments and returns."
        size="md"
        footer={
          activeSupplier && (
            <ReusableButton
              size="sm"
              variant="secondary"
              onClick={() => setActiveSupplier(null)}
            >
              Close
            </ReusableButton>
          )
        }
      >
        {activeSupplier && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-3">
              <div>
                <TermLabel
                  size="xs"
                  label="Purchase Amount"
                  explanation="Total value of products purchased."
                />
                <p className="mt-1 font-semibold text-navy-900 tabular-nums">
                  {formatINR(activeSupplier.totalPurchases)}
                </p>
              </div>
              <div>
                <TermLabel
                  size="xs"
                  label="Amount Paid"
                  explanation="Money already paid to supplier."
                />
                <p className="mt-1 font-semibold text-teal-700 tabular-nums">
                  {formatINR(
                    Math.max(
                      0,
                      activeSupplier.totalPurchases -
                        activeSupplier.outstandingBalance
                    )
                  )}
                </p>
              </div>
              <div>
                <TermLabel
                  size="xs"
                  label="Outstanding Payable"
                  explanation="Money still to be paid."
                />
                <p className="mt-1 font-bold text-rose-700 tabular-nums">
                  {formatINR(activeSupplier.outstandingBalance)}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <TermLabel
                size="xs"
                label="Payment Due Date"
                explanation="The date by which the supplier should be paid."
              />
              <p className="mt-1 font-medium text-navy-900">
                {activeSupplier.dueDate}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <TermLabel
                size="xs"
                label="Credit Note"
                explanation="A document showing an amount credited by the supplier, usually due to returned goods or an adjustment."
              />
              <p className="mt-1 text-xs text-slate-500">
                No supplier credit notes recorded for this period.
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Expense Modal */}
      <Modal
        isOpen={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title={editExpense ? 'Edit Expense' : 'Add Expense'}
        subtitle="Record money spent on running your business."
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
        <form
          id="exp-form"
          onSubmit={handleSaveExpense}
          className="space-y-3.5 text-sm"
        >
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Date
            </label>
            <input
              type="date"
              value={expForm.date}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, date: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <TermLabel
              size="xs"
              label="Expense Category"
              explanation="The type of expense, such as salary, rent or transport."
            />
            <select
              value={expForm.category}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, category: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <TermLabel
              size="xs"
              label="Expense Amount (₹)"
              explanation="The total money spent on this expense."
            />
            <input
              type="number"
              min={1}
              required
              value={expForm.amount}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, amount: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div>
            <TermLabel
              size="xs"
              label="Payment Method"
              explanation="How the expense was paid, such as cash, UPI or card."
            />
            <select
              value={expForm.paymentType}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, paymentType: e.target.value }))
              }
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Notes
            </label>
            <input
              type="text"
              value={expForm.notes}
              onChange={(e) =>
                setExpForm((p) => ({ ...p, notes: e.target.value }))
              }
              placeholder="Optional description or receipt reference"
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
        title="Confirm Cash Reconciliation & Day Closing?"
        message={`Expected closing cash is ${formatINR(expectedCash)} and actual closing cash is ${formatINR(closingForm.countedCash)} (Cash Variance: ${formatINR(cashVariance)}).`}
        confirmLabel="Save Closing"
      />
    </div>
  );
}
