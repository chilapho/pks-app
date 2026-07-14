import { SurfaceCard } from '../SurfaceCard/SurfaceCard.tsx';
import { Button } from '../Button/Button.tsx';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <SurfaceCard className="modal-card">
        <div className="modal-header">
          <AlertTriangle className="w-8 h-8" />
          <h3 className="modal-title">{title}</h3>
        </div>
        <p className="modal-text">{message}</p>
        <div className="modal-actions">
          <Button onClick={onCancel} variant="neutral" className="px-6 py-2.5">
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} variant="primary" className="px-6 py-2.5">
            {confirmLabel}
          </Button>
        </div>
      </SurfaceCard>
    </div>
  );
}
