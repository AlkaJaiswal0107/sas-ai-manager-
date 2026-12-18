export const DASHBOARD_DATE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Range' },
];

const DATE_MULTIPLIER = {
  today: 1,
  yesterday: 0.92,
  '7d': 6.4,
  '30d': 26.5,
  month: 18.2,
  custom: 4.5,
};

const BUSINESS_BASE = {
  'biz-1': {
    name: 'Sharma General Store',
    branches: [
      { id: 'br-main', name: 'Main Branch', sales: 15000, orders: 50, expenses: 1800, avgBill: 300 },
      { id: 'br-b', name: 'Branch B', sales: 10000, orders: 35, expenses: 1200, avgBill: 286 },
    ],
    dues: 4200,
    lowStock: 5,
    pendingTasks: 3,
    estMarginPct: 22.4,
  },
  'biz-2': {
    name: 'Bikaner Sweet House',
    branches: [
      { id: 'br-main', name: 'Main Branch', sales: 24000, orders: 72, expenses: 4200, avgBill: 333 },
      { id: 'br-b', name: 'Branch B', sales: 14500, orders: 44, expenses: 2600, avgBill: 330 },
    ],
    dues: 1850,
    lowStock: 4,
    pendingTasks: 2,
    estMarginPct: 31.0,
  },
  'biz-3': {
    name: 'Glamour Studio Salon',
    branches: [
      { id: 'br-main', name: 'Main Branch', sales: 12500, orders: 22, expenses: 1900, avgBill: 568 },
      { id: 'br-b', name: 'Branch B', sales: 7500, orders: 14, expenses: 1100, avgBill: 536 },
    ],
    dues: 900,
    lowStock: 2,
    pendingTasks: 4,
    estMarginPct: 44.5,
  },
};

/**
 * Generates deterministic demo dashboard metrics for the selected business, branch, and date range.
 */
export function getDashboardSnapshot({ businessId = 'biz-1', branchId = 'all', dateRange = 'today' }) {
  const base = BUSINESS_BASE[businessId] || BUSINESS_BASE['biz-1'];
  const mult = DATE_MULTIPLIER[dateRange] ?? 1;

  const activeBranches =
    branchId === 'all'
      ? base.branches
      : base.branches.filter((b) => b.id === branchId || (branchId === 'br-sweet-1' && b.id === 'br-main') || (branchId === 'br-salon-1' && b.id === 'br-main'));

  const branchesToUse = activeBranches.length ? activeBranches : base.branches;

  const branchRows = branchesToUse.map((b) => ({
    id: b.id,
    branch: b.name,
    sales: Math.round(b.sales * mult),
    orders: Math.max(1, Math.round(b.orders * mult)),
    expenses: Math.round(b.expenses * mult),
  }));

  const totalSales = branchRows.reduce((s, r) => s + r.sales, 0);
  const totalOrders = branchRows.reduce((s, r) => s + r.orders, 0);
  const totalExpenses = branchRows.reduce((s, r) => s + r.expenses, 0);
  const avgBill = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;

  const branchRatio = branchId === 'all' ? 1 : 0.58;
  const customerDues = Math.round(base.dues * branchRatio);
  const lowStockCount = Math.max(1, Math.round(base.lowStock * branchRatio));
  const pendingTasksCount = Math.max(1, Math.round(base.pendingTasks * branchRatio));

  const trendLabels =
    dateRange === 'today' || dateRange === 'yesterday'
      ? ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM', '7 PM', '9 PM']
      : dateRange === '7d'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];

  const weights =
    trendLabels.length === 7
      ? [0.09, 0.14, 0.16, 0.12, 0.17, 0.19, 0.13]
      : [0.22, 0.27, 0.24, 0.27];

  const salesTrend = trendLabels.map((label, idx) => {
    const w = weights[idx] || 0.2;
    const slotSales = Math.round(totalSales * w);
    const slotExpenses = Math.round(totalExpenses * w * (0.9 + (idx % 2) * 0.2));
    const slotOrders = Math.max(1, Math.round(totalOrders * w));
    return {
      label,
      sales: slotSales,
      expenses: slotExpenses,
      orders: slotOrders,
    };
  });

  const allBranchComparison = base.branches.map((b) => ({
    branch: b.name,
    sales: Math.round(b.sales * mult),
    expenses: Math.round(b.expenses * mult),
    orders: Math.max(1, Math.round(b.orders * mult)),
  }));

  return {
    businessName: base.name,
    kpis: {
      totalSales,
      totalOrders,
      avgBill,
      totalExpenses,
      customerDues,
      lowStockCount,
      pendingTasksCount,
      estMarginPct: base.estMarginPct,
      estMarginValue: Math.round((totalSales * base.estMarginPct) / 100),
    },
    branchRows,
    allBranchComparison,
    salesTrend,
  };
}

export const INITIAL_OPEN_ISSUES = [
  {
    id: 'ISS-01',
    issue: 'Low Milk Stock',
    priority: 'High',
    source: 'Inventory',
    actionLabel: 'Review',
    status: 'Open',
    branch: 'Main Branch',
    detail: 'Full Cream Milk 1L stock dropped to 4 units (reorder threshold: 15 units).',
    assignedTo: 'Ramesh (Storekeeper)',
    dueDate: 'Today, 6:00 PM',
  },
  {
    id: 'ISS-02',
    issue: 'Late Delivery',
    priority: 'High',
    source: 'Purchases',
    actionLabel: 'Follow Up',
    status: 'Open',
    branch: 'Branch B',
    detail: 'PO-104 from Ambala Distributors missed the 11:00 AM delivery window.',
    assignedTo: 'Suresh (Purchase Lead)',
    dueDate: 'Today, 4:00 PM',
  },
  {
    id: 'ISS-03',
    issue: 'Overdue Balance',
    priority: 'Normal',
    source: 'Finance',
    actionLabel: 'Remind',
    status: 'Open',
    branch: 'Main Branch',
    detail: '3 customer udhaar accounts are overdue by more than 14 days (total ₹2,450).',
    assignedTo: 'Owner / Cashier',
    dueDate: 'Tomorrow',
  },
];

export const MOCK_SALES_RECORDS = [
  { id: 'INV-1042', time: '12:40 PM', branch: 'Main Branch', customer: 'Amit Verma', tender: 'Cash', amount: 640 },
  { id: 'INV-1041', time: '12:15 PM', branch: 'Branch B', customer: 'Sunita Devi', tender: 'UPI', amount: 420 },
  { id: 'INV-1040', time: '11:50 AM', branch: 'Main Branch', customer: 'Walk-in', tender: 'Credit', amount: 300 },
  { id: 'INV-1039', time: '11:10 AM', branch: 'Main Branch', customer: 'Rohan Gupta', tender: 'Mixed', amount: 1180 },
  { id: 'INV-1038', time: '10:35 AM', branch: 'Branch B', customer: 'Neha Sharma', tender: 'Card', amount: 890 },
];

export const MOCK_CUSTOMER_DUES = [
  { id: 'DUE-01', customer: 'Amit Verma', phone: '98120 11223', branch: 'Main Branch', ageing: '18 days', dueAmount: 1450 },
  { id: 'DUE-02', customer: 'Rohan Gupta', phone: '98765 33412', branch: 'Main Branch', ageing: '15 days', dueAmount: 1000 },
  { id: 'DUE-03', customer: 'Kiran Pal', phone: '94160 88210', branch: 'Branch B', ageing: '9 days', dueAmount: 950 },
  { id: 'DUE-04', customer: 'Mohit Garg', phone: '98960 44100', branch: 'Main Branch', ageing: '4 days', dueAmount: 800 },
];

export const MOCK_LOW_STOCK_ALERTS = [
  { id: 'SKU-01', item: 'Full Cream Milk 1L', branch: 'Main Branch', current: 4, minLevel: 15, suggestedReorder: 30 },
  { id: 'SKU-02', item: 'Brown Bread 400g', branch: 'Main Branch', current: 3, minLevel: 10, suggestedReorder: 20 },
  { id: 'SKU-03', item: 'Basmati Rice 5kg', branch: 'Branch B', current: 2, minLevel: 8, suggestedReorder: 15 },
  { id: 'SKU-04', item: 'Mustard Oil 1L', branch: 'Main Branch', current: 5, minLevel: 12, suggestedReorder: 24 },
  { id: 'SKU-05', item: 'Desi Ghee 500ml', branch: 'Branch B', current: 2, minLevel: 6, suggestedReorder: 12 },
];

export const MOCK_PENDING_TASKS = [
  { id: 'TSK-01', task: 'Verify morning milk crate receipt', assignee: 'Ramesh', branch: 'Main Branch', due: 'Today, 5:00 PM', status: 'Pending' },
  { id: 'TSK-02', task: 'Follow up with Ambala Distributors (PO-104)', assignee: 'Suresh', branch: 'Branch B', due: 'Today, 4:00 PM', status: 'Overdue' },
  { id: 'TSK-03', task: 'Send consent-based udhaar reminders', assignee: 'Cashier A', branch: 'Main Branch', due: 'Tomorrow', status: 'Pending' },
];
