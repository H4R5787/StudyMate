import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MessageSquareText,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStudy } from '@/context/StudyContext';
import {
  BIOLOGY_FLASHCARDS,
  BIOLOGY_QUIZ,
  CHEMISTRY_QUIZ,
  COMMON_ELEMENTS,
  MATH_QUIZ,
  QuizQuestion,
  SUBJECTS,
  SubjectKey,
} from '@/services/studyData';

export { MATH_QUIZ, CHEMISTRY_QUIZ, BIOLOGY_QUIZ };

interface QuizViewProps {
  title: string;
  subject: SubjectKey;
  routeId: string;
  questions: QuizQuestion[];
}

export const QuizView: React.FC<QuizViewProps> = ({ title, subject, routeId, questions }) => {
  const { logActivity } = useStudy();
  const subjectDef = SUBJECTS[subject];

  const [modeTab, setModeTab] = useState<'quiz' | 'flashcards'>('quiz');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [scratchpad, setScratchpad] = useState('');

  // Chemistry molarity interactive helper state
  const [moles, setMoles] = useState('0.5');
  const [volumeL, setVolumeL] = useState('2.0');

  // Biology flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const currentQuestion = questions[currentIdx];
  const selectedForCurrent = answers[currentQuestion?.id];
  const isAnsweredCurrent = selectedForCurrent !== undefined;
  const answeredCount = Object.keys(answers).length;

  const computedMolarity = (() => {
    const n = parseFloat(moles);
    const v = parseFloat(volumeL);
    if (!Number.isFinite(n) || !Number.isFinite(v) || v <= 0) return '—';
    return `${(n / v).toFixed(3)} M`;
  })();

  const handleSelect = (optionIdx: number) => {
    if (isSubmitted || isAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const handleFinish = () => {
    const correctCount = questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctAnswer ? 1 : 0),
      0
    );
    const pct = Math.round((correctCount / questions.length) * 100);
    const elapsedMins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));

    logActivity({
      routeId,
      title,
      subject,
      duration: `${elapsedMins}m`,
      minutes: elapsedMins,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: `${pct}%`,
      numericScore: pct,
      kind: 'quiz',
      review: questions.map((q) => ({
        question: q.question,
        selectedOption: answers[q.id] !== undefined ? q.options[answers[q.id]] : 'Unanswered',
        correctOption: q.options[q.correctAnswer],
        isCorrect: answers[q.id] === q.correctAnswer,
        explanation: q.explanation,
      })),
    });

    setIsSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIdx(0);
    setIsSubmitted(false);
    setStartedAt(Date.now());
  };

  // Keyboard shortcuts 1–4 and Enter
  useEffect(() => {
    if (modeTab !== 'quiz' || isSubmitted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < currentQuestion.options.length && !isAnsweredCurrent) {
          handleSelect(idx);
        }
      } else if (e.key === 'Enter' && isAnsweredCurrent) {
        if (currentIdx < questions.length - 1) setCurrentIdx((i) => i + 1);
        else handleFinish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modeTab, isSubmitted, currentIdx, isAnsweredCurrent, currentQuestion, questions.length]);

  const correctTotal = questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctAnswer ? 1 : 0),
    0
  );
  const scorePct = Math.round((correctTotal / questions.length) * 100);

  return (
    <AppShell
      title={title}
      subtitle={`${subject} · ${questions.length} mastery questions`}
      backTo={subjectDef.progressPath}
      action={
        subject === 'Biology' ? (
          <div className="flex rounded-lg border border-line bg-elevated p-0.5 text-[12px] font-medium">
            <button
              type="button"
              onClick={() => setModeTab('quiz')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                modeTab === 'quiz' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
              }`}
            >
              Quiz
            </button>
            <button
              type="button"
              onClick={() => setModeTab('flashcards')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                modeTab === 'flashcards' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
              }`}
            >
              Cards
            </button>
          </div>
        ) : undefined
      }
    >
      {subject === 'Biology' && modeTab === 'flashcards' ? (
        <div className="mx-auto max-w-2xl space-y-6 fade-in">
          <div className="flex items-center justify-between text-[13px] text-muted">
            <span>
              Card {cardIdx + 1} of {BIOLOGY_FLASHCARDS.length}
            </span>
            <span>{BIOLOGY_FLASHCARDS[cardIdx].phase}</span>
          </div>

          <button
            type="button"
            onClick={() => setCardFlipped((f) => !f)}
            className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-surface p-8 text-center transition-colors hover:border-accent"
          >
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-accent">
              {cardFlipped ? 'Definition' : 'Concept'}
            </p>
            <h2 className="mt-4 font-display text-[28px] sm:text-[32px] font-semibold text-ink">
              {cardFlipped ? BIOLOGY_FLASHCARDS[cardIdx].keyCue : BIOLOGY_FLASHCARDS[cardIdx].front}
            </h2>
            {cardFlipped && (
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
                {BIOLOGY_FLASHCARDS[cardIdx].back}
              </p>
            )}
            <span className="mt-8 text-[12.5px] text-faint">
              Click card to {cardFlipped ? 'show term' : 'reveal explanation'}
            </span>
          </button>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i - 1 + BIOLOGY_FLASHCARDS.length) % BIOLOGY_FLASHCARDS.length);
                setCardFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-[13.5px] font-medium text-ink hover:bg-subtle transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i + 1) % BIOLOGY_FLASHCARDS.length);
                setCardFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
            >
              Next card
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : isSubmitted ? (
        <div className="mx-auto max-w-3xl space-y-6 fade-in">
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-accent">
              Session Recorded
            </p>
            <p className="mt-2 font-mono text-[56px] font-semibold leading-none tabular-nums text-ink">
              {scorePct}%
            </p>
            <p className="mt-2 text-[15px] text-muted">
              You answered {correctTotal} of {questions.length} questions accurately.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-elevated px-4 py-2.5 text-[14px] font-medium text-ink hover:bg-subtle transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Retake quiz
              </button>
              <Link
                to="/inside/recent-activities"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[14px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
              >
                View history
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface divide-y divide-line overflow-hidden">
            {questions.map((q, idx) => {
              const userChoice = answers[q.id];
              const ok = userChoice === q.correctAnswer;
              return (
                <div key={q.id} className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-[14.5px] font-semibold text-ink">
                      {idx + 1}. {q.question}
                    </p>
                    {ok ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </div>
                  <p className="text-[13.5px] text-muted">
                    Correct: <span className="font-medium text-ink">{q.options[q.correctAnswer]}</span>
                    {!ok && userChoice !== undefined && (
                      <span className="ml-2 text-rose-600 dark:text-rose-400">
                        · You chose: {q.options[userChoice]}
                      </span>
                    )}
                  </p>
                  <p className="text-[13px] leading-relaxed text-faint">{q.explanation}</p>
                  {!ok && (
                    <Link
                      to={`/inside/ai-pages?subject=${encodeURIComponent(subject)}&prompt=${encodeURIComponent(
                        `Explain this ${subject} question step by step: "${q.question}" (Correct answer: ${q.options[q.correctAnswer]})`
                      )}`}
                      className="inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-medium text-accent hover:text-accent-hover"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Ask tutor to explain
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 fade-in">
          {/* Main Question Area */}
          <div className="lg:col-span-8 space-y-5">
            {/* Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {questions.map((q, idx) => {
                  const ans = answers[q.id];
                  const isCurrent = idx === currentIdx;
                  const answered = ans !== undefined;
                  const ok = answered && ans === q.correctAnswer;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 w-8 rounded-lg font-mono text-[12px] font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-accent text-accent-ink'
                          : answered
                          ? ok
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                          : 'border border-line bg-surface text-muted hover:text-ink'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[12.5px] tabular-nums text-muted">
                {answeredCount}/{questions.length} answered
              </span>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-8 space-y-5 min-w-0">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-faint">
                  {currentQuestion.topic} · Question {currentIdx + 1}
                </p>
                <h2 className="mt-2 break-words font-display text-[21px] sm:text-[26px] font-medium leading-snug text-ink">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedForCurrent === idx;
                  const isCorrect = idx === currentQuestion.correctAnswer;
                  let styleClass =
                    'border-line bg-elevated text-ink hover:border-line-strong hover:bg-subtle';
                  if (isAnsweredCurrent) {
                    if (isCorrect) {
                      styleClass =
                        'border-emerald-600/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      styleClass =
                        'border-rose-600/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                    } else {
                      styleClass = 'border-line bg-elevated text-muted opacity-70';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnsweredCurrent}
                      onClick={() => handleSelect(idx)}
                      className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] sm:text-[14.5px] font-medium transition-colors ${styleClass}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-[12px] text-faint shrink-0">{idx + 1}</span>
                        <span className="break-words">{option}</span>
                      </span>
                      {isAnsweredCurrent && isCorrect && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isAnsweredCurrent && isSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnsweredCurrent && (
                <div className="rounded-xl border border-line bg-elevated p-4 space-y-2 fade-in">
                  <p className="text-[13px] font-semibold text-ink">
                    {selectedForCurrent === currentQuestion.correctAnswer
                      ? 'Correct — well reasoned'
                      : 'Review explanation'}
                  </p>
                  <p className="text-[13.5px] leading-relaxed text-muted">
                    {currentQuestion.explanation}
                  </p>
                  <Link
                    to={`/inside/ai-pages?subject=${encodeURIComponent(subject)}&prompt=${encodeURIComponent(
                      `Walk me through this ${subject} question: "${currentQuestion.question}"`
                    )}`}
                    className="inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-medium text-accent hover:text-accent-hover"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    Deep-dive with AI Tutor
                  </Link>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-line pt-4">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3.5 py-2 text-[13.5px] font-medium text-ink disabled:opacity-40 hover:bg-subtle transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
                  >
                    Finish & score
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Domain-Native Companion Panel (distinct per subject!) */}
          <aside className="lg:col-span-4 space-y-5">
            {subject === 'Mathematics' && (
              <>
                <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
                  <h3 className="font-display text-[17px] font-semibold text-ink">Scratchpad</h3>
                  <textarea
                    rows={5}
                    value={scratchpad}
                    onChange={(e) => setScratchpad(e.target.value)}
                    placeholder="Draft steps, derivatives, or matrix determinants here…"
                    className="w-full rounded-lg border border-line bg-elevated p-3 font-mono text-[13px] text-ink placeholder:text-faint focus:border-accent focus:outline-none resize-none"
                  />
                </div>
                <div className="rounded-2xl border border-line bg-surface p-5">
                  <h3 className="font-display text-[17px] font-semibold text-ink mb-3">
                    Formula quick reference
                  </h3>
                  <div className="divide-y divide-line">
                    {subjectDef.formulas.slice(0, 5).map((f) => (
                      <div key={f.name} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-[12px] text-muted">{f.name}</p>
                        <p className="font-mono text-[13px] font-medium text-ink">{f.formula}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {subject === 'Chemistry' && (
              <>
                <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-[17px] font-semibold text-ink">
                      Molarity Calculator
                    </h3>
                    <p className="text-[12.5px] text-muted">Compute M = n / V on the fly</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-[12px] text-muted space-y-1">
                      Moles (mol)
                      <input
                        type="number"
                        step="0.1"
                        value={moles}
                        onChange={(e) => setMoles(e.target.value)}
                        className="w-full rounded-lg border border-line bg-elevated px-3 py-1.5 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
                      />
                    </label>
                    <label className="text-[12px] text-muted space-y-1">
                      Volume (L)
                      <input
                        type="number"
                        step="0.1"
                        value={volumeL}
                        onChange={(e) => setVolumeL(e.target.value)}
                        className="w-full rounded-lg border border-line bg-elevated px-3 py-1.5 font-mono text-[13.5px] text-ink focus:border-accent focus:outline-none"
                      />
                    </label>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-line pt-3">
                    <span className="text-[12.5px] text-muted">Concentration</span>
                    <span className="font-mono text-[18px] font-semibold tabular-nums text-ink">
                      {computedMolarity}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-line bg-surface p-5">
                  <h3 className="font-display text-[17px] font-semibold text-ink mb-3">
                    Common elements
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {COMMON_ELEMENTS.map((el) => (
                      <div key={el.symbol} className="rounded-lg border border-line bg-elevated p-2 text-center">
                        <p className="font-mono text-[10px] text-faint">{el.number}</p>
                        <p className="font-display text-[17px] font-semibold leading-tight text-ink">
                          {el.symbol}
                        </p>
                        <p className="truncate text-[10px] text-muted">{el.mass}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {subject === 'Biology' && (
              <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
                <h3 className="font-display text-[17px] font-semibold text-ink">
                  Quick memory cues
                </h3>
                <p className="text-[13px] text-muted">
                  Switch to{' '}
                  <button
                    type="button"
                    onClick={() => setModeTab('flashcards')}
                    className="font-medium text-accent underline"
                  >
                    Cards
                  </button>{' '}
                  anytime to review mitosis steps.
                </p>
                <div className="divide-y divide-line pt-1">
                  {BIOLOGY_FLASHCARDS.slice(0, 4).map((fc) => (
                    <div key={fc.id} className="py-2.5">
                      <p className="text-[13px] font-semibold text-ink">{fc.front}</p>
                      <p className="text-[12.5px] text-muted">{fc.keyCue}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {subject !== 'Mathematics' && subject !== 'Chemistry' && subject !== 'Biology' && (
              <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
                <h3 className="font-display text-[17px] font-semibold text-ink">
                  Key notes &amp; facts
                </h3>
                <div className="divide-y divide-line">
                  {subjectDef.formulas.map((item) => (
                    <div key={item.name} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="text-[12px] text-muted">{item.name}</p>
                      <p className="break-words font-mono text-[13px] font-medium text-ink">
                        {item.formula}
                      </p>
                      <p className="text-[12px] text-faint">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </AppShell>
  );
};
