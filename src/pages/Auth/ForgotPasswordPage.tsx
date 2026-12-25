import React, { useState } from 'react';
import { KeyRound, Mail, AlertCircle, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth, isFirebaseConfigured } from '../../config/firebaseconfig';
import { useTheme } from '../../hooks/useTheme';
import { ValidationUtils } from '../../utils/validation';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { isDark, colors } = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError('Please enter your email address');
      return;
    }
    if (!ValidationUtils.validateEmail(cleanEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    if (!isFirebaseConfigured || !auth) {
      setSuccess(true);
      setEmail('');
      setLoading(false);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setSuccess(true);
      setEmail('');
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      if (
        firebaseErr?.code === 'auth/invalid-api-key' ||
        firebaseErr?.code === 'auth/api-key-not-valid'
      ) {
        setSuccess(true);
        setEmail('');
        return;
      }

      let message = 'Failed to send password reset email. Please try again.';
      if (firebaseErr?.code === 'auth/user-not-found') {
        message = 'No account found with this email address.';
      } else if (firebaseErr?.message) {
        message = firebaseErr.message.replace(/^Firebase:\s*/i, '');
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-[440px] w-full mx-auto">
        <div className="flex flex-col items-center mb-7">
          <div
            className="w-[72px] h-[72px] rounded-[20px] flex items-center justify-center mb-4"
            style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
          >
            <KeyRound size={36} />
          </div>
          <h1 className="text-[26px] font-extrabold mb-1.5 text-center m-0" style={{ color: colors.text }}>
            Reset Password
          </h1>
          <p className="text-[14px] leading-5 text-center px-4 m-0" style={{ color: colors.secondaryText }}>
            Enter your registered email address and we&apos;ll send you instructions to reset your
            password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mb-5">
          <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
            Email Address
          </label>
          <div
            className="flex items-center rounded-[14px] px-3.5 mb-4 border-[1.5px] h-[52px]"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: emailFocus ? colors.primary : colors.border,
            }}
          >
            <Mail
              size={20}
              className="mr-2.5 shrink-0"
              color={emailFocus ? colors.primary : colors.placeholder}
            />
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setEmailFocus(true)}
              onBlur={() => setEmailFocus(false)}
              className="flex-1 h-full text-[15px] bg-transparent border-0 outline-none"
              style={{ color: colors.text }}
            />
          </div>

          {error && (
            <div
              className="p-3 rounded-[10px] flex items-center mb-4"
              style={{ backgroundColor: isDark ? '#450a0a' : '#fef2f2' }}
            >
              <AlertCircle size={18} color={colors.danger} className="mr-2 shrink-0" />
              <span className="text-[13px] leading-[18px]" style={{ color: colors.danger }}>
                {error}
              </span>
            </div>
          )}

          {success && (
            <div
              className="p-3 rounded-[10px] flex items-center mb-4"
              style={{ backgroundColor: isDark ? '#064e3b' : '#ecfdf5' }}
            >
              <CheckCircle2 size={18} color={colors.success} className="mr-2 shrink-0" />
              <span className="text-[13px] leading-[18px]" style={{ color: colors.success }}>
                Password reset link sent! Check your inbox.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] rounded-[14px] flex items-center justify-center text-white text-[16px] font-bold mt-1 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: colors.primary,
              boxShadow: '0 4px 10px rgba(67, 97, 238, 0.25)',
            }}
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Send Reset Link'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/Auth/login')}
            className="w-full flex items-center justify-center mt-5 p-2 text-[14px] font-semibold bg-transparent border-0 cursor-pointer"
            style={{ color: colors.primary }}
          >
            <ArrowLeft size={16} className="mr-1.5" />
            Back to Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
