export const INITIAL_PURCHASE_ORDERS = [
  {
    id: 'PO-104',
    supplierId: 'SUP-01',
    supplierName: 'Ambala Agro Distributors',
    date: '2026-12-16',
    dueDate: '2026-12-24',
    approvalState: 'Approved',
    receiptStatus: 'Partial',
    subtotal: 12000,
    tax: 600,
    total: 12600,
    items: [
      {
        productId: 'PRD-103',
        name: 'Basmati Rice 5kg',
        orderedQty: 20,
        receivedQty: 12,
        damagedQty: 0,
        rate: 460,
      },
      {
        productId: 'PRD-104',
        name: 'Mustard Oil 1L',
        orderedQty: 20,
        receivedQty: 10,
        damagedQty: 1,
        rate: 138,
      },
    ],
  },
  {
    id: 'PO-105',
    supplierId: 'SUP-02',
    supplierName: 'Haryana Dairy Co-op',
    date: '2026-12-18',
    dueDate: '2026-12-20',
    approvalState: 'Pending Approval',
    receiptStatus: 'Pending',
    subtotal: 4800,
    tax: 0,
    total: 4800,
    items: [
      {
        productId: 'PRD-102',
        name: 'Full Cream Milk 1L',
        orderedQty: 100,
        receivedQty: 0,
        damagedQty: 0,
        rate: 48,
      },
    ],
  },
];

export const INITIAL_SUPPLIER_INVOICES = [
  {
    id: 'SINV-301',
    poId: 'PO-104',
    supplierName: 'Ambala Agro Distributors',
    date: '2026-12-16',
    dueDate: '2026-12-24',
    amount: 12600,
    paid: 5000,
    status: 'Part-Settled',
  },
  {
    id: 'SINV-302',
    poId: 'PO-103',
    supplierName: 'Shree Ganesh FMCG',
    date: '2026-12-10',
    dueDate: '2026-12-18',
    amount: 8400,
    paid: 8400,
    status: 'Settled',
  },
];

export const INITIAL_PURCHASE_RETURNS = [
  {
    id: 'PRET-01',
    poId: 'PO-104',
    supplierName: 'Ambala Agro Distributors',
    productName: 'Mustard Oil 1L',
    qty: 1,
    reason: 'Leaking cap on arrival',
    date: '2026-12-17',
    creditNote: '₹138',
  },
];
