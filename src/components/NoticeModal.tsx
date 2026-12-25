import React from 'react';
import { X } from 'lucide-react';

interface NoticeModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
  confirmLabel?: string;
  onConfirm?: () => void;
  cancelLabel?: string;
  destructive?: boolean;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({
  visible,
  title,
  message,
  onClose,
  confirmLabel = 'OK',
  onConfirm,
  cancelLabel = 'Cancel',
  destructive = false,
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 id="notice-modal-title" className="font-display text-xl font-semibold text-ink">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-muted hover:bg-subtle hover:text-ink transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-muted whitespace-pre-line">{message}</p>
        <div className="flex justify-end gap-2.5">
          {onConfirm && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line bg-elevated px-4 py-2 text-sm font-medium text-ink hover:bg-subtle transition-colors"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              destructive
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-accent text-accent-ink hover:bg-accent-hover'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
