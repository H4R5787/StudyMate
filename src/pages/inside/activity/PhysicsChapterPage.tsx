import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, MessageSquareText } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStudy } from '@/context/StudyContext';
import { PHYSICS_CHAPTER_SECTIONS } from '@/services/studyData';

export const PhysicsChapterPage: React.FC = () => {
  const { completedPhysicsSections, togglePhysicsSection, logActivity } = useStudy();
  const [openId, setOpenId] = useState<string>('2.1');

  // Interactive Classical Mechanics lab state
  const [mass, setMass] = useState(4);
  const [force, setForce] = useState(20);
  const [velocity, setVelocity] = useState(6);
  const [height, setHeight] = useState(5);

  const accel = (force / mass).toFixed(2);
  const kinetic = (0.5 * mass * velocity * velocity).toFixed(1);
  const potential = (mass * 9.81 * height).toFixed(1);
  const totalEnergy = (0.5 * mass * velocity * velocity + mass * 9.81 * height).toFixed(1);

  const completedCount = PHYSICS_CHAPTER_SECTIONS.filter((s) =>
    completedPhysicsSections.includes(s.id)
  ).length;
  const pct = Math.round((completedCount / PHYSICS_CHAPTER_SECTIONS.length) * 100);

  const handleToggle = (id: string, title: string) => {
    const alreadyDone = completedPhysicsSections.includes(id);
    togglePhysicsSection(id);
    if (!alreadyDone) {
      logActivity({
        routeId: '2',
        title: `Classical Mechanics · Section ${id} (${title})`,
        subject: 'Physics',
        duration: '5m',
        minutes: 5,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: 'Completed',
        numericScore: 100,
        kind: 'chapter',
      });
    }
  };

  return (
    <AppShell
      title="Classical Mechanics"
      subtitle="Chapter 2 · Interactive physics reader and parameter sandbox"
      backTo="/inside/progress/Physics"
    >
      <div className="grid gap-8 lg:grid-cols-12 fade-in">
        {/* Chapter Sections Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-faint">
                Reading progress
              </p>
              <p className="mt-0.5 text-[14.5px] font-medium text-ink">
                {completedCount} of {PHYSICS_CHAPTER_SECTIONS.length} sections completed
              </p>
            </div>
            <span className="font-mono text-[22px] font-semibold tabular-nums text-ink">{pct}%</span>
          </div>

          <div className="space-y-3">
            {PHYSICS_CHAPTER_SECTIONS.map((sec) => {
              const isOpen = openId === sec.id;
              const isDone = completedPhysicsSections.includes(sec.id);

              return (
                <article
                  key={sec.id}
                  className="overflow-hidden rounded-2xl border border-line bg-surface transition-colors min-w-0"
                >
                  <div className="flex items-start sm:items-center justify-between gap-3 px-4 sm:px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : sec.id)}
                      className="flex min-w-0 flex-1 items-start sm:items-center gap-2.5 sm:gap-3 text-left"
                    >
                      <span className="mt-0.5 sm:mt-0 font-mono text-[13px] font-semibold text-accent shrink-0">
                        {sec.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-display text-[17px] sm:text-[19px] font-semibold leading-snug text-ink">
                          {sec.title}
                        </h2>
                        <p className="mt-0.5 text-[12.5px] sm:text-[13px] text-muted line-clamp-2 sm:line-clamp-none">
                          {sec.summary}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggle(sec.id, sec.title)}
                        aria-label={isDone ? 'Mark unread' : 'Mark complete'}
                        className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                          isDone
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-line-strong hover:border-accent text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? '' : sec.id)}
                        aria-label={isOpen ? 'Collapse section' : 'Expand section'}
                        className="rounded-md p-1 text-muted hover:bg-subtle hover:text-ink"
                      >
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-line px-5 py-5 space-y-4">
                      {sec.formula && (
                        <div className="rounded-xl border border-line bg-elevated px-4 py-3.5">
                          <p className="font-mono text-[18px] font-semibold text-ink">
                            {sec.formula.expression}
                          </p>
                          <p className="mt-1 text-[12.5px] text-muted">{sec.formula.legend}</p>
                        </div>
                      )}

                      <div className="space-y-3 text-[14.5px] leading-[1.68] text-ink/90">
                        {sec.content.map((para, i) => (
                          <p key={i}>{para}</p>
                        ))}
                      </div>

                      <div className="rounded-xl bg-accent-soft px-4 py-3 text-[13.5px] leading-relaxed text-ink">
                        <span className="font-semibold text-accent">Key takeaway: </span>
                        {sec.takeaway}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <Link
                          to={`/inside/ai-pages?subject=Physics&prompt=${encodeURIComponent(
                            `Explain ${sec.title} with a real-world worked problem`
                          )}`}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:text-accent-hover"
                        >
                          <MessageSquareText className="h-4 w-4" />
                          Ask AI Tutor about {sec.number}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggle(sec.id, sec.title)}
                          className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                            isDone
                              ? 'border border-line bg-elevated text-ink hover:bg-subtle'
                              : 'bg-accent text-accent-ink hover:bg-accent-hover'
                          }`}
                        >
                          {isDone ? 'Completed' : 'Mark section complete'}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Live Formula Calculator */}
        <aside className="lg:col-span-5 min-w-0">
          <div className="lg:sticky lg:top-24 rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-accent">
                Live Tool
              </p>
              <h2 className="mt-1 font-display text-[20px] sm:text-[21px] font-semibold text-ink">
                Formula Calculator
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                Move the sliders to see acceleration and energy update right away.
              </p>
            </div>

            <div className="space-y-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-ink">Mass (m)</span>
                  <span className="font-mono tabular-nums text-muted">{mass} kg</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={0.5}
                  value={mass}
                  onChange={(e) => setMass(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-ink">Net Force (F)</span>
                  <span className="font-mono tabular-nums text-muted">{force} N</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={force}
                  onChange={(e) => setForce(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-ink">Velocity (v)</span>
                  <span className="font-mono tabular-nums text-muted">{velocity} m/s</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={0.5}
                  value={velocity}
                  onChange={(e) => setVelocity(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-ink">Height (h)</span>
                  <span className="font-mono tabular-nums text-muted">{height} m</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={0.5}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-line pt-5">
              <div>
                <p className="text-[12px] text-faint">Acceleration (F/m)</p>
                <p className="mt-0.5 font-mono text-[22px] font-semibold tabular-nums text-ink">
                  {accel} <span className="text-[12px] font-normal text-muted">m/s²</span>
                </p>
              </div>
              <div>
                <p className="text-[12px] text-faint">Total Energy</p>
                <p className="mt-0.5 font-mono text-[22px] font-semibold tabular-nums text-ink">
                  {totalEnergy} <span className="text-[12px] font-normal text-muted">J</span>
                </p>
              </div>
              <div>
                <p className="text-[12px] text-faint">Kinetic (½mv²)</p>
                <p className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-accent">
                  {kinetic} J
                </p>
              </div>
              <div>
                <p className="text-[12px] text-faint">Potential (mgh)</p>
                <p className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-amber-700 dark:text-amber-400">
                  {potential} J
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};
