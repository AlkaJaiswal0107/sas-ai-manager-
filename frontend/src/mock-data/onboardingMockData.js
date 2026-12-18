export const CSV_PRODUCT_PREVIEW = [
  { row: 1, name: 'Basmati Rice 5kg', sku: 'GR-101', price: '₹540', stock: 24, valid: true, error: '' },
  { row: 2, name: 'Mustard Oil 1L', sku: 'GR-102', price: '₹165', stock: 40, valid: true, error: '' },
  { row: 3, name: 'Sugar 1kg', sku: '', price: '₹48', stock: -5, valid: false, error: 'Missing SKU; negative stock (-5)' },
  { row: 4, name: 'Full Cream Milk 1L', sku: 'DR-201', price: '₹68', stock: 60, valid: true, error: '' },
  { row: 5, name: 'Kaju Katli 500g', sku: 'SW-301', price: 'abc', stock: 12, valid: false, error: 'Invalid numeric price ("abc")' },
];

export const CSV_CUSTOMER_PREVIEW = [
  { row: 1, name: 'Amit Verma', phone: '9812011223', openingDue: '₹450', consent: 'Yes', valid: true, error: '' },
  { row: 2, name: 'Sunita Devi', phone: '9812099887', openingDue: '₹0', consent: 'Yes', valid: true, error: '' },
  { row: 3, name: 'Rohan', phone: '1234', openingDue: '₹1,200', consent: 'No', valid: false, error: 'Invalid 10-digit phone number' },
];
