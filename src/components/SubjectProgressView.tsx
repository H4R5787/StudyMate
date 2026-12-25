import React from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageSquareText, Play } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SubjectIconBadge, getActivityKindMeta } from '@/components/StudyIcons';
import { SubjectImage } from '@/components/SubjectImage';
import { useStudy } from '@/context/StudyContext';
import { getSubjectProgressSummary } from '@/services/storage';
import { SUBJECTS, SubjectKey } from '@/services/studyData';

interface SubjectProgressViewProps {
  subjectKey: SubjectKey;
}

export const SubjectProgressView: React.FC<SubjectProgressViewProps> = ({ subjectKey }) => {
  const subject = SUBJECTS[subjectKey];
  const { completedTopics, toggleSyllabusTopic, focusLogs, activities, isDark } = useStudy();
  const summary = getSubjectProgressSummary(subjectKey, completedTopics, focusLogs, activities);
  const accent = isDark ? subject.accentDarkHex : subject.accentHex;

  const subjectActivities = activities.filter((a) => a.subject === subjectKey).slice(0, 6);

  return (
    <AppShell
      title={subject.title}
      subtitle={subject.subtitle}
      backTo="/inside/progress"
      action={
        <Link
          to={subject.activityPath}
          className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg bg-accent px-2.5 sm:px-3.5 text-[12.5px] sm:text-[13px] font-medium text-accent-ink hover:bg-accent-hover transition-colors whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5 shrink-0" />
          <span>{subject.activityType === 'Quiz' ? 'Quiz' : 'Lesson'}</span>
        </Link>
      }
    >
      <div className="space-y-6 sm:space-y-8 fade-in min-w-0">
        {/* Hero Banner */}
        <section className="grid overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-12">
          <div className="md:col-span-5 aspect-[16/10] md:aspect-auto bg-subtle">
            <SubjectImage
              src={subject.image}
              alt={subject.title}
              accentHex={accent}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-7 gap-5 min-w-0">
            <div>
              <div className="flex items-center gap-2.5">
                <SubjectIconBadge subject={subject.key} size="sm" />
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-faint">
                  Topics Finished
                </p>
              </div>
              <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-[38px] sm:text-[44px] font-semibold leading-none tabular-nums text-ink">
                  {summary.progressPct}%
                </span>
                <span className="text-[14px] text-muted">
                  {summary.doneTopics} of {summary.totalTopics} topics done
                </span>
              </div>
              <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${summary.progressPct}%`, backgroundColor: accent }}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-line pt-4 text-[13.5px]">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-[12px] text-faint">Hours</p>
                  <p className="font-mono font-semibold tabular-nums text-ink">{summary.totalHours}h</p>
                </div>
                <div>
                  <p className="text-[12px] text-faint">Quiz avg</p>
                  <p className="font-mono font-semibold tabular-nums text-ink">
                    {summary.avgScore !== null ? `${summary.avgScore}%` : '—'}
                  </p>
                </div>
              </div>
              <Link
                to={`/inside/ai-pages?subject=${encodeURIComponent(subject.title)}&prompt=${encodeURIComponent(
                  `Give me a simple study plan for ${subject.title}`
                )}`}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap"
              >
                <MessageSquareText className="h-4 w-4 shrink-0" />
                Ask AI Tutor about {subject.shortTitle}
              </Link>
            </div>
          </div>
        </section>

        {/* Topics Checklist + Formulas */}
        <section className="grid gap-5 lg:grid-cols-12 min-w-0">
          <div className="min-w-0 lg:col-span-7 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <div className="mb-3 pb-3 border-b border-line">
              <h2 className="font-display text-[19px] sm:text-[20px] font-semibold text-ink">
                Topics Checklist
              </h2>
              <p className="text-[13px] text-muted">
                Tap a topic to mark it done
              </p>
            </div>
            <div className="divide-y divide-line">
              {subject.syllabus.map((topic, idx) => {
                const done = Boolean(completedTopics[topic.id]);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => toggleSyllabusTopic(topic.id)}
                    className="flex w-full items-start gap-3 py-3.5 text-left hover:bg-elevated/60 px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        done ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`break-words text-[14.5px] font-semibold ${
                            done ? 'text-muted line-through' : 'text-ink'
                          }`}
                        >
                          {idx + 1}. {topic.title}
                        </p>
                        <span className="shrink-0 font-mono text-[12px] text-faint tabular-nums">
                          {topic.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted">{topic.summary}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
              <h2 className="font-display text-[18px] sm:text-[19px] font-semibold text-ink mb-3">
                Key Formulas
              </h2>
              <div className="divide-y divide-line">
                {subject.formulas.map((f) => (
                  <div key={f.name} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-[12.5px] font-semibold text-muted">{f.name}</p>
                    <p className="mt-0.5 break-words font-mono text-[13.5px] font-medium text-ink">
                      {f.formula}
                    </p>
                    <p className="mt-0.5 text-[12px] text-faint">{f.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
              <h2 className="font-display text-[18px] sm:text-[19px] font-semibold text-ink mb-3">
                Recent {subject.shortTitle} Activity
              </h2>
              {subjectActivities.length === 0 ? (
                <p className="text-[13.5px] text-muted py-2">
                  Finish a {subject.activityType === 'Quiz' ? 'quiz' : 'lesson'} or study timer to see it here.
                </p>
              ) : (
                <div className="divide-y divide-line">
                  {subjectActivities.map((act) => {
                    const meta = getActivityKindMeta(act.kind);
                    const Icon = meta.icon;
                    return (
                      <div key={act.id} className="flex items-center justify-between gap-2 py-2.5 text-[13.5px]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${meta.colorClass}`}>
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{act.title}</p>
                            <p className="text-[12px] text-faint">{act.date} · {act.duration}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[12.5px] font-semibold tabular-nums text-ink">
                          {act.score}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
