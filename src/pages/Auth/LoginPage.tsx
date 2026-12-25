import React, { useState } from 'react';
import { BookOpen, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth, isFirebaseConfigured } from '../../config/firebaseconfig';
import { useTheme } from '../../hooks/useTheme';
import { ValidationUtils } from '../../utils/validation';
import { StorageService } from '../../services/storage';

export default function LoginPage() {
  const navigate = useNavigate();
  const { isDark, colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailFocus, setEmailFocus] = useState(false);
  const [passwordFocus, setPasswordFocus] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError('Please enter your email address');
      return;
    }
    if (!ValidationUtils.validateEmail(cleanEmail)) {
      setError('Please enter a valid email address');
      return;
    }
    const pwdCheck = ValidationUtils.validatePassword(password);
    if (!pwdCheck.isValid) {
      setError(pwdCheck.error || 'Invalid password');
      return;
    }

    setLoading(true);

    if (!isFirebaseConfigured || !auth) {
      await StorageService.saveProfile({ email: cleanEmail });
      setLoading(false);
      navigate('/inside/Home', { replace: true });
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      await StorageService.saveProfile({ email: cleanEmail });
      navigate('/inside/Home', { replace: true });
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      let message = 'Failed to sign in. Please check your credentials.';
      if (firebaseErr?.code === 'auth/user-not-found') {
        message = 'No account found with this email address.';
      } else if (
        firebaseErr?.code === 'auth/wrong-password' ||
        firebaseErr?.code === 'auth/invalid-credential'
      ) {
        message = 'Incorrect password or email. Please try again.';
      } else if (firebaseErr?.code === 'auth/too-many-requests') {
        message = 'Too many failed attempts. Please try again later.';
      } else if (firebaseErr?.code === 'auth/network-request-failed') {
        message = 'Network connection failed. Please check your internet connection.';
      } else if (firebaseErr?.message) {
        message = firebaseErr.message.replace(/^Firebase:\s*/i, '');
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestDemo = async () => {
    await StorageService.saveProfile({ email: 'guest@studymate.ai', name: 'Guest Scholar' });
    navigate('/inside/Home', { replace: true });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-[440px] w-full mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-[72px] h-[72px] rounded-[20px] flex items-center justify-center mb-4"
            style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
          >
            <BookOpen size={36} />
          </div>
          <h1 className="text-[26px] font-extrabold mb-1.5 text-center m-0" style={{ color: colors.text }}>
            Welcome Back
          </h1>
          <p className="text-[14px] leading-5 text-center px-4 m-0" style={{ color: colors.secondaryText }}>
            Sign in to continue your personalized learning journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="mb-5">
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
              autoComplete="email"
              onFocus={() => setEmailFocus(true)}
              onBlur={() => setEmailFocus(false)}
              className="flex-1 h-full text-[15px] bg-transparent border-0 outline-none"
              style={{ color: colors.text }}
            />
          </div>

          <div className="flex justify-between items-center mb-1.5">
            <label className="text-[13px] font-semibold" style={{ color: colors.text }}>
              Password
            </label>
            <button
              type="button"
              onClick={() => navigate('/Auth/forgot-password')}
              className="text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer"
              style={{ color: colors.primary }}
            >
              Forgot?
            </button>
          </div>
          <div
            className="flex items-center rounded-[14px] px-3.5 mb-4 border-[1.5px] h-[52px]"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: passwordFocus ? colors.primary : colors.border,
            }}
          >
            <Lock
              size={20}
              className="mr-2.5 shrink-0"
              color={passwordFocus ? colors.primary : colors.placeholder}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              onFocus={() => setPasswordFocus(true)}
              onBlur={() => setPasswordFocus(false)}
              className="flex-1 h-full text-[15px] bg-transparent border-0 outline-none"
              style={{ color: colors.text }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-2 bg-transparent border-0 cursor-pointer"
              style={{ color: colors.placeholder }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] rounded-[14px] flex items-center justify-center text-white text-[16px] font-bold mt-1 mb-3 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: colors.primary,
              boxShadow: '0 4px 10px rgba(67, 97, 238, 0.25)',
            }}
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={handleGuestDemo}
            className="w-full h-[48px] rounded-[14px] border flex items-center justify-center text-[14px] font-semibold cursor-pointer transition-opacity hover:opacity-85"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.cardBackground,
              color: colors.secondaryText,
            }}
          >
            Continue as Guest / Demo
          </button>
        </form>

        <div className="flex justify-center items-center mt-4 text-[14px]">
          <span style={{ color: colors.secondaryText }}>Don&apos;t have an account?&nbsp;</span>
          <button
            type="button"
            onClick={() => navigate('/Auth/signup')}
            className="font-bold bg-transparent border-0 p-0 cursor-pointer"
            style={{ color: colors.primary }}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
