import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  FileUp,
  Flame,
  MessageSquareText,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SubjectIconBadge, getActivityKindMeta } from '@/components/StudyIcons';
import { SubjectImage } from '@/components/SubjectImage';
import { useStudy } from '@/context/StudyContext';
import { getSubjectProgressSummary } from '@/services/storage';
import { SUBJECT_LIST, SubjectKey } from '@/services/studyData';
import { formatDuration, formatSeconds } from '@/utils/validation';

const PRESETS = [
  { label: '15m', focus: 15, brk: 3 },
  { label: '25m', focus: 25, brk: 5 },
  { label: '50m', focus: 50, brk: 10 },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    profile,
    sessions,
    activities,
    focusLogs,
    completedTopics,
    isDark,
    streakDays,
    weeklyFocusHours,
    averageQuizScore,
    timer,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerPreset,
    setTimerPhase,
    setTimerSubject,
    launchSessionInTimer,
    completeTimerEarly,
    toggleSessionComplete,
    deleteSession,
  } = useStudy();

  const totalDurationSeconds =
    (timer.phase === 'focus' ? timer.focusMinutes : timer.breakMinutes) * 60;
  const progressRatio =
    totalDurationSeconds > 0
      ? Math.max(0, Math.min(1, 1 - timer.timeLeft / totalDurationSeconds))
      : 0;
  const ringRadius = 74;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  const totalTopicsCount = SUBJECT_LIST.reduce((acc, s) => acc + s.syllabus.length, 0);
  const doneTopicsCount = SUBJECT_LIST.reduce(
    (acc, s) => acc + s.syllabus.filter((t) => Boolean(completedTopics[t.id])).length,
    0
  );
  const overallMastery =
    totalTopicsCount > 0 ? Math.round((doneTopicsCount / totalTopicsCount) * 100) : 0;

  const firstName = (profile.name || 'Student').split(' ')[0];
  const upcomingSessions = sessions.slice(0, 5);
  const recentActs = activities.slice(0, 5);
  const hasElapsed = timer.timeLeft < totalDurationSeconds && timer.phase === 'focus';

  return (
    <AppShell
      title={`Hi, ${firstName}`}
      subtitle={new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })}
      action={
        <Link
          to="/inside/create-session"
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 sm:px-3.5 sm:py-2 text-[13px] font-medium text-accent-ink hover:bg-accent-hover transition-colors whitespace-nowrap"
        >
          <CalendarPlus className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Add study plan</span>
          <span className="sm:hidden">Add</span>
        </Link>
      }
    >
      <div className="space-y-7 sm:space-y-9 fade-in min-w-0">
        {/* Clear Student Stats Row (consistent icons + big readable numbers) */}
        <section className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate">Daily streak</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {streakDays}
              <span className="ml-1 font-sans text-[13px] font-normal text-faint">days</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Clock className="h-4 w-4 text-accent shrink-0" />
              <span className="truncate">This week</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {weeklyFocusHours}
              <span className="ml-1 font-sans text-[13px] font-normal text-faint">hrs</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Trophy className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="truncate">Quiz average</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {averageQuizScore !== null ? `${averageQuizScore}%` : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">Topics done</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {overallMastery}%
            </p>
          </div>
        </section>

        {/* Main Row: Study Timer + Today's Study Plan */}
        <section className="grid gap-5 sm:gap-6 lg:grid-cols-12 min-w-0">
          {/* Study Timer Card */}
          <div className="min-w-0 lg:col-span-5 rounded-2xl border border-line bg-surface p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-[19px] sm:text-[20px] font-semibold text-ink">
                  Study Timer
                </h2>
                <p className="truncate text-[12.5px] sm:text-[13px] text-muted">
                  {timer.sessionLabel || `${timer.subject} · ${timer.phase === 'focus' ? 'Study time' : 'Break time'}`}
                </p>
              </div>
              <div className="flex shrink-0 rounded-lg border border-line bg-elevated p-0.5 text-[12px] font-medium">
                <button
                  type="button"
                  onClick={() => setTimerPhase('focus')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    timer.phase === 'focus' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Study
                </button>
                <button
                  type="button"
                  onClick={() => setTimerPhase('break')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    timer.phase === 'break' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Break
                </button>
              </div>
            </div>

            <div className="my-5 flex flex-col items-center justify-center">
              <div className="relative flex h-[176px] w-[176px] sm:h-[192px] sm:w-[192px] items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 180 180" aria-hidden="true">
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--border-line)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r={ringRadius}
                    fill="none"
                    stroke={timer.phase === 'focus' ? 'var(--accent-primary)' : '#d97706'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[38px] sm:text-[42px] font-semibold leading-none tracking-tight tabular-nums text-ink">
                    {formatSeconds(timer.timeLeft)}
                  </span>
                  <span className="mt-1.5 text-[12px] font-medium text-faint">
                    {timer.phase === 'focus' ? `${timer.focusMinutes} min study` : `${timer.breakMinutes} min break`}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-2">
                <select
                  aria-label="Choose subject"
                  value={timer.subject}
                  onChange={(e) => setTimerSubject(e.target.value as SubjectKey)}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-elevated px-3 py-2 text-[13px] font-medium text-ink focus:border-accent focus:outline-none"
                >
                  {SUBJECT_LIST.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 shrink-0">
                  {PRESETS.map((p) => {
                    const active = timer.focusMinutes === p.focus && timer.breakMinutes === p.brk;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setTimerPreset(p.focus, p.brk)}
                        className={`rounded-lg px-2.5 py-2 font-mono text-[12px] font-medium transition-colors ${
                          active
                            ? 'bg-accent-soft text-accent'
                            : 'border border-line text-muted hover:bg-subtle hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (timer.isRunning ? pauseTimer() : startTimer())}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[14px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
              >
                {timer.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timer.isRunning ? 'Pause' : hasElapsed ? 'Continue' : 'Start timer'}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                aria-label="Reset timer"
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-muted hover:bg-subtle hover:text-ink transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              {hasElapsed && (
                <button
                  type="button"
                  onClick={completeTimerEarly}
                  className="inline-flex h-[42px] shrink-0 items-center gap-1 rounded-lg border border-line bg-elevated px-3 text-[13px] font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
                >
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Save
                </button>
              )}
            </div>
          </div>

          {/* Today's Study Plan (mobile-friendly stacked rows) */}
          <div className="min-w-0 lg:col-span-7 rounded-2xl border border-line bg-surface p-4 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-line">
              <div className="min-w-0">
                <h2 className="font-display text-[19px] sm:text-[20px] font-semibold text-ink">
                  Today&apos;s Study Plan
                </h2>
                <p className="text-[12.5px] sm:text-[13px] text-muted">
                  Tap Start to begin studying a planned session
                </p>
              </div>
              <Link
                to="/inside/create-session"
                className="shrink-0 text-[13px] font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap"
              >
                + New
              </Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                <p className="text-[15px] font-medium text-ink">No study sessions yet</p>
                <p className="mt-1 max-w-xs text-[13.5px] text-muted">
                  Add a topic you want to finish today and track it here.
                </p>
                <Link
                  to="/inside/create-session"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Add study plan
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-line flex-1">
                {upcomingSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3.5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSessionComplete(session.id)}
                        aria-label={session.completed ? 'Mark as not done' : 'Mark as done'}
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          session.completed
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-line-strong hover:border-accent'
                        }`}
                      >
                        {session.completed && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <SubjectIconBadge subject={session.subject} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`break-words text-[14.5px] font-medium leading-snug ${
                            session.completed ? 'line-through text-faint' : 'text-ink'
                          }`}
                        >
                          {session.name}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-muted">
                          {session.subject} · {formatDuration(session.durationHours, session.durationMinutes)} ·{' '}
                          {session.mode === 'group' ? 'Group' : 'Solo'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => launchSessionInTimer(session)}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent hover:bg-accent hover:text-accent-ink transition-colors whitespace-nowrap"
                      >
                        <Play className="h-3 w-3" />
                        Start
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/inside/create-session?edit=${session.id}`)}
                        aria-label={`Edit ${session.name}`}
                        className="rounded-lg border border-line bg-elevated p-1.5 text-muted hover:text-ink transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSession(session.id)}
                        aria-label={`Delete ${session.name}`}
                        className="rounded-lg border border-line bg-elevated p-1.5 text-faint hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3.5 border-t border-line flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] text-muted">Need help understanding a topic?</p>
              <Link
                to="/inside/ai-pages"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap"
              >
                <MessageSquareText className="h-4 w-4" />
                Ask AI Tutor
              </Link>
            </div>
          </div>
        </section>

        {/* Upload Question Paper Shortcut */}
        <Link
          to="/inside/paper-quiz"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-line bg-surface p-4 sm:p-5 transition-colors hover:border-accent"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <FileUp className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[17px] sm:text-[18px] font-semibold text-ink">
                Upload Question Paper → Auto Quiz &amp; Answers
              </h2>
              <p className="text-[13px] text-muted">
                Upload a PDF, photo, or paste questions to read answers one by one or play as a quiz.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13px] font-medium text-accent-ink whitespace-nowrap">
            Open Paper Quiz
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        {/* Your Subjects */}
        <section className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-tight text-ink">
                Your Subjects
              </h2>
              <p className="text-[13px] sm:text-[13.5px] text-muted">
                Tap a subject to view topics, formulas, or take a quiz
              </p>
            </div>
            <Link
              to="/inside/progress"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
            >
              See all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECT_LIST.map((subject) => {
              const summary = getSubjectProgressSummary(
                subject.key,
                completedTopics,
                focusLogs,
                activities
              );
              const accent = isDark ? subject.accentDarkHex : subject.accentHex;
              return (
                <div
                  key={subject.key}
                  className="group min-w-0 flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong"
                >
                  <Link to={subject.progressPath} className="block aspect-[16/10] w-full overflow-hidden bg-subtle">
                    <SubjectImage
                      src={subject.image}
                      alt={subject.title}
                      accentHex={accent}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <Link to={subject.progressPath} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <SubjectIconBadge subject={subject.key} size="sm" />
                        <h3 className="truncate font-display text-[17px] font-semibold text-ink group-hover:text-accent transition-colors">
                          {subject.title}
                        </h3>
                      </span>
                      <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-ink">
                        {summary.progressPct}%
                      </span>
                    </Link>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${summary.progressPct}%`, backgroundColor: accent }}
                      />
                    </div>

                    <p className="mt-2 text-[12.5px] text-muted tabular-nums">
                      {summary.doneTopics} of {summary.totalTopics} topics · {summary.totalHours}h
                    </p>

                    <div className="mt-3.5 pt-3 border-t border-line flex items-center justify-between gap-2">
                      <Link
                        to={subject.activityPath}
                        className="text-[12.5px] font-medium text-accent hover:text-accent-hover transition-colors"
                      >
                        Start {subject.activityType === 'Quiz' ? 'Quiz' : 'Lesson'}
                      </Link>
                      <Link
                        to={subject.progressPath}
                        className="text-[12.5px] font-medium text-muted hover:text-ink transition-colors"
                      >
                        Topics
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl border border-line bg-surface p-4 sm:p-6 min-w-0">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-line">
            <h2 className="font-display text-[19px] sm:text-[20px] font-semibold text-ink">
              Recent Activity
            </h2>
            <Link
              to="/inside/recent-activities"
              className="text-[13px] font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
            >
              View all →
            </Link>
          </div>
          {recentActs.length === 0 ? (
            <p className="py-8 text-center text-[14px] text-muted">
              Your finished quizzes, lessons, and study timers will show up here.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {recentActs.map((act) => {
                const kindMeta = getActivityKindMeta(act.kind);
                const KindIcon = kindMeta.icon;
                return (
                  <div key={act.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${kindMeta.colorClass}`}
                      >
                        <KindIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-ink">{act.title}</p>
                        <p className="truncate text-[12px] text-muted">
                          {kindMeta.label} · {act.subject} · {act.duration} · {act.date}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-ink">
                      {act.score}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
};
