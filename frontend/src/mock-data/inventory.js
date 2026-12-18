export const INITIAL_STOCK_MOVEMENTS = [
  {
    id: 'MOV-01',
    date: '2026-12-18 11:30',
    productName: 'Sugar 1kg',
    type: 'POS Sale',
    branch: 'Main Branch',
    change: -3,
    balanceAfter: 10,
    reference: 'INV-001',
  },
  {
    id: 'MOV-02',
    date: '2026-12-17 15:10',
    productName: 'Basmati Rice 5kg',
    type: 'Goods Receipt',
    branch: 'Main Branch',
    change: 12,
    balanceAfter: 24,
    reference: 'PO-104',
  },
  {
    id: 'MOV-03',
    date: '2026-12-16 18:20',
    productName: 'Mustard Oil 1L',
    type: 'Sales Return',
    branch: 'Main Branch',
    change: 2,
    balanceAfter: 6,
    reference: 'INV-004',
  },
];

export const INITIAL_BATCHES = [
  {
    id: 'BAT-01',
    productName: 'Full Cream Milk 1L',
    batchNo: 'MLK-18DEC',
    qty: 5,
    expiryDate: '2026-12-20',
    status: 'Expiring Soon',
  },
  {
    id: 'BAT-02',
    productName: 'Kaju Katli 500g',
    batchNo: 'SW-15DEC',
    qty: 14,
    expiryDate: '2026-12-28',
    status: 'Active',
  },
  {
    id: 'BAT-03',
    productName: 'Basmati Rice 5kg',
    batchNo: 'RIC-NOV26',
    qty: 24,
    expiryDate: '2027-11-30',
    status: 'Active',
  },
];

export const INITIAL_WASTAGE_RECORDS = [
  {
    id: 'WST-01',
    date: '2026-12-17',
    productName: 'Full Cream Milk 1L',
    qty: 2,
    reason: 'Spoilage / Torn pouch',
    costImpact: 96,
  },
  {
    id: 'WST-02',
    date: '2026-12-15',
    productName: 'Kaju Katli 500g',
    qty: 1,
    reason: 'Expired shelf batch',
    costImpact: 340,
  },
];
