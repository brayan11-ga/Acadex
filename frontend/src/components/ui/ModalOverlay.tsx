import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import "../../styles/modal-overlay.css";

interface ModalOverlayProps {
  className: string;
  labelledBy?: string;
  describedBy?: string;
  label?: string;
  role?: "dialog" | "alertdialog";
  onDismiss: (reason: "escape" | "backdrop") => void;
  dismissOnBackdrop?: boolean;
  children: ReactNode;
}

export function ModalOverlay({
  className,
  labelledBy,
  describedBy,
  label,
  role,
  onDismiss,
  dismissOnBackdrop = true,
  children,
}: ModalOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`dialog-overlay ${className}`}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      role={role}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss("escape");
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (dismissOnBackdrop && event.target === event.currentTarget) onDismiss("backdrop");
      }}
    >
      {children}
    </dialog>
  );
}
