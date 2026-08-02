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
          <AlertTriangle className="modal-header-icon" />
          <h3 className="modal-title">{title}</h3>
        </div>
        <p className="modal-text">{message}</p>
        <div className="modal-actions">
          <Button onClick={onCancel} variant="neutral" className="modal-btn">
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} variant="primary" className="modal-btn">
            {confirmLabel}
          </Button>
        </div>
      </SurfaceCard>
    </div>
  );
}
