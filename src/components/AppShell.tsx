import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileUp,
  History,
  Home,
  MessageSquareText,
  Moon,
  Pause,
  Play,
  Settings,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useStudy } from '@/context/StudyContext';
import { SUBJECT_LIST } from '@/services/studyData';
import { formatSeconds } from '@/utils/validation';
import { BrandMark } from './BrandMark';
import { getSubjectIcon } from './StudyIcons';

interface AppShellProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  backTo?: string;
  fullBleed?: boolean;
  children: React.ReactNode;
}

const PRIMARY_NAV = [
  { label: 'Home', to: '/inside/Home', icon: Home },
  { label: 'Paper Quiz', to: '/inside/paper-quiz', icon: FileUp },
  { label: 'AI Tutor', to: '/inside/ai-pages', icon: MessageSquareText },
  { label: 'Progress', to: '/inside/progress', icon: BarChart3 },
  { label: 'Study Plan', to: '/inside/create-session', icon: CalendarPlus },
  { label: 'History', to: '/inside/recent-activities', icon: History },
];

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle,
  action,
  backTo,
  fullBleed = false,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    profile,
    isDark,
    setTheme,
    timer,
    startTimer,
    pauseTimer,
    lastTimerToast,
    clearTimerToast,
  } = useStudy();

  const isNavActive = (path: string) =>
    location.pathname === path ||
    (path === '/inside/progress' && location.pathname.startsWith('/inside/progress/'));

  const timerActiveOrPausedMidway =
    timer.isRunning ||
    timer.timeLeft !== (timer.phase === 'focus' ? timer.focusMinutes : timer.breakMinutes) * 60;

  const initials = (profile.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="flex min-h-screen w-full max-w-[100vw] overflow-x-clip bg-canvas text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[240px] lg:shrink-0 lg:flex-col lg:border-r lg:border-line lg:bg-elevated lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-line">
          <Link to="/inside/Home" className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7 shrink-0" />
            <span className="font-display text-[19px] font-semibold tracking-tight text-ink">
              StudyMate
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-accent-soft text-accent'
                      : 'text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-faint">
              Subjects
            </p>
            <div className="space-y-0.5">
              {SUBJECT_LIST.map((subj) => {
                const SubjIcon = getSubjectIcon(subj.key);
                const active = location.pathname === subj.progressPath;
                return (
                  <Link
                    key={subj.key}
                    to={subj.progressPath}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-subtle text-ink'
                        : 'text-muted hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    <SubjIcon
                      className="h-4 w-4 shrink-0"
                      style={{ color: isDark ? subj.accentDarkHex : subj.accentHex }}
                    />
                    <span>{subj.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {timerActiveOrPausedMidway && (
            <div className="mx-1 rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center justify-between text-[11.5px] font-medium text-muted mb-1.5">
                <span className="flex items-center gap-1.5 truncate">
                  <Clock className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span className="truncate">{timer.phase === 'focus' ? timer.subject : 'Break'}</span>
                </span>
                <span className="shrink-0">{timer.isRunning ? 'On' : 'Paused'}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {formatSeconds(timer.timeLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => (timer.isRunning ? pauseTimer() : startTimer())}
                  aria-label={timer.isRunning ? 'Pause timer' : 'Start timer'}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink hover:bg-accent-hover transition-colors shrink-0"
                >
                  {timer.isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          )}
        </nav>

        <div className="border-t border-line p-3 space-y-1">
          <Link
            to="/settings"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
              location.pathname === '/settings'
                ? 'bg-subtle text-ink'
                : 'text-muted hover:bg-subtle hover:text-ink'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>Settings</span>
          </Link>
          <Link
            to="/inside/profile"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 transition-colors ${
              location.pathname === '/inside/profile' ? 'bg-subtle text-ink' : 'hover:bg-subtle'
            }`}
          >
            {profile.avatarUri ? (
              <img
                src={profile.avatarUri}
                alt={profile.name}
                className="h-7 w-7 rounded-full object-cover shrink-0 border border-line"
              />
            ) : (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{profile.name}</p>
              <p className="truncate text-[11.5px] text-faint">{profile.major || 'Student'}</p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Safe Single-Row Top Bar (never overflows on 360px mobile) */}
        <header className="sticky top-0 z-30 flex h-14 sm:h-16 w-full shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-line bg-canvas/95 px-3 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            {backTo ? (
              <button
                type="button"
                onClick={() => navigate(backTo)}
                aria-label="Go back"
                className="inline-flex h-8 w-8 sm:h-auto sm:w-auto shrink-0 items-center justify-center gap-1 rounded-lg border border-line bg-surface sm:border-0 sm:bg-transparent text-[13px] font-medium text-muted hover:text-ink transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
            ) : (
              <Link to="/inside/Home" className="lg:hidden shrink-0" aria-label="StudyMate Home">
                <BrandMark className="h-7 w-7" />
              </Link>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-[17px] sm:text-[21px] font-semibold tracking-tight text-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden md:block truncate text-[12.5px] text-muted">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-ink hover:bg-subtle transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {action && <div className="flex items-center shrink-0">{action}</div>}
          </div>
        </header>

        {/* Completion Toast */}
        {lastTimerToast && (
          <div className="mx-3 mt-3 sm:mx-6 lg:mx-8 flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] text-ink shadow-sm fade-in">
            <span className="flex min-w-0 items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{lastTimerToast}</span>
            </span>
            <button
              type="button"
              onClick={clearTimerToast}
              aria-label="Close message"
              className="rounded p-1 text-muted hover:bg-subtle hover:text-ink shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Viewport Content */}
        <main
          className={`min-w-0 flex-1 pb-24 lg:pb-10 ${
            fullBleed
              ? 'w-full overflow-hidden'
              : 'mx-auto w-full max-w-[1280px] px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 w-full items-center justify-around border-t border-line bg-elevated/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        {[
          { label: 'Home', to: '/inside/Home', icon: Home },
          { label: 'Papers', to: '/inside/paper-quiz', icon: FileUp },
          { label: 'Tutor', to: '/inside/ai-pages', icon: MessageSquareText },
          { label: 'Progress', to: '/inside/progress', icon: BarChart3 },
          { label: 'Profile', to: '/inside/profile', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.2 : 1.7} />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
