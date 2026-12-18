export const CATEGORY_DEFINITIONS = [
  {
    id: 'general-retail',
    name: 'General Retail',
    tagline: 'Packs, units, barcodes, batches, expiry & reorder suggestions',
    configNote: 'Standard GST/Non-GST retail with batch & expiry tracking enabled.',
  },
  {
    id: 'sweet-shop',
    name: 'Sweet Shop',
    tagline: 'Recipes, ingredient costs, production batches, yield & festival demand',
    configNote: 'Batch production deducts ingredients once and updates finished goods.',
  },
  {
    id: 'dairy',
    name: 'Dairy',
    tagline: 'Milk collection, fat/SNF quality costing & daily delivery reconciliation',
    configNote: 'Configurable fat/SNF rate formula; no external weighing hardware.',
  },
  {
    id: 'salon',
    name: 'Salon',
    tagline: 'Service menu, bookings, staff assignment & completed-only commissions',
    configNote: 'Commissions calculate only on Completed appointments.',
  },
  {
    id: 'liquor-retail',
    name: 'Liquor Retail',
    tagline: 'Brand & bottle counts, variance & configurable sales/delivery restrictions',
    configNote: 'Restricted promotions & delivery disabled by default pending local approval.',
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    tagline: 'Menu, recipe cost per serving, KOT dispatch & single ingredient deduction',
    configNote: 'Idempotent KOT deduction prevents double-deducting on retry.',
  },
  {
    id: 'clothing-store',
    name: 'Clothing Store',
    tagline: 'Style, size & colour matrix, exchanges, returns, size gaps & markdown approvals',
    configNote: 'Branch transfers and markdowns require manager approval.',
  },
  {
    id: 'medical-store',
    name: 'Medical Store',
    tagline: 'Batch/expiry alerts, prescription checks & blocked restricted actions',
    configNote: 'No clinical advice or autonomous substitution; staff sign-off required.',
  },
];

// Sweet Shop initial data
export const INITIAL_SWEET_INGREDIENTS = [
  { id: 'ING-01', name: 'Cashew (Kaju)', unit: 'kg', stock: 25, unitCost: 780 },
  { id: 'ING-02', name: 'Sugar', unit: 'kg', stock: 50, unitCost: 44 },
  { id: 'ING-03', name: 'Pure Ghee', unit: 'kg', stock: 18, unitCost: 580 },
  { id: 'ING-04', name: 'Khoya / Mawa', unit: 'kg', stock: 20, unitCost: 320 },
];

export const INITIAL_SWEET_RECIPES = [
  {
    id: 'RCP-01',
    sweetName: 'Kaju Katli',
    expectedYieldKg: 10,
    shelfLifeDays: 12,
    finishedStockKg: 8,
    festivalDemandKg: 25,
    suggestedDailyKg: 15,
    ingredients: [
      { ingredientId: 'ING-01', name: 'Cashew (Kaju)', qtyPerBatch: 6, unitCost: 780 },
      { ingredientId: 'ING-02', name: 'Sugar', qtyPerBatch: 4, unitCost: 44 },
      { ingredientId: 'ING-03', name: 'Pure Ghee', qtyPerBatch: 0.5, unitCost: 580 },
    ],
  },
  {
    id: 'RCP-02',
    sweetName: 'Gulab Jamun',
    expectedYieldKg: 12,
    shelfLifeDays: 5,
    finishedStockKg: 10,
    festivalDemandKg: 30,
    suggestedDailyKg: 18,
    ingredients: [
      { ingredientId: 'ING-04', name: 'Khoya / Mawa', qtyPerBatch: 6, unitCost: 320 },
      { ingredientId: 'ING-02', name: 'Sugar', qtyPerBatch: 5, unitCost: 44 },
      { ingredientId: 'ING-03', name: 'Pure Ghee', qtyPerBatch: 2, unitCost: 580 },
    ],
  },
];

// Dairy initial data
export const INITIAL_DAIRY_COLLECTIONS = [
  { id: 'DRY-01', date: '2026-12-18', supplier: 'Kisan Milk Co-op', litres: 120, fat: 6.2, snf: 8.8 },
  { id: 'DRY-02', date: '2026-12-18', supplier: 'Suresh Dairy Farm', litres: 85, fat: 5.5, snf: 8.4 },
];

export const INITIAL_DAIRY_DELIVERIES = [
  { id: 'DLV-01', customer: 'Amit Verma', route: 'Sadar Bazaar', plannedL: 2, deliveredL: 2, missedL: 0, returnedL: 0, spoiledL: 0 },
  { id: 'DLV-02', customer: 'Sunita Devi', route: 'Model Town', plannedL: 3, deliveredL: 2.5, missedL: 0.5, returnedL: 0, spoiledL: 0 },
  { id: 'DLV-03', customer: 'Sector 7 Hostel', route: 'Sector 7', plannedL: 20, deliveredL: 18, missedL: 0, returnedL: 1, spoiledL: 1 },
];

// Salon initial data
export const INITIAL_SALON_SERVICES = [
  { id: 'SRV-01', name: 'Haircut & Styling', price: 350, commissionPct: 20 },
  { id: 'SRV-02', name: 'Facial & Cleanup', price: 1200, commissionPct: 15 },
  { id: 'SRV-03', name: 'Hair Spa', price: 900, commissionPct: 18 },
];

export const INITIAL_SALON_APPOINTMENTS = [
  {
    id: 'APT-01',
    customer: 'Neha Sharma',
    serviceId: 'SRV-02',
    serviceName: 'Facial & Cleanup',
    price: 1200,
    commissionPct: 15,
    staff: 'Meera Kapoor',
    slot: 'Today, 3:00 PM',
    status: 'Completed',
    commissionReviewed: false,
  },
  {
    id: 'APT-02',
    customer: 'Riya Malhotra',
    serviceId: 'SRV-01',
    serviceName: 'Haircut & Styling',
    price: 350,
    commissionPct: 20,
    staff: 'Pooja Verma',
    slot: 'Today, 4:30 PM',
    status: 'Scheduled',
    commissionReviewed: false,
  },
  {
    id: 'APT-03',
    customer: 'Kiran Pal',
    serviceId: 'SRV-03',
    serviceName: 'Hair Spa',
    price: 900,
    commissionPct: 18,
    staff: 'Meera Kapoor',
    slot: 'Today, 1:00 PM',
    status: 'Cancelled',
    commissionReviewed: false,
  },
];

// Liquor Retail initial data
export const INITIAL_LIQUOR_STOCK = [
  { id: 'LIQ-01', brand: 'Royal Heritage Reserve', variant: 'Whisky', packSize: '750 ml', systemBottles: 48, countedBottles: 47 },
  { id: 'LIQ-02', brand: 'Golden Valley Craft', variant: 'Beer', packSize: '650 ml', systemBottles: 96, countedBottles: 96 },
  { id: 'LIQ-03', brand: 'Himalayan Classic', variant: 'Rum', packSize: '750 ml', systemBottles: 30, countedBottles: 30 },
];

// Restaurant initial data
export const INITIAL_RESTAURANT_MENU = [
  {
    id: 'MNU-01',
    name: 'Paneer Butter Masala',
    price: 260,
    ingredients: [
      { name: 'Paneer (g)', qty: 200, unitCost: 0.4 },
      { name: 'Butter & Cream (g)', qty: 60, unitCost: 0.5 },
      { name: 'Tomato Gravy (g)', qty: 150, unitCost: 0.1 },
    ],
  },
  {
    id: 'MNU-02',
    name: 'Dal Tadka',
    price: 180,
    ingredients: [
      { name: 'Yellow Lentils (g)', qty: 150, unitCost: 0.14 },
      { name: 'Ghee & Spices (g)', qty: 30, unitCost: 0.6 },
    ],
  },
];

export const INITIAL_KITCHEN_ORDERS = [
  {
    id: 'KOT-201',
    tableOrType: 'Table 4',
    itemsSummary: 'Paneer Butter Masala (2)',
    itemId: 'MNU-01',
    qty: 2,
    status: 'Preparing',
    ingredientsDeducted: false,
    substitutionNote: '',
  },
  {
    id: 'KOT-202',
    tableOrType: 'Takeaway',
    itemsSummary: 'Dal Tadka (1)',
    itemId: 'MNU-02',
    qty: 1,
    status: 'Dispatched',
    ingredientsDeducted: true,
    substitutionNote: 'Low spice requested',
  },
];

// Clothing Store initial data
export const INITIAL_CLOTHING_STOCK = [
  {
    id: 'CLT-01',
    style: 'Cotton Kurta Classic',
    season: 'Winter / Festive',
    colour: 'Navy Blue',
    sizes: { S: 4, M: 0, L: 8, XL: 6 },
    price: 1299,
    deadStock: false,
  },
  {
    id: 'CLT-02',
    style: 'Denim Jacket Slim',
    season: 'Winter',
    colour: 'Charcoal',
    sizes: { S: 2, M: 5, L: 0, XL: 1 },
    price: 2499,
    deadStock: false,
  },
  {
    id: 'CLT-03',
    style: 'Linen Summer Shirt',
    season: 'Summer (Off-Season)',
    colour: 'Ivory',
    sizes: { S: 10, M: 12, L: 9, XL: 7 },
    price: 1499,
    deadStock: true,
  },
];

// Medical Store initial data
export const INITIAL_MEDICINES = [
  {
    id: 'MED-01',
    name: 'Amoxicillin 500mg Strip',
    batchNo: 'AMX-24B',
    expiryDate: '2027-01-10',
    nearExpiry: true,
    stock: 28,
    purchaseRef: 'PO-M12',
    prescriptionRequired: true,
    rxVerified: false,
    authorisedReviewer: 'Pending Pharmacist Sign-off',
  },
  {
    id: 'MED-02',
    name: 'Paracetamol 650mg Strip',
    batchNo: 'PCM-91A',
    expiryDate: '2027-11-30',
    nearExpiry: false,
    stock: 110,
    purchaseRef: 'PO-M08',
    prescriptionRequired: false,
    rxVerified: true,
    authorisedReviewer: 'OTC Allowed',
  },
  {
    id: 'MED-03',
    name: 'Azithromycin 250mg Strip',
    batchNo: 'AZT-11C',
    expiryDate: '2026-12-30',
    nearExpiry: true,
    stock: 12,
    purchaseRef: 'PO-M05',
    prescriptionRequired: true,
    rxVerified: true,
    authorisedReviewer: 'Dr. Anil Verma (Verified)',
  },
];
