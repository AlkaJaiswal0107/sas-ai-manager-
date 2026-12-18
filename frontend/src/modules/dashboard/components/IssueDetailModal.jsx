import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal, ReusableButton } from '@/components/ui';
import { StatusBadge } from '@/components/common';

/**
 * Modal for reviewing an open issue, recording a follow-up note, or marking resolved.
 */
export function IssueDetailModal({
  issue,
  isOpen,
  onClose,
  onFollowUp,
  onResolve,
}) {
  const [note, setNote] = useState('');

  if (!issue) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={issue.issue}
      subtitle={`${issue.source} • ${issue.branch} • Due: ${issue.dueDate}`}
      footer={
        <>
          <ReusableButton size="sm" variant="secondary" onClick={onClose}>
            Close
          </ReusableButton>
          {issue.status !== 'Resolved' && (
            <>
              <ReusableButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  onFollowUp(issue.id, note);
                  setNote('');
                }}
              >
                Save Follow-up
              </ReusableButton>
              <ReusableButton
                size="sm"
                variant="accent"
                icon={CheckCircle2}
                onClick={() => {
                  onResolve(issue.id);
                  setNote('');
                }}
              >
                Mark Resolved
              </ReusableButton>
            </>
          )}
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={issue.priority === 'High' ? 'danger' : 'info'}>
            {issue.priority} Priority
          </StatusBadge>
          <StatusBadge
            tone={
              issue.status === 'Resolved'
                ? 'success'
                : issue.status === 'Follow-up Sent'
                ? 'warning'
                : 'neutral'
            }
            dot
          >
            {issue.status}
          </StatusBadge>
          <span className="text-xs text-slate-500">
            Assigned: <strong>{issue.assignedTo}</strong>
          </span>
        </div>

        <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
          {issue.detail}
        </p>

        {issue.lastNote && (
          <p className="text-xs text-teal-700">
            <strong>Last follow-up note:</strong> {issue.lastNote}
          </p>
        )}

        {issue.status !== 'Resolved' && (
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Follow-up Note (optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Called supplier, delivery expected by 4 PM"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
