export const MOCK_BUSINESSES = [
  {
    id: 'biz-1',
    name: 'Sharma General Store',
    category: 'General retail',
    plan: 'Pro',
    branches: [
      { id: 'all', name: 'All Branches' },
      { id: 'br-main', name: 'Main Branch (Ambala)' },
      { id: 'br-b', name: 'Branch B (Sector 7)' },
    ],
  },
  {
    id: 'biz-2',
    name: 'Bikaner Sweet House',
    category: 'Sweet shop',
    plan: 'Paid',
    branches: [
      { id: 'all', name: 'All Branches' },
      { id: 'br-sweet-1', name: 'Sadar Bazaar' },
    ],
  },
  {
    id: 'biz-3',
    name: 'Glamour Studio Salon',
    category: 'Salon',
    plan: 'Trial',
    branches: [
      { id: 'all', name: 'All Branches' },
      { id: 'br-salon-1', name: 'Model Town' },
    ],
  },
];

export const DATE_RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'month', label: 'This month' },
];

export const ROLE_PRESETS = [
  { value: 'owner', label: 'Owner' },
  { value: 'manager', label: 'Manager' },
  { value: 'cashier', label: 'Cashier (Branch A)' },
  { value: 'staff', label: 'Staff' },
  { value: 'family', label: 'Restricted Family' },
];
