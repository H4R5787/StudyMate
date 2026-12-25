import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: {
    icon: React.ReactNode;
    onPress: () => void;
    label?: string;
  };
  subtitle?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = true,
  onBack,
  rightAction,
  subtitle,
}) => {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b"
      style={{
        backgroundColor: colors.cardBackground,
        borderBottomColor: colors.border,
      }}
    >
      <div className="w-11 flex items-start">
        {showBack ? (
          <button
            type="button"
            onClick={handleBack}
            className="w-[38px] h-[38px] rounded-[12px] flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
            style={{ backgroundColor: colors.surface, color: colors.text }}
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="w-[38px] h-[38px]" />
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center min-w-0 px-2">
        <h1
          className="text-[18px] font-bold truncate m-0 leading-tight"
          style={{ color: colors.text }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="text-[12px] truncate m-0 mt-0.5 leading-tight"
            style={{ color: colors.secondaryText }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div className="w-11 flex items-end justify-end">
        {rightAction ? (
          <button
            type="button"
            onClick={rightAction.onPress}
            className="w-[38px] h-[38px] rounded-[12px] flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
            style={{ backgroundColor: colors.surface, color: colors.primary }}
            aria-label={rightAction.label || 'Action'}
          >
            {rightAction.icon}
          </button>
        ) : (
          <div className="w-[38px] h-[38px]" />
        )}
      </div>
    </header>
  );
};
