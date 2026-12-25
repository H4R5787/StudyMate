import React from 'react';
import { useTheme } from '../hooks/useTheme';

interface NoticeAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface NoticeModalProps {
  open: boolean;
  title: string;
  message: string;
  actions?: NoticeAction[];
  onClose: () => void;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({
  open,
  title,
  message,
  actions,
  onClose,
}) => {
  const { colors } = useTheme();
  if (!open) return null;

  const buttons: NoticeAction[] = actions && actions.length > 0
    ? actions
    : [{ label: 'OK', onClick: onClose, variant: 'primary' }];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ backgroundColor: colors.overlay }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-modal-title"
    >
      <div
        className="max-w-[420px] w-full rounded-[20px] border p-6"
        style={{
          backgroundColor: colors.cardBackground,
          borderColor: colors.border,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.18)',
        }}
      >
        <h3 id="notice-modal-title" className="text-[18px] font-bold m-0 mb-1.5" style={{ color: colors.text }}>
          {title}
        </h3>
        <p className="text-[13px] leading-[19px] m-0 mb-5" style={{ color: colors.secondaryText }}>
          {message}
        </p>
        <div className="flex justify-end gap-2.5">
          {buttons.map((btn, idx) => {
            const isPrimary = btn.variant === 'primary' || (!btn.variant && idx === buttons.length - 1);
            const isDanger = btn.variant === 'danger';
            return (
              <button
                key={idx}
                type="button"
                onClick={btn.onClick}
                className="px-4 py-2.5 rounded-[10px] text-[14px] font-semibold cursor-pointer transition-opacity hover:opacity-90 border"
                style={
                  isDanger
                    ? { backgroundColor: colors.danger, borderColor: colors.danger, color: '#ffffff' }
                    : isPrimary
                    ? { backgroundColor: colors.primary, borderColor: colors.primary, color: '#ffffff' }
                    : { backgroundColor: 'transparent', borderColor: colors.border, color: colors.text }
                }
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
