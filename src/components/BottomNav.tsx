import React from 'react';
import { Home, BarChart3, Sparkles, PlusCircle, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

interface TabItem {
  name: string;
  label: string;
  route: string;
  renderIcon: (active: boolean, color: string) => React.ReactNode;
}

const TABS: TabItem[] = [
  {
    name: 'Home',
    label: 'Home',
    route: '/inside/Home',
    renderIcon: (active, color) => <Home size={22} color={color} strokeWidth={active ? 2.4 : 1.9} />,
  },
  {
    name: 'Progress',
    label: 'Analytics',
    route: '/inside/progress',
    renderIcon: (active, color) => (
      <BarChart3 size={22} color={color} strokeWidth={active ? 2.4 : 1.9} />
    ),
  },
  {
    name: 'AI',
    label: 'AI Tutor',
    route: '/inside/ai-pages',
    renderIcon: () => <Sparkles size={26} color="#ffffff" strokeWidth={2} />,
  },
  {
    name: 'Create',
    label: 'New Session',
    route: '/inside/create-session',
    renderIcon: (active, color) => (
      <PlusCircle size={22} color={color} strokeWidth={active ? 2.4 : 1.9} />
    ),
  },
  {
    name: 'Profile',
    label: 'Profile',
    route: '/inside/profile',
    renderIcon: (active, color) => <User size={22} color={color} strokeWidth={active ? 2.4 : 1.9} />,
  },
];

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { colors } = useTheme();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t pt-2 pb-2"
      style={{
        backgroundColor: colors.cardBackground,
        borderTopColor: colors.border,
        boxShadow: '0 -3px 10px rgba(0, 0, 0, 0.08)',
      }}
      aria-label="Bottom Navigation"
    >
      <div className="flex items-center justify-around max-w-[600px] w-full mx-auto px-2">
        {TABS.map((tab) => {
          const isActive = pathname === tab.route;
          const isAI = tab.name === 'AI';

          if (isAI) {
            return (
              <button
                key={tab.name}
                type="button"
                onClick={() => navigate(tab.route)}
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center -mt-6 cursor-pointer transition-transform active:scale-95 hover:scale-105"
                style={{
                  backgroundColor: colors.primary,
                  boxShadow: '0 4px 12px rgba(67, 97, 238, 0.35)',
                }}
                aria-label={tab.label}
              >
                {tab.renderIcon(isActive, '#ffffff')}
              </button>
            );
          }

          const iconColor = isActive ? colors.primary : colors.secondaryText;
          return (
            <button
              key={tab.name}
              type="button"
              onClick={() => navigate(tab.route)}
              className="flex flex-col items-center justify-center flex-1 py-1 cursor-pointer transition-opacity hover:opacity-80"
              aria-label={tab.label}
            >
              {tab.renderIcon(isActive, iconColor)}
              <span
                className="text-[11px] mt-[3px]"
                style={{
                  color: iconColor,
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
