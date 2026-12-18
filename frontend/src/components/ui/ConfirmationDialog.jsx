import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { ReusableButton } from './ReusableButton';

/**
 * Confirmation prompt built on top of Modal for destructive or approval actions.
 */
export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <ReusableButton
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </ReusableButton>
          <ReusableButton
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </ReusableButton>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={
            variant === 'danger'
              ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600'
              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600'
          }
        >
          <AlertTriangle className="h-4 w-4" />
        </div>
        <p className="text-sm leading-relaxed text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
