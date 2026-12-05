// src/components/ModalConfirmacion.tsx
import React, { useId } from 'react';
import { createPortal } from 'react-dom';
import { ModalOverlay } from '../ui/ModalOverlay';
import '../../styles/ModalConfirmacion.css';

interface ModalConfirmacionProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ModalConfirmacion: React.FC<ModalConfirmacionProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
}) => {
  const titleId = useId();
  const messageId = useId();
  if (!isOpen) return null;

  return createPortal(
    <ModalOverlay
      className="confirmacion-overlay"
      role="alertdialog"
      labelledBy={titleId}
      describedBy={messageId}
      onDismiss={onCancel}
      dismissOnBackdrop={false}
    >
      <div className="confirmacion-content">
        <h3 id={titleId} className="confirmacion-title">{title}</h3>
        <p id={messageId} className="confirmacion-message">{message}</p>
        <div className="confirmacion-actions">
          <button
            type="button"
            onClick={onCancel}
            className="confirmacion-button confirmacion-button-cancel"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="confirmacion-button confirmacion-button-confirm"
          >
            Confirmar
          </button>
        </div>
      </div>
    </ModalOverlay>,
    document.body,
  );
};
