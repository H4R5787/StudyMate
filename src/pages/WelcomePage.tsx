import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, MessageSquareText, Moon, Sun } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SubjectIconBadge } from '@/components/StudyIcons';
import { SubjectImage } from '@/components/SubjectImage';
import { useStudy } from '@/context/StudyContext';
import { HERO_IMAGE, SUBJECT_LIST } from '@/services/studyData';

export const WelcomePage: React.FC = () => {
  const { isDark, setTheme } = useStudy();

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-canvas text-ink flex flex-col">
      {/* Compact Header */}
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-10">
          <Link to="/" className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <BrandMark className="h-7 w-7 shrink-0" />
            <span className="font-display text-[18px] sm:text-[20px] font-semibold tracking-tight text-ink">
              StudyMate
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-muted">
            <a href="#subjects" className="hover:text-ink transition-colors whitespace-nowrap">
              Subjects
            </a>
            <a href="#features" className="hover:text-ink transition-colors whitespace-nowrap">
              Features
            </a>
            <Link to="/inside/ai-pages" className="hover:text-ink transition-colors whitespace-nowrap">
              AI Tutor
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-ink hover:bg-subtle transition-colors shrink-0"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/Auth/login"
              className="hidden sm:inline-flex items-center px-3 py-2 text-[13.5px] font-medium text-ink hover:text-accent transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>
            <Link
              to="/inside/Home"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 sm:px-4 py-2 text-[13px] sm:text-[13.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0"
            >
              Start
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="min-w-0 lg:col-span-6 space-y-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-accent">
                Student Study App
              </p>
              <h1 className="font-display text-[34px] sm:text-[48px] lg:text-[58px] font-medium leading-[1.08] tracking-[-0.02em] text-ink">
                Study smarter, every single day.
              </h1>
              <p className="max-w-[500px] text-[15.5px] sm:text-[16.5px] leading-[1.65] text-muted">
                One simple app for students to use a study timer, practice quizzes, track finished chapters, and ask an AI Tutor for easy explanations.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <Link
                  to="/inside/Home"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-[14.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
                >
                  Open StudyMate
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/Auth/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-6 py-3 text-[14.5px] font-medium text-ink hover:bg-subtle transition-colors"
                >
                  Create account
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                <SubjectImage
                  src={HERO_IMAGE}
                  alt="Study desk with textbooks and notebook"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Simple Features Strip */}
        <section id="features" className="border-y border-line bg-elevated">
          <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10">
            <div className="grid gap-8 md:grid-cols-3 md:gap-12">
              <div className="space-y-2">
                <Clock className="h-5 w-5 text-accent" strokeWidth={2} />
                <h2 className="font-display text-[19px] font-semibold text-ink">
                  Study Timer
                </h2>
                <p className="text-[14px] leading-relaxed text-muted">
                  Pick 15, 25, or 50 minutes to study without distractions. Your study hours save automatically when the timer ends.
                </p>
              </div>
              <div className="space-y-2">
                <BookOpen className="h-5 w-5 text-accent" strokeWidth={2} />
                <h2 className="font-display text-[19px] font-semibold text-ink">
                  Quizzes & Notes
                </h2>
                <p className="text-[14px] leading-relaxed text-muted">
                  Practice Math, Physics, Chemistry, and Biology with easy calculators, formula sheets, and flashcards built right in.
                </p>
              </div>
              <div className="space-y-2">
                <MessageSquareText className="h-5 w-5 text-accent" strokeWidth={2} />
                <h2 className="font-display text-[19px] font-semibold text-ink">
                  AI Tutor Help
                </h2>
                <p className="text-[14px] leading-relaxed text-muted">
                  Stuck on homework? Ask for a simple explanation, a small hint, a quick quiz, or short exam notes anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Subjects Grid */}
        <section id="subjects" className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="mb-8">
            <h2 className="font-display text-[28px] sm:text-[32px] font-medium tracking-tight text-ink">
              Your 8 Subjects
            </h2>
            <p className="mt-1 text-[14.5px] text-muted">
              Tap any subject to see topics, formulas, and practice quizzes.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SUBJECT_LIST.map((subject) => (
              <Link
                key={subject.key}
                to={subject.progressPath}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-strong"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-subtle">
                  <SubjectImage
                    src={subject.image}
                    alt={subject.title}
                    accentHex={subject.accentHex}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-2.5">
                    <SubjectIconBadge subject={subject.key} size="sm" />
                    <h3 className="font-display text-[18px] font-semibold text-ink">
                      {subject.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted flex-1">
                    {subject.subtitle}
                  </p>
                  <div className="mt-3 pt-3 border-t border-line flex items-center justify-between text-[12.5px] font-medium text-accent">
                    <span>{subject.syllabus.length} topics</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-6">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 text-[13px] text-faint sm:flex-row sm:px-6 lg:px-10">
          <p>© {new Date().getFullYear()} StudyMate AI</p>
          <div className="flex items-center gap-5">
            <Link to="/Auth/login" className="hover:text-ink transition-colors">Sign in</Link>
            <Link to="/Auth/signup" className="hover:text-ink transition-colors">Sign up</Link>
            <Link to="/inside/Home" className="hover:text-ink transition-colors">Home</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
