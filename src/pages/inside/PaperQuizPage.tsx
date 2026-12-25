import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  MessageSquareText,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MarkdownText } from '@/components/MarkdownText';
import { NoticeModal } from '@/components/NoticeModal';
import { useStudy } from '@/context/StudyContext';
import { SUBJECT_LIST } from '@/services/studyData';
import { ExtractedPaperQuestion, ParsedPaperResult, parseQuestionSheetText } from '@/utils/paperParser';

const SAVED_PAPERS_KEY = '@studymate_saved_papers';

interface SavedPaper extends ParsedPaperResult {
  id: string;
  createdAt: number;
}

const SAMPLE_SHEET = `1. What is the derivative of f(x) = 5x² + 2x?
A) 10x + 2
B) 5x + 2
C) 10x² + 2
D) 5x²
Answer: A

2. Which organelle produces most of the cell's ATP energy?
A) Ribosome
B) Golgi apparatus
C) Mitochondrion
D) Lysosome
Answer: C

3. Which SQL keyword is used to filter rows in a query?
A) ORDER BY
B) WHERE
C) GROUP
D) JOIN
Answer: B

4. What is the latitude of the Equator?
A) 23.5° N
B) 0°
C) 90° N
D) 180°
Answer: B`;

function readSavedPapers(): SavedPaper[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PAPERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function writeSavedPapers(papers: SavedPaper[]): void {
  try {
    window.localStorage.setItem(SAVED_PAPERS_KEY, JSON.stringify(papers.slice(0, 15)));
  } catch {}
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const PaperQuizPage: React.FC = () => {
  const { logActivity } = useStudy();

  const [savedPapers, setSavedPapers] = useState<SavedPaper[]>(() => readSavedPapers());
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [subjectHint, setSubjectHint] = useState('Auto-detect');
  const [isLoading, setIsLoading] = useState(false);

  const [activePaper, setActivePaper] = useState<SavedPaper | null>(null);
  const [viewMode, setViewMode] = useState<'answers' | 'quiz'>('answers');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizStartTime, setQuizStartTime] = useState<number>(Date.now());
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    writeSavedPapers(savedPapers);
  }, [savedPapers]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setNotice({
        title: 'File is too large',
        message: 'Please choose a PDF, photo, or text file smaller than 10 MB.',
      });
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const openPaper = (paper: SavedPaper, mode: 'answers' | 'quiz' = 'answers') => {
    setActivePaper(paper);
    setViewMode(mode);
    setCurrentIdx(0);
    setShowAnswer(true);
    setQuizAnswers({});
    setQuizFinished(false);
    setQuizStartTime(Date.now());
  };

  const handleProcess = async () => {
    if (inputMode === 'upload' && !selectedFile) {
      setNotice({
        title: 'Upload a file first',
        message: 'Choose a PDF, image photo, or text file of your question paper.',
      });
      return;
    }
    if (inputMode === 'paste' && !pastedText.trim()) {
      setNotice({
        title: 'Add your questions',
        message: 'Paste your question sheet text or tap "Try sample paper" to see how it works.',
      });
      return;
    }

    setIsLoading(true);
    try {
      let body: Record<string, string> = { subject: subjectHint };

      if (inputMode === 'upload' && selectedFile) {
        const nameLower = selectedFile.name.toLowerCase();
        const isText =
          selectedFile.type.startsWith('text/') ||
          nameLower.endsWith('.txt') ||
          nameLower.endsWith('.md') ||
          nameLower.endsWith('.csv');

        if (isText) {
          const textContent = await selectedFile.text();
          body = { ...body, fileName: selectedFile.name, text: textContent };
        } else {
          const base64 = await fileToBase64(selectedFile);
          body = {
            ...body,
            fileName: selectedFile.name,
            mimeType: selectedFile.type || (nameLower.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
            fileBase64: base64,
          };
        }
      } else {
        body = { ...body, fileName: 'Pasted Question Sheet', text: pastedText.trim() };
      }

      const res = await fetch('/api/paper-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setNotice({
          title: 'Could not read paper yet',
          message: data?.error || 'Please try again or paste the question text directly.',
        });
        return;
      }

      if (!data?.questions || data.questions.length === 0) {
        setNotice({
          title: 'No questions found',
          message:
            data?.note ||
            'Try numbering your questions clearly (1., 2., 3.) or uploading a sharper image.',
        });
        return;
      }

      const saved: SavedPaper = {
        id: `paper_${Date.now()}`,
        createdAt: Date.now(),
        title: data.title || 'Question Sheet',
        subject: data.subject || 'General',
        source: data.source === 'gemini' ? 'gemini' : 'parser',
        questions: data.questions as ExtractedPaperQuestion[],
        note: data.note,
      };
      setSavedPapers((prev) => [saved, ...prev]);
      openPaper(saved, 'answers');
    } catch {
      if (inputMode === 'paste' && pastedText.trim()) {
        const localParsed = parseQuestionSheetText(pastedText.trim(), 'Pasted Question Sheet');
        if (localParsed.questions.length > 0) {
          const saved: SavedPaper = {
            ...localParsed,
            id: `paper_${Date.now()}`,
            createdAt: Date.now(),
          };
          setSavedPapers((prev) => [saved, ...prev]);
          openPaper(saved, 'answers');
          return;
        }
      }
      setNotice({
        title: 'Connection error',
        message: 'Could not process your question sheet right now. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinishQuiz = () => {
    if (!activePaper) return;
    const scorable = activePaper.questions.filter((q) => q.options.length > 0 && q.correctAnswerIndex >= 0);
    const total = scorable.length || activePaper.questions.length;
    const correct = scorable.reduce(
      (sum, q) => sum + (quizAnswers[q.number] === q.correctAnswerIndex ? 1 : 0),
      0
    );
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const mins = Math.max(1, Math.round((Date.now() - quizStartTime) / 60000));

    logActivity({
      routeId: 'paper-quiz',
      title: `Paper Quiz: ${activePaper.title}`,
      subject: activePaper.subject,
      duration: `${mins}m`,
      minutes: mins,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: `${pct}%`,
      numericScore: pct,
      kind: 'quiz',
      review: scorable.map((q) => ({
        question: q.question,
        selectedOption:
          quizAnswers[q.number] !== undefined ? q.options[quizAnswers[q.number]] : 'Unanswered',
        correctOption: q.options[q.correctAnswerIndex],
        isCorrect: quizAnswers[q.number] === q.correctAnswerIndex,
        explanation: q.explanation,
      })),
    });

    setQuizFinished(true);
  };

  const currentQ = activePaper?.questions[currentIdx];

  return (
    <AppShell
      title="Paper Quiz & Solver"
      subtitle="Upload a question sheet to read answers one by one or play as a quiz"
      action={
        activePaper ? (
          <button
            type="button"
            onClick={() => setActivePaper(null)}
            className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 sm:px-3.5 text-[12.5px] sm:text-[13px] font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
          >
            <FileUp className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Upload new</span>
          </button>
        ) : undefined
      }
    >
      {!activePaper ? (
        <div className="mx-auto max-w-3xl space-y-6 fade-in min-w-0">
          {/* Upload / Paste Card */}
          <section className="rounded-2xl border border-line bg-surface p-4 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex rounded-lg border border-line bg-elevated p-0.5 text-[13px] font-medium">
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className={`rounded-md px-3.5 py-1.5 transition-colors ${
                    inputMode === 'upload' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('paste')}
                  className={`rounded-md px-3.5 py-1.5 transition-colors ${
                    inputMode === 'paste' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Paste Text
                </button>
              </div>

              <select
                aria-label="Subject hint"
                value={subjectHint}
                onChange={(e) => setSubjectHint(e.target.value)}
                className="rounded-lg border border-line bg-elevated px-3 py-1.5 text-[13px] font-medium text-ink focus:border-accent focus:outline-none"
              >
                <option value="Auto-detect">Auto-detect subject</option>
                {SUBJECT_LIST.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            {inputMode === 'upload' ? (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-elevated px-4 py-10 text-center transition-colors hover:border-accent">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileUp className="h-6 w-6" />
                </span>
                <p className="mt-3 text-[15px] font-semibold text-ink">
                  {selectedFile ? selectedFile.name : 'Tap to upload your question paper'}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Supports PDF, Photo (JPG/PNG), or Text (.txt) up to 10 MB
                </p>
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp,text/plain,.md,.txt"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="paste-questions" className="text-[13px] font-semibold text-ink">
                    Paste questions from your sheet
                  </label>
                  <button
                    type="button"
                    onClick={() => setPastedText(SAMPLE_SHEET)}
                    className="text-[12.5px] font-medium text-accent hover:text-accent-hover whitespace-nowrap"
                  >
                    Try sample paper
                  </button>
                </div>
                <textarea
                  id="paste-questions"
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`1. What is the derivative of x²?\nA) x\nB) 2x\nC) x³\nD) 2`}
                  className="w-full min-w-0 rounded-xl border border-line bg-elevated p-3.5 font-mono text-[13px] leading-relaxed text-ink placeholder:text-faint focus:border-accent focus:outline-none resize-y"
                />
              </div>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={handleProcess}
              className="w-full rounded-xl bg-accent py-3 text-[14.5px] font-semibold text-accent-ink hover:bg-accent-hover transition-colors disabled:opacity-60"
            >
              {isLoading ? 'Reading questions & writing answers…' : 'Get Questions & Answers'}
            </button>

            <p className="text-center text-[12.5px] text-faint">
              Works with numbered papers and multiple-choice sheets. Connect{' '}
              <span className="font-mono">GEMINI_API_KEY</span> in Settings &gt; Secrets to automatically scan PDFs and photos.
            </p>
          </section>

          {/* Saved Papers */}
          {savedPapers.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
              <h2 className="font-display text-[19px] font-semibold text-ink mb-3">
                Saved Question Sheets
              </h2>
              <div className="divide-y divide-line">
                {savedPapers.map((paper) => (
                  <div
                    key={paper.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-ink">{paper.title}</p>
                        <p className="text-[12px] text-muted">
                          {paper.subject} · {paper.questions.length} questions
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pl-12 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => openPaper(paper, 'answers')}
                        className="rounded-lg bg-accent-soft px-3 py-1.5 text-[12.5px] font-medium text-accent hover:bg-accent hover:text-accent-ink transition-colors"
                      >
                        Answers
                      </button>
                      <button
                        type="button"
                        onClick={() => openPaper(paper, 'quiz')}
                        className="rounded-lg border border-line bg-elevated px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-subtle transition-colors"
                      >
                        Quiz
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${paper.title}`}
                        onClick={() => setSavedPapers((prev) => prev.filter((p) => p.id !== paper.id))}
                        className="rounded-lg border border-line bg-elevated p-1.5 text-faint hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Viewer: One-by-One Answers OR Playable Quiz */
        <div className="mx-auto max-w-3xl space-y-5 fade-in min-w-0">
          {/* Paper Header & Mode Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-accent">
                {activePaper.subject} · {activePaper.questions.length} questions
              </p>
              <h2 className="truncate font-display text-[19px] font-semibold text-ink">
                {activePaper.title}
              </h2>
            </div>

            <div className="flex rounded-lg border border-line bg-elevated p-0.5 text-[12.5px] font-medium shrink-0">
              <button
                type="button"
                onClick={() => {
                  setViewMode('answers');
                  setQuizFinished(false);
                }}
                className={`flex-1 sm:flex-none rounded-md px-3 py-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'answers' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                Answers 1-by-1
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('quiz');
                  setCurrentIdx(0);
                  setQuizAnswers({});
                  setQuizFinished(false);
                  setQuizStartTime(Date.now());
                }}
                className={`flex-1 sm:flex-none rounded-md px-3 py-1.5 transition-colors whitespace-nowrap ${
                  viewMode === 'quiz' ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                Take Quiz
              </button>
            </div>
          </div>

          {activePaper.note && (
            <p className="rounded-xl border border-line bg-elevated px-4 py-2.5 text-[12.5px] text-muted">
              {activePaper.note}
            </p>
          )}

          {/* Question Number Stepper */}
          {!quizFinished && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activePaper.questions.map((q, idx) => {
                const isCurr = idx === currentIdx;
                const answered = quizAnswers[q.number] !== undefined;
                const ok = answered && quizAnswers[q.number] === q.correctAnswerIndex;
                return (
                  <button
                    key={q.number}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 w-8 rounded-lg font-mono text-[12px] font-semibold transition-colors ${
                      isCurr
                        ? 'bg-accent text-accent-ink'
                        : viewMode === 'quiz' && answered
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
          )}

          {/* Main Card */}
          {viewMode === 'quiz' && quizFinished ? (
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 text-center space-y-4">
              {(() => {
                const scorable = activePaper.questions.filter((q) => q.options.length > 0 && q.correctAnswerIndex >= 0);
                const correct = scorable.reduce(
                  (sum, q) => sum + (quizAnswers[q.number] === q.correctAnswerIndex ? 1 : 0),
                  0
                );
                const total = scorable.length || 1;
                const pct = Math.round((correct / total) * 100);
                return (
                  <>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-accent">
                      Quiz Saved to History
                    </p>
                    <p className="font-mono text-[52px] font-semibold leading-none tabular-nums text-ink">
                      {pct}%
                    </p>
                    <p className="text-[15px] text-muted">
                      You got {correct} out of {total} right.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizFinished(false);
                          setCurrentIdx(0);
                          setQuizStartTime(Date.now());
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-4 py-2 text-[14px] font-medium text-ink hover:bg-subtle"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Try again
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode('answers');
                          setShowAnswer(true);
                          setCurrentIdx(0);
                        }}
                        className="rounded-lg bg-accent px-4 py-2 text-[14px] font-medium text-accent-ink hover:bg-accent-hover"
                      >
                        See all answers
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            currentQ && (
              <article className="rounded-2xl border border-line bg-surface p-5 sm:p-7 space-y-5 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-faint">
                      Question {currentIdx + 1} of {activePaper.questions.length} · {currentQ.topic}
                    </p>
                    <h3 className="mt-2 break-words font-display text-[21px] sm:text-[24px] font-medium leading-snug text-ink">
                      {currentQ.question}
                    </h3>
                  </div>

                  {viewMode === 'answers' && (
                    <button
                      type="button"
                      onClick={() => setShowAnswer((v) => !v)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-subtle"
                    >
                      {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      <span className="hidden sm:inline">{showAnswer ? 'Hide' : 'Show'}</span>
                    </button>
                  )}
                </div>

                {/* Options List */}
                {currentQ.options.length > 0 && (
                  <div className="space-y-2.5">
                    {currentQ.options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const isCorrect = idx === currentQ.correctAnswerIndex;
                      const chosenIdx = quizAnswers[currentQ.number];
                      const isSelected = chosenIdx === idx;
                      const answered = chosenIdx !== undefined;

                      let cls = 'border-line bg-elevated text-ink';
                      if (viewMode === 'answers') {
                        if (showAnswer && isCorrect) {
                          cls = 'border-emerald-600/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                        }
                      } else if (answered) {
                        if (isCorrect) {
                          cls = 'border-emerald-600/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                        } else if (isSelected && !isCorrect) {
                          cls = 'border-rose-600/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                        } else {
                          cls = 'border-line bg-elevated text-muted opacity-70';
                        }
                      } else {
                        cls = 'border-line bg-elevated text-ink hover:border-accent cursor-pointer';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={viewMode === 'answers' || answered}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [currentQ.number]: idx }))
                          }
                          className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left text-[14px] font-medium transition-colors ${cls}`}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="font-mono text-[12px] text-faint shrink-0">{letter})</span>
                            <span className="break-words">{opt}</span>
                          </span>
                          {((viewMode === 'answers' && showAnswer && isCorrect) ||
                            (viewMode === 'quiz' && answered && isCorrect)) && (
                            <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {viewMode === 'quiz' && answered && isSelected && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Answer & Step-by-Step Solution Box */}
                {((viewMode === 'answers' && showAnswer) ||
                  (viewMode === 'quiz' && quizAnswers[currentQ.number] !== undefined)) && (
                  <div className="rounded-xl border border-line bg-elevated p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-accent">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Answer</span>
                    </div>
                    <p className="break-words text-[15px] font-semibold text-ink">
                      {currentQ.answerText}
                    </p>
                    <div className="border-t border-line pt-2.5">
                      <MarkdownText content={currentQ.explanation} />
                    </div>
                    <Link
                      to={`/inside/ai-pages?subject=${encodeURIComponent(
                        activePaper.subject
                      )}&prompt=${encodeURIComponent(
                        `Explain this question clearly step by step: "${currentQ.question}"`
                      )}`}
                      className="inline-flex items-center gap-1.5 pt-1 text-[12.5px] font-medium text-accent hover:text-accent-hover"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Ask AI Tutor to explain more
                    </Link>
                  </div>
                )}

                {/* Next / Back Bar */}
                <div className="flex items-center justify-between border-t border-line pt-4">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3.5 py-2 text-[13.5px] font-medium text-ink disabled:opacity-40 hover:bg-subtle"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  {currentIdx < activePaper.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover"
                    >
                      Next question
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : viewMode === 'quiz' ? (
                    <button
                      type="button"
                      onClick={handleFinishQuiz}
                      className="rounded-lg bg-accent px-5 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover"
                    >
                      Finish & Score
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewMode('quiz')}
                      className="rounded-lg bg-accent px-4 py-2 text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover"
                    >
                      Practice as Quiz
                    </button>
                  )}
                </div>
              </article>
            )
          )}
        </div>
      )}

      <NoticeModal
        visible={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
      />
    </AppShell>
  );
};
