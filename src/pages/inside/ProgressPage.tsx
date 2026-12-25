import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Clock, Download, Flame, Trophy } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SubjectIconBadge } from '@/components/StudyIcons';
import { useStudy } from '@/context/StudyContext';
import { StorageService, getIsoDayOffset, getSubjectProgressSummary } from '@/services/storage';
import { SUBJECT_LIST } from '@/services/studyData';

type RangeKey = '7d' | '14d' | 'all';

export const ProgressPage: React.FC = () => {
  const {
    focusLogs,
    activities,
    completedTopics,
    isDark,
    streakDays,
    weeklyFocusHours,
    totalFocusHours,
    averageQuizScore,
  } = useStudy();
  const [range, setRange] = useState<RangeKey>('7d');

  const chartSeries = useMemo(() => {
    const days = range === '7d' ? 7 : range === '14d' ? 14 : 21;
    const buckets: Array<{ iso: string; label: string; minutes: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const iso = getIsoDayOffset(i);
      const dt = new Date(iso + 'T12:00:00');
      const label =
        days === 7
          ? dt.toLocaleDateString('en-US', { weekday: 'short' })
          : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const minutes = focusLogs
        .filter((l) => l.isoDate === iso)
        .reduce((sum, l) => sum + l.minutes, 0);
      buckets.push({ iso, label, minutes });
    }
    return buckets;
  }, [focusLogs, range]);

  const subjectChartData = useMemo(
    () =>
      SUBJECT_LIST.map((s) => {
        const sum = getSubjectProgressSummary(s.key, completedTopics, focusLogs, activities);
        return {
          name: s.shortTitle,
          fullName: s.title,
          hours: sum.totalHours,
          color: isDark ? s.accentDarkHex : s.accentHex,
        };
      }),
    [completedTopics, focusLogs, activities, isDark]
  );

  const handleExport = () => {
    const payload = StorageService.exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymate-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const axisColor = isDark ? '#9aa2b1' : '#5a606c';
  const gridColor = isDark ? '#232a38' : '#e4e1d8';
  const accentStroke = isDark ? '#2cb39b' : '#0f6b5d';
  const tooltipBg = isDark ? '#141821' : '#ffffff';

  return (
    <AppShell
      title="Progress"
      subtitle="See how much you studied and which topics are finished"
      action={
        <button
          type="button"
          onClick={handleExport}
          aria-label="Export progress"
          className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 sm:px-3.5 text-[13px] font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Save backup</span>
        </button>
      }
    >
      <div className="space-y-6 sm:space-y-8 fade-in min-w-0">
        {/* Simple Stat Cards */}
        <section className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Clock className="h-4 w-4 text-accent shrink-0" />
              <span className="truncate">All time</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {totalFocusHours}
              <span className="ml-1 font-sans text-[13px] font-normal text-faint">hrs</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="truncate">This week</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {weeklyFocusHours}
              <span className="ml-1 font-sans text-[13px] font-normal text-faint">hrs</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3.5 sm:p-5">
            <div className="flex items-center gap-2 text-[12px] sm:text-[13px] font-medium text-muted">
              <Trophy className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">Quiz average</span>
            </div>
            <p className="mt-1.5 font-mono text-[24px] sm:text-[28px] font-semibold tabular-nums text-ink">
              {averageQuizScore !== null ? `${averageQuizScore}%` : '—'}
            </p>
          </div>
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
        </section>

        {/* Charts */}
        <section className="grid gap-5 lg:grid-cols-12 min-w-0">
          <div className="min-w-0 lg:col-span-7 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[18px] sm:text-[19px] font-semibold text-ink">
                  Daily study minutes
                </h2>
                <p className="text-[12.5px] text-muted">Minutes from your Study Timer</p>
              </div>
              <div className="flex rounded-lg border border-line bg-elevated p-0.5 text-[12px] font-medium">
                {(['7d', '14d', 'all'] as RangeKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRange(key)}
                    className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                      range === key ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {key === '7d' ? '7d' : key === '14d' ? '14d' : '21d'}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[220px] sm:h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="focusAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={accentStroke} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={accentStroke} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: gridColor,
                      borderRadius: '10px',
                      fontSize: '13px',
                    }}
                    formatter={(val) => [`${val} min`, 'Studied']}
                  />
                  <Area
                    type="monotone"
                    dataKey="minutes"
                    stroke={accentStroke}
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#focusAreaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display text-[18px] sm:text-[19px] font-semibold text-ink">
                Hours per subject
              </h2>
              <p className="text-[12.5px] text-muted">Total time spent studying</p>
            </div>

            <div className="h-[220px] sm:h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: gridColor,
                      borderRadius: '10px',
                      fontSize: '13px',
                    }}
                    formatter={(val) => [`${val} hrs`, 'Total']}
                  />
                  <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {subjectChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Your Subjects: Mobile Card List + Desktop Table */}
        <section className="rounded-2xl border border-line bg-surface overflow-hidden">
          <div className="border-b border-line px-4 sm:px-6 py-4">
            <h2 className="font-display text-[19px] font-semibold text-ink">Your Subjects</h2>
          </div>

          {/* Mobile cards (no horizontal scroll needed!) */}
          <div className="divide-y divide-line md:hidden">
            {SUBJECT_LIST.map((subject) => {
              const sum = getSubjectProgressSummary(subject.key, completedTopics, focusLogs, activities);
              const accent = isDark ? subject.accentDarkHex : subject.accentHex;
              return (
                <Link
                  key={subject.key}
                  to={subject.progressPath}
                  className="block p-4 hover:bg-elevated transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 font-semibold text-ink">
                      <SubjectIconBadge subject={subject.key} size="sm" />
                      {subject.title}
                    </span>
                    <span className="font-mono text-[13px] font-semibold tabular-nums text-ink">
                      {sum.progressPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${sum.progressPct}%`, backgroundColor: accent }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[12.5px] text-muted">
                    <span>
                      {sum.doneTopics}/{sum.totalTopics} topics · {sum.totalHours}h
                    </span>
                    <span>Quiz: {sum.avgScore !== null ? `${sum.avgScore}%` : '—'}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line text-[12px] font-medium uppercase tracking-[0.06em] text-faint">
                  <th className="px-6 py-3">Subject</th>
                  <th className="px-6 py-3">Topics done</th>
                  <th className="px-6 py-3">Progress</th>
                  <th className="px-6 py-3 text-right">Quiz avg</th>
                  <th className="px-6 py-3 text-right">Hours</th>
                  <th className="px-6 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-[14px]">
                {SUBJECT_LIST.map((subject) => {
                  const sum = getSubjectProgressSummary(subject.key, completedTopics, focusLogs, activities);
                  const accent = isDark ? subject.accentDarkHex : subject.accentHex;
                  return (
                    <tr key={subject.key} className="hover:bg-elevated transition-colors">
                      <td className="px-6 py-4 font-semibold text-ink">
                        <span className="inline-flex items-center gap-2.5">
                          <SubjectIconBadge subject={subject.key} size="sm" />
                          {subject.title}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono tabular-nums text-muted">
                        {sum.doneTopics}/{sum.totalTopics}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 min-w-[140px]">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-subtle">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${sum.progressPct}%`, backgroundColor: accent }}
                            />
                          </div>
                          <span className="w-9 font-mono text-[12.5px] font-semibold tabular-nums text-ink">
                            {sum.progressPct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono tabular-nums text-ink">
                        {sum.avgScore !== null ? `${sum.avgScore}%` : '—'}
                      </td>
                      <td className="px-6 py-4 text-right font-mono tabular-nums text-ink">
                        {sum.totalHours}h
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={subject.progressPath}
                          className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover whitespace-nowrap"
                        >
                          Open
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
