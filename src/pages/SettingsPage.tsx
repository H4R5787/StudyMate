import React, { useState } from 'react';
import { Bell, Download, Monitor, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { NoticeModal } from '@/components/NoticeModal';
import { useStudy } from '@/context/StudyContext';
import { StorageService, ThemePreference } from '@/services/storage';
import { playFocusChime } from '@/utils/audio';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, setTheme, setTimerPreset, resetAllData } = useStudy();
  const [notice, setNotice] = useState<{
    title: string;
    message: string;
    onConfirm?: () => void;
    confirmLabel?: string;
    destructive?: boolean;
  } | null>(null);

  const handleExport = () => {
    const payload = StorageService.exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymate-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleFocusDefault = (focus: number, brk: number) => {
    updateSettings({ defaultFocusMinutes: focus, defaultBreakMinutes: brk });
    setTimerPreset(focus, brk);
  };

  const themeOptions: Array<{ key: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'light', label: 'Light', icon: Sun },
    { key: 'dark', label: 'Dark', icon: Moon },
    { key: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <AppShell
      title="Settings"
      subtitle="Appearance, timer defaults, audio chimes, and local study data"
      backTo="/inside/Home"
    >
      <div className="mx-auto max-w-3xl space-y-6 fade-in">
        {/* Appearance */}
        <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-ink">Appearance</h2>
            <p className="text-[13px] text-muted">Choose your preferred reading surface theme</p>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const active = settings.theme === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setTheme(opt.key)}
                  className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Focus Timer Preferences */}
        <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-ink">Focus Timer Defaults</h2>
            <p className="text-[13px] text-muted">Pick your default Pomodoro sprint cadence</p>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { focus: 15, brk: 3, label: '15m / 3m' },
              { focus: 25, brk: 5, label: '25m / 5m' },
              { focus: 50, brk: 10, label: '50m / 10m' },
            ].map((p) => {
              const active =
                settings.defaultFocusMinutes === p.focus && settings.defaultBreakMinutes === p.brk;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleFocusDefault(p.focus, p.brk)}
                  className={`rounded-lg border py-2.5 font-mono text-[13px] font-medium transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-line pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <Volume2 className="h-4 w-4 text-muted shrink-0" />
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-ink">Timer sound</p>
                  <p className="text-[12.5px] text-muted">Play a soft chime when time is up</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => playFocusChime('focus')}
                  className="rounded-md border border-line bg-elevated px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-subtle transition-colors"
                >
                  Test
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle timer sound"
                  aria-checked={settings.soundEnabled}
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    settings.soundEnabled ? 'bg-accent' : 'bg-line-strong'
                  }`}
                >
                  <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <Bell className="h-4 w-4 text-muted shrink-0" />
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-ink">Finish notices</p>
                  <p className="text-[12.5px] text-muted">Show a message when your study block finishes</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Toggle finish notices"
                aria-checked={settings.notificationsEnabled}
                onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  settings.notificationsEnabled ? 'bg-accent' : 'bg-line-strong'
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Data & Storage */}
        <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-ink">Data & Backup</h2>
            <p className="text-[13px] text-muted">
              Your sessions, syllabus progress, quiz reviews, and tutor conversations are stored locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-4 py-2.5 text-[13.5px] font-medium text-ink hover:bg-subtle transition-colors"
            >
              <Download className="h-4 w-4" />
              Export study JSON
            </button>
            <button
              type="button"
              onClick={() =>
                setNotice({
                  title: 'Reset to sample workspace?',
                  message:
                    'This replaces your local sessions, focus logs, chat threads, and syllabus ticks with the clean sample dataset.',
                  confirmLabel: 'Reset data',
                  destructive: true,
                  onConfirm: () => {
                    resetAllData();
                    setNotice({
                      title: 'Workspace reset',
                      message: 'Sample study records have been restored.',
                    });
                  },
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/5 px-4 py-2.5 text-[13.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Reset workspace data
            </button>
          </div>
        </section>
      </div>

      <NoticeModal
        visible={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
        onConfirm={notice?.onConfirm}
        confirmLabel={notice?.confirmLabel}
        destructive={notice?.destructive}
      />
    </AppShell>
  );
};
