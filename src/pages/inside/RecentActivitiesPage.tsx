import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { getActivityKindMeta } from '@/components/StudyIcons';
import { useStudy } from '@/context/StudyContext';
import { SUBJECT_LIST } from '@/services/studyData';

export const RecentActivitiesPage: React.FC = () => {
  const { activities, deleteActivity } = useStudy();
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      const matchesSubject = subjectFilter === 'All' || act.subject === subjectFilter;
      const matchesQuery =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.subject.toLowerCase().includes(q) ||
        act.score.toLowerCase().includes(q);
      return matchesSubject && matchesQuery;
    });
  }, [activities, search, subjectFilter]);

  return (
    <AppShell
      title="History"
      subtitle="All your finished quizzes, lessons, and study timers"
    >
      <div className="space-y-5 fade-in min-w-0">
        {/* Search & Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-faint" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your history…"
              className="w-full min-w-0 rounded-lg border border-line bg-surface pl-9 pr-3 py-2 text-[14px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['All', ...SUBJECT_LIST.map((s) => s.key)].map((subj) => {
              const active = subjectFilter === subj;
              const label =
                subj === 'Mathematics'
                  ? 'Math'
                  : subj === 'Computer Science'
                  ? 'CS'
                  : subj === 'Geography'
                  ? 'Geo'
                  : subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubjectFilter(subj)}
                  className={`rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-accent text-accent-ink'
                      : 'border border-line bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* History List (stacked cleanly on mobile!) */}
        <div className="rounded-2xl border border-line bg-surface overflow-hidden">
          {filtered.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-[15px] font-medium text-ink">Nothing found</p>
              <p className="mt-1 text-[13.5px] text-muted">
                Try clearing your search or finish a quiz or study timer.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {filtered.map((act) => {
                const kindMeta = getActivityKindMeta(act.kind);
                const KindIcon = kindMeta.icon;
                const hasReview = Boolean(act.review && act.review.length > 0);
                const isExpanded = expandedId === act.id;
                return (
                  <div key={act.id} className="p-4 sm:px-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${kindMeta.colorClass}`}
                        >
                          <KindIcon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-[14.5px] font-semibold text-ink">{act.title}</p>
                          <p className="mt-0.5 text-[12.5px] text-muted">
                            {kindMeta.label} · {act.subject} · {act.duration} · {act.date}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 pl-12 sm:pl-0 shrink-0">
                        <span className="font-mono text-[14px] font-semibold tabular-nums text-ink">
                          {act.score}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {hasReview && (
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : act.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-line bg-elevated px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-subtle transition-colors"
                            >
                              Answers
                              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteActivity(act.id)}
                            aria-label={`Delete ${act.title}`}
                            className="rounded-lg border border-line bg-elevated p-1.5 text-faint hover:bg-rose-500/10 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {hasReview && isExpanded && act.review && (
                      <div className="mt-3.5 space-y-2.5 border-t border-line pt-3.5">
                        {act.review.map((item, idx) => (
                          <div key={idx} className="rounded-lg bg-elevated p-3 text-[13px] break-words">
                            <p className="font-medium text-ink">
                              {idx + 1}. {item.question}
                            </p>
                            <p className="mt-1 text-muted">
                              Your answer:{' '}
                              <span
                                className={
                                  item.isCorrect
                                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                                    : 'font-medium text-rose-600 dark:text-rose-400'
                                }
                              >
                                {item.selectedOption}
                              </span>
                              {!item.isCorrect && (
                                <span className="ml-2 text-ink">· Right answer: {item.correctOption}</span>
                              )}
                            </p>
                            <p className="mt-1 text-[12.5px] text-faint">{item.explanation}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
