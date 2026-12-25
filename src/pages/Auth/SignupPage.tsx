import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SubjectImage } from '@/components/SubjectImage';
import { NoticeModal } from '@/components/NoticeModal';
import { auth, isFirebaseConfigured } from '@/config/firebaseconfig';
import { useStudy } from '@/context/StudyContext';
import { HERO_IMAGE } from '@/services/studyData';
import { ValidationUtils } from '@/utils/validation';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateProfile, isDark, setTheme } = useStudy();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  const strengthScore = (() => {
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
    if (/\d/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNotice({ title: 'Name required', message: 'Please enter your full name.' });
      return;
    }
    if (!ValidationUtils.validateEmail(email)) {
      setNotice({ title: 'Invalid email', message: 'Please provide a valid email address.' });
      return;
    }
    const pwCheck = ValidationUtils.validatePassword(password);
    if (!pwCheck.isValid) {
      setNotice({
        title: 'Weak password',
        message: pwCheck.error || 'Password must be at least 6 characters long.',
      });
      return;
    }
    if (password !== confirm) {
      setNotice({ title: 'Passwords do not match', message: 'Please confirm your password accurately.' });
      return;
    }

    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
      updateProfile({ name: name.trim(), email: email.trim() });
      navigate('/Auth/form-ai');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to create your account.';
      setNotice({ title: 'Sign up failed', message: msg });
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

        <div className="mx-auto w-full max-w-md py-10">
          <h1 className="font-display text-[36px] font-medium tracking-tight text-ink">
            Create your account
          </h1>
          <p className="mt-2 text-[14.5px] text-muted">
            Personalize your study subjects, daily focus targets, and academic profile.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="su-name" className="text-[13px] font-semibold text-ink">Full name</label>
              <input
                id="su-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="su-email" className="text-[13px] font-semibold text-ink">Email</label>
              <input
                id="su-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="su-pass" className="text-[13px] font-semibold text-ink">Password</label>
              <div className="relative">
                <input
                  id="su-pass"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
              {password.length > 0 && (
                <div className="flex items-center gap-1.5 pt-1">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        strengthScore >= level
                          ? strengthScore <= 1
                            ? 'bg-rose-500'
                            : strengthScore === 2
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                          : 'bg-subtle'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="su-confirm" className="text-[13px] font-semibold text-ink">Confirm password</label>
              <input
                id="su-confirm"
                type={showPass ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-accent py-2.5 text-[14.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Continue to academic setup'}
            </button>
          </form>

          <p className="mt-6 text-center text-[13.5px] text-muted">
            Already have an account?{' '}
            <Link to="/Auth/login" className="font-medium text-accent hover:text-accent-hover">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-[12.5px] text-faint">StudyMate AI</p>
      </div>

      <div className="hidden lg:block lg:col-span-6 p-6">
        <div className="relative h-full overflow-hidden rounded-2xl border border-line">
          <SubjectImage src={HERO_IMAGE} alt="Sunlit study desk" className="h-full w-full object-cover" />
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
