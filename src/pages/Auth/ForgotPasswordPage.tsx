import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { NoticeModal } from '@/components/NoticeModal';
import { auth, isFirebaseConfigured } from '@/config/firebaseconfig';
import { ValidationUtils } from '@/utils/validation';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ValidationUtils.validateEmail(email)) {
      setNotice({ title: 'Invalid email', message: 'Please enter a valid email address.' });
      return;
    }

    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await sendPasswordResetEmail(auth, email.trim());
      }
      setSent(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to send reset link.';
      setNotice({ title: 'Error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas p-6 text-ink">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <BrandMark className="h-7 w-7" />
          <span className="font-display text-[19px] font-semibold">StudyMate</span>
        </Link>

        {sent ? (
          <div className="space-y-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
            <h1 className="font-display text-[26px] font-semibold text-ink">Check your inbox</h1>
            <p className="text-[14px] leading-relaxed text-muted">
              If an account exists for <strong className="text-ink">{email}</strong>, a password reset link is on the way.
            </p>
            <Link
              to="/Auth/login"
              className="inline-flex w-full items-center justify-center rounded-lg bg-accent py-2.5 text-[14px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="font-display text-[28px] font-medium text-ink">Reset password</h1>
              <p className="mt-1.5 text-[14px] text-muted">
                Enter your email address and we will send recovery instructions.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="fp-email" className="text-[13px] font-semibold text-ink">
                  Email address
                </label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-accent py-2.5 text-[14.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors disabled:opacity-60"
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
            <Link
              to="/Auth/login"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </Link>
          </>
        )}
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
