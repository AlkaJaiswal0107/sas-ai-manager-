import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Modal, ReusableButton } from '@/components/ui';
import { formatINR } from '@/utils/formatters';

/**
 * Return Workflow Modal linked to an original invoice with stock impact preview and mock manager approval.
 */
export function ReturnWorkflowModal({ invoice, isOpen, onClose, onConfirmReturn }) {
  const [returnQtys, setReturnQtys] = useState({});
  const [reason, setReason] = useState('');
  const [decision, setDecision] = useState('Adjust Udhaar / Credit');
  const [managerApproved, setManagerApproved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && invoice) {
      const initial = {};
      invoice.items.forEach((it) => {
        initial[it.productId] = it.qty;
      });
      setReturnQtys(initial);
      setReason('');
      setDecision('Adjust Udhaar / Credit');
      setManagerApproved(false);
      setError('');
    }
  }, [isOpen, invoice]);

  if (!invoice) return null;

  const totalReturnUnits = Object.values(returnQtys).reduce(
    (sum, q) => sum + Number(q || 0),
    0
  );

  const totalRefundValue = invoice.items.reduce(
    (sum, it) => sum + Number(returnQtys[it.productId] || 0) * it.price,
    0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (totalReturnUnits <= 0) {
      setError('Select at least 1 unit to return.');
      return;
    }
    if (!reason.trim()) {
      setError('Return reason is required.');
      return;
    }
    if (!managerApproved) {
      setError('Manager approval checkbox is required before posting a return.');
      return;
    }
    onConfirmReturn({
      invoiceId: invoice.id,
      returnQtys,
      reason: reason.trim(),
      decision,
      refundValue: totalRefundValue,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Process Return — ${invoice.id}`}
      subtitle={`Original bill: ${formatINR(invoice.total)} • Customer: ${invoice.customerName}`}
      size="lg"
      footer={
        <>
          <ReusableButton size="sm" variant="secondary" onClick={onClose}>
            Cancel
          </ReusableButton>
          <ReusableButton type="submit" form="return-form" size="sm" variant="danger">
            Approve & Post Return
          </ReusableButton>
        </>
      }
    >
      <form id="return-form" onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-slate-500">Product</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Billed Qty</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Return Qty</th>
                <th className="px-3 py-2 text-right font-semibold text-slate-500">Stock Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {invoice.items.map((it) => {
                const rQty = Number(returnQtys[it.productId] || 0);
                return (
                  <tr key={it.productId}>
                    <td className="px-3 py-2 font-medium text-navy-900">{it.name}</td>
                    <td className="px-3 py-2 text-right">{it.qty}</td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        max={it.qty}
                        value={rQty}
                        onChange={(e) =>
                          setReturnQtys((prev) => ({
                            ...prev,
                            [it.productId]: Math.min(
                              it.qty,
                              Math.max(0, Number(e.target.value))
                            ),
                          }))
                        }
                        className="h-7 w-16 rounded border border-slate-300 px-2 text-right text-xs"
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-teal-700">
                      +{rQty} unit{rQty === 1 ? '' : 's'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Return Reason *
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Damaged packaging / wrong item"
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Refund / Credit Decision
            </label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3 text-sm"
            >
              <option value="Adjust Udhaar / Credit">Adjust Udhaar / Credit</option>
              <option value="Cash Refund Label">Cash Refund Label</option>
              <option value="Store Exchange">Store Exchange</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs">
          <label className="flex items-center gap-2 font-medium text-amber-900 cursor-pointer">
            <input
              type="checkbox"
              checked={managerApproved}
              onChange={(e) => setManagerApproved(e.target.checked)}
              className="h-4 w-4 rounded border-amber-400 text-teal-600"
            />
            <ShieldCheck className="h-4 w-4 text-amber-700" />
            <span>Mock Manager Approval Confirmed (Owner / Manager)</span>
          </label>
          <span className="font-semibold text-navy-900">
            Return Value: {formatINR(totalRefundValue)}
          </span>
        </div>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </form>
    </Modal>
  );
}
