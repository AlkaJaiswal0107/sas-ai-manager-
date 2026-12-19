import { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  MessageSquareWarning,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useAiAgent } from '@/app/AiAgentContext';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { formatINR } from '@/utils/formatters';

export function ApprovalsTab() {
  const { approvals, decideApproval } = useAiAgent();
  const [editTarget, setEditTarget] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState(null);

  const handleDecision = (approval, decision, editedPayload = null) => {
    const res = decideApproval({
      approvalId: approval.id,
      decision,
      note,
      editedPayload,
    });
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else {
      setFeedback({ type: 'success', text: res.executionNote });
    }
    setEditTarget(null);
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0" />
          <span>
            <strong>Mandatory Human-in-the-Loop Controls:</strong> Purchase Orders, price changes, bulk WhatsApp campaigns, marketing publications, and financial adjustments require explicit Owner/Manager approval.
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium ${
            feedback.type === 'error'
              ? 'border-danger-200 bg-danger-50 text-danger-800'
              : 'border-success-200 bg-success-50 text-success-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-4">
        {approvals.map((apr) => (
          <ReusableCard
            key={apr.id}
            title={apr.requestedAction}
            subtitle={`${apr.agentName} • ${apr.branchName} • Created ${apr.createdAt}`}
            actions={
              <StatusBadge
                tone={
                  apr.status === 'Approved'
                    ? 'success'
                    : apr.status === 'Rejected'
                      ? 'danger'
                      : 'warning'
                }
                dot
              >
                {apr.status}
              </StatusBadge>
            }
          >
            <div className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div>
                  <p className="text-slate-500">Supporting Evidence</p>
                  <p className="mt-0.5 font-medium text-navy-900">{apr.evidence}</p>
                </div>
                <div>
                  <p className="text-slate-500">Expected Impact</p>
                  <p className="mt-0.5 font-medium text-navy-900">{apr.expectedImpact}</p>
                </div>
                <div>
                  <p className="text-slate-500">Financial Amount</p>
                  <p className="mt-0.5 font-bold text-navy-950">
                    {apr.financialAmount > 0 ? formatINR(apr.financialAmount) : 'No direct spend'}
                  </p>
                </div>
              </div>

              {apr.decisionNote && (
                <p className="text-slate-600">
                  <strong>Decision Note:</strong> {apr.decisionNote}
                </p>
              )}

              {apr.status === 'Pending' && (
                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <ReusableButton
                    size="sm"
                    variant="ghost"
                    icon={MessageSquareWarning}
                    onClick={() => handleDecision(apr, 'Clarification Requested')}
                  >
                    Request Clarification
                  </ReusableButton>
                  {apr.payload?.qty && (
                    <ReusableButton
                      size="sm"
                      variant="secondary"
                      icon={Edit3}
                      onClick={() => {
                        setEditTarget(apr);
                        setEditQty(String(apr.payload.qty));
                      }}
                    >
                      Edit Draft
                    </ReusableButton>
                  )}
                  <ReusableButton
                    size="sm"
                    variant="secondary"
                    icon={XCircle}
                    onClick={() => handleDecision(apr, 'Rejected')}
                  >
                    Reject
                  </ReusableButton>
                  <ReusableButton
                    size="sm"
                    icon={CheckCircle2}
                    onClick={() => handleDecision(apr, 'Approved')}
                  >
                    Approve & Execute
                  </ReusableButton>
                </div>
              )}
            </div>
          </ReusableCard>
        ))}
      </div>

      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={`Edit PO Draft — ${editTarget?.id || ''}`}
      >
        {editTarget && (
          <div className="space-y-4 text-sm">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Order Quantity ({editTarget.payload?.productName})
              </label>
              <input
                type="number"
                min="1"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Approval Note</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Adjusted quantity before approving"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <ReusableButton variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </ReusableButton>
              <ReusableButton
                onClick={() => {
                  const q = Math.max(1, Number(editQty));
                  const rate = Number(editTarget.payload.rate || 0);
                  const subtotal = q * rate;
                  const tax = Math.round(subtotal * 0.05);
                  handleDecision(editTarget, 'Approved', {
                    ...editTarget.payload,
                    qty: q,
                    subtotal,
                    tax,
                    total: subtotal + tax,
                  });
                }}
              >
                Save & Approve PO
              </ReusableButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
