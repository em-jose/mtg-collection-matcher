import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Plaque } from "@components/ui/Plaque";
import { Button } from "@components/ui/Button";
import { DecoRule } from "@components/ui/DecoRule";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Focus cancel button when modal opens
  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  if (!open) return null;

  // Portal to <body>: ancestors such as Plaque use clip-path, which would
  // otherwise clip this fixed overlay along with their own content.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      {/* Backdrop: smoked glass, opaque enough to need no blur */}
      <div className="absolute inset-0 bg-obsidian-deep/85" />

      {/* Modal: a sealed notice on a brass-framed plaque */}
      <Plaque
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        className="relative w-full max-w-md"
        contentClassName="space-y-5 p-6 sm:p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="confirm-modal-title"
          className="font-display text-2xl text-ivory"
        >
          {title}
        </h3>
        <DecoRule className="mx-auto max-w-48" />
        <p id="confirm-modal-message" className="text-sm text-ivory-veiled">
          {message}
        </p>

        <div className="flex flex-col-reverse justify-center gap-3 pt-2 sm:flex-row">
          <Button ref={cancelRef} size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </Plaque>
    </div>,
    document.body,
  );
}
