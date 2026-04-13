import { Modal, Button } from '@/components/ui';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isSubmitting?: boolean;
  taskTitle?: string;
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting = false,
  taskTitle,
}: DeleteConfirmModalProps) {
  async function handleConfirm() {
    await onConfirm();
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete task"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirm} isLoading={isSubmitting}>
            Delete
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-400 font-body leading-relaxed">
        Are you sure you want to delete{' '}
        {taskTitle ? (
          <span className="font-semibold text-slate-200">"{taskTitle}"</span>
        ) : (
          'this task'
        )}
        ? This action cannot be undone.
      </p>
    </Modal>
  );
}
