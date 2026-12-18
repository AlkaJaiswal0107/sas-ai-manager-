import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { INITIAL_INVOICES } from '@/mock-data/invoices';
import { INITIAL_PRODUCTS } from '@/mock-data/products';
import { INITIAL_PURCHASE_ORDERS } from '@/mock-data/purchases';
import { INITIAL_SUPPLIERS } from '@/mock-data/suppliers';
import {
  INITIAL_CUSTOMER_LEDGER,
  INITIAL_DAY_CLOSING_HISTORY,
} from '@/mock-data/finance';
import { INITIAL_EXPENSES } from '@/mock-data/expenses';
import { PageHeader, StatusBadge } from '@/components/common';
import { FilterDropdown, ReusableButton, ReusableCard } from '@/components/ui';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

const REPORT_TYPES = [
  { id: 'sales', label: 'Sales Reports' },
  { id: 'productSales', label: 'Product Sales' },
  { id: 'valuation', label: 'Inventory Valuation' },
  { id: 'lowStock', label: 'Low-Stock Report' },
  { id: 'purchases', label: 'Purchase Report' },
  { id: 'supplierDues', label: 'Supplier Dues' },
  { id: 'customerDues', label: 'Customer Dues' },
  { id: 'expenses', label: 'Expense Report' },
  { id: 'dayClosing', label: 'Day Closing Report' },
];

export default function ReportsPage() {
  const {
    branches,
    selectedBranchId,
    setSelectedBranchId,
    dateRange,
    setDateRange,
    dateRangeOptions,
  } = useWorkspace();

  const [reportType, setReportType] = useState('sales');
  const [exportMsg, setExportMsg] = useState('');

  const { columns, rows } = useMemo(() => {
    switch (reportType) {
      case 'sales':
        return {
          columns: [
            { key: 'id', header: 'Invoice #' },
            { key: 'date', header: 'Date' },
            { key: 'branch', header: 'Branch' },
            { key: 'paymentLabel', header: 'Payment' },
            { key: 'total', header: 'Total', align: 'right', render: (r) => formatINR(r.total) },
            { key: 'status', header: 'Status' },
          ],
          rows: INITIAL_INVOICES,
        };
      case 'productSales':
        return {
          columns: [
            { key: 'name', header: 'Product' },
            { key: 'category', header: 'Category' },
            { key: 'sellingPrice', header: 'Selling Price', align: 'right', render: (r) => formatINR(r.sellingPrice) },
            { key: 'velocity', header: 'Movement' },
          ],
          rows: INITIAL_PRODUCTS,
        };
      case 'valuation':
        return {
          columns: [
            { key: 'name', header: 'Product' },
            { key: 'stock', header: 'Stock', align: 'right' },
            { key: 'purchaseCost', header: 'Unit Cost', align: 'right', render: (r) => formatINR(r.purchaseCost) },
            {
              key: 'val',
              header: 'Stock Value',
              align: 'right',
              render: (r) => formatINR(r.stock * r.purchaseCost),
            },
          ],
          rows: INITIAL_PRODUCTS,
        };
      case 'lowStock':
        return {
          columns: [
            { key: 'name', header: 'Product' },
            { key: 'stock', header: 'Available', align: 'right' },
            { key: 'minStock', header: 'Min Level', align: 'right' },
            { key: 'status', header: 'Status' },
          ],
          rows: INITIAL_PRODUCTS.filter((p) => p.stock <= p.minStock),
        };
      case 'purchases':
        return {
          columns: [
            { key: 'id', header: 'PO #' },
            { key: 'supplierName', header: 'Supplier' },
            { key: 'date', header: 'Date' },
            { key: 'receiptStatus', header: 'Receipt' },
            { key: 'total', header: 'Total', align: 'right', render: (r) => formatINR(r.total) },
          ],
          rows: INITIAL_PURCHASE_ORDERS,
        };
      case 'supplierDues':
        return {
          columns: [
            { key: 'name', header: 'Supplier' },
            { key: 'phone', header: 'Phone' },
            { key: 'dueDate', header: 'Due Date' },
            { key: 'outstandingBalance', header: 'Due', align: 'right', render: (r) => formatINR(r.outstandingBalance) },
          ],
          rows: INITIAL_SUPPLIERS,
        };
      case 'customerDues':
        return {
          columns: [
            { key: 'name', header: 'Customer' },
            { key: 'phone', header: 'Phone' },
            { key: 'ageing', header: 'Ageing' },
            { key: 'outstanding', header: 'Due', align: 'right', render: (r) => formatINR(r.outstanding) },
          ],
          rows: INITIAL_CUSTOMER_LEDGER,
        };
      case 'expenses':
        return {
          columns: [
            { key: 'date', header: 'Date' },
            { key: 'category', header: 'Category' },
            { key: 'paymentType', header: 'Payment' },
            { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatINR(r.amount) },
          ],
          rows: INITIAL_EXPENSES,
        };
      case 'dayClosing':
      default:
        return {
          columns: [
            { key: 'date', header: 'Date' },
            { key: 'branch', header: 'Branch' },
            { key: 'expectedCash', header: 'Expected', align: 'right', render: (r) => formatINR(r.expectedCash) },
            { key: 'countedCash', header: 'Counted', align: 'right', render: (r) => formatINR(r.countedCash) },
            { key: 'status', header: 'Status' },
          ],
          rows: INITIAL_DAY_CLOSING_HISTORY,
        };
    }
  }, [reportType]);

  const handleExportCsv = () => {
    const headers = columns.map((c) => c.header);
    const csvRows = [
      headers.join(','),
      ...rows.map((r) =>
        columns
          .map((c) => {
            const val = r[c.key] ?? '';
            return `"${String(val).replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${reportType}-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportMsg('CSV exported');
    setTimeout(() => setExportMsg(''), 2500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Exports"
        subtitle="Operational reports across sales, inventory, purchases, dues, expenses, and day closing."
        actions={
          <div className="flex items-center gap-2">
            {exportMsg && <StatusBadge tone="success">{exportMsg}</StatusBadge>}
            <ReusableButton size="sm" variant="primary" icon={Download} onClick={handleExportCsv}>
              Export CSV
            </ReusableButton>
          </div>
        }
      />

      <ReusableCard padding="sm">
        <div className="flex flex-wrap items-center gap-3">
          <FilterDropdown
            label="Report"
            value={reportType}
            onChange={setReportType}
            options={REPORT_TYPES.map((r) => ({ value: r.id, label: r.label }))}
          />
          <FilterDropdown
            label="Branch"
            value={selectedBranchId}
            onChange={setSelectedBranchId}
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />
          <FilterDropdown
            label="Period"
            value={dateRange}
            onChange={setDateRange}
            options={dateRangeOptions}
          />
        </div>
      </ReusableCard>

      <ReusableCard
        title={REPORT_TYPES.find((r) => r.id === reportType)?.label}
        padding="none"
      >
        <div className="p-4">
          <ReusableTable columns={columns} data={rows} />
        </div>
      </ReusableCard>
    </div>
  );
}
