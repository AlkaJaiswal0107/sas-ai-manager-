import { useState } from 'react';
import { Printer, Share2 } from 'lucide-react';
import { Modal, ReusableButton } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { formatINR } from '@/utils/formatters';

/**
 * Invoice Generation & Receipt Preview Modal with Print & Share Receipt UI.
 */
export function InvoicePreviewModal({ invoice, isOpen, onClose, shopName = 'Sharma General Store' }) {
  const [sharedNotice, setSharedNotice] = useState(false);

  if (!invoice) return null;

  const handleShare = () => {
    setSharedNotice(true);
    setTimeout(() => setSharedNotice(false), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Invoice ${invoice.id}`}
      subtitle={`${invoice.date} • ${invoice.time} • ${invoice.branch}`}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div>
            {sharedNotice && (
              <StatusBadge tone="success">
                Receipt share link copied (Demo)
              </StatusBadge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ReusableButton size="sm" variant="secondary" onClick={onClose}>
              Close
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="secondary"
              icon={Share2}
              onClick={handleShare}
            >
              Share Receipt
            </ReusableButton>
            <ReusableButton
              size="sm"
              variant="primary"
              icon={Printer}
              onClick={() => window.print()}
            >
              Print Preview
            </ReusableButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-sm">
        {/* Shop & Customer Header */}
        <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Shop Details
            </p>
            <p className="mt-1 font-semibold text-navy-900">{shopName}</p>
            <p className="text-xs text-slate-600">
              {invoice.branch} • GSTIN: 06ABCDE1234F1Z5
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Customer
            </p>
            <p className="mt-1 font-semibold text-navy-900">
              {invoice.customerName}
            </p>
            <p className="text-xs text-slate-600">{invoice.customerPhone}</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-slate-500">Item</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Qty</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Rate</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-2 font-medium text-navy-900">{item.name}</td>
                  <td className="px-3 py-2 text-right">{item.qty}</td>
                  <td className="px-3 py-2 text-right">{formatINR(item.price)}</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {formatINR(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Payment Split */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
            <p className="font-semibold text-slate-600 uppercase tracking-wider">
              Payment Label Breakdown
            </p>
            <p className="text-slate-700">
              Mode: <strong>{invoice.paymentLabel}</strong> (Record label only)
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {Object.entries(invoice.paymentSplit || {})
                .filter(([, v]) => v > 0)
                .map(([label, amount]) => (
                  <StatusBadge key={label} tone="primary">
                    {label}: {formatINR(amount)}
                  </StatusBadge>
                ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal (Taxable)</span>
              <span>{formatINR(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Discount</span>
              <span>-{formatINR(invoice.discount || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tax (GST)</span>
              <span>{formatINR(invoice.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-navy-950">
              <span>Final Total</span>
              <span>{formatINR(invoice.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
