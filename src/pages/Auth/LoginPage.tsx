import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SubjectImage } from '@/components/SubjectImage';
import { NoticeModal } from '@/components/NoticeModal';
import { auth, isFirebaseConfigured } from '@/config/firebaseconfig';
import { useStudy } from '@/context/StudyContext';
import { HERO_IMAGE } from '@/services/studyData';
import { ValidationUtils } from '@/utils/validation';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateProfile, isDark, setTheme } = useStudy();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ValidationUtils.validateEmail(email)) {
      setNotice({ title: 'Invalid email', message: 'Please enter a valid email address.' });
      return;
    }
    if (!password) {
      setNotice({ title: 'Password required', message: 'Please enter your password.' });
      return;
    }

    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        updateProfile({ email: cred.user.email || email.trim() });
      } else {
        updateProfile({ email: email.trim() });
      }
      navigate('/inside/Home');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.';
      setNotice({ title: 'Sign in failed', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-canvas text-ink lg:grid-cols-12">
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:p-14">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="font-display text-[19px] font-semibold text-ink">StudyMate</span>
          </Link>
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:text-ink"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md py-12">
          <h1 className="font-display text-[36px] font-medium tracking-tight text-ink">
            Welcome back
          </h1>
          <p className="mt-2 text-[14.5px] text-muted">
            Sign in to resume your study schedule, focus logs, and AI tutor threads.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-[13px] font-semibold text-ink">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-[13px] font-semibold text-ink">
                  Password
                </label>
                <Link
                  to="/Auth/forgot-password"
                  className="text-[12.5px] font-medium text-accent hover:text-accent-hover"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-line bg-surface px-3.5 pr-10 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent py-2.5 text-[14.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-[13.5px] text-muted">
            New to StudyMate?{' '}
            <Link to="/Auth/signup" className="font-medium text-accent hover:text-accent-hover">
              Create an account
            </Link>
          </p>
        </div>

        <p className="text-[12.5px] text-faint">StudyMate AI · Local-first study workspace</p>
      </div>

      <div className="hidden lg:block lg:col-span-6 p-6">
        <div className="relative h-full overflow-hidden rounded-2xl border border-line">
          <SubjectImage src={HERO_IMAGE} alt="Sunlit study desk" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="font-display text-[26px] font-medium leading-snug">
              Consistent daily sprints beat last-minute cramming every time.
            </p>
          </div>
        </div>
      </div>

      <NoticeModal
        visible={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
      />
    </div>
  );
};
