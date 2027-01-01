import Button from '../../../components/ui/Button';
import ModalShell from './ModalShell';

/**
 * confirmation shape: { title, message, confirmLabel, tone: 'disable' | 'enable' }
 */
export default function ConfirmationModal({ confirmation, isSaving = false, onCancel, onConfirm }) {
  if (!confirmation) return null;

  const { title, message, confirmLabel, tone } = confirmation;
  const isDisable = tone === 'disable';

  return (
    <ModalShell title={title} onClose={isSaving ? undefined : onCancel}>
      <p className="text-sm text-secondary">{message}</p>

      <div className="mt-5 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant={isDisable ? 'danger' : 'primary'}
          loading={isSaving}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </ModalShell>
  );
}
