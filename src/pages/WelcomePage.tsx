import React from 'react';
import { Sparkles, Timer, BarChart3, GraduationCap, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

interface FeatureItemProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, children }) => {
  const { colors } = useTheme();
  return (
    <div
      className="flex items-center p-4 rounded-[16px] border"
      style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
    >
      <div
        className="w-11 h-11 rounded-[12px] flex items-center justify-center mr-4 shrink-0"
        style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-bold mb-0.5" style={{ color: colors.text }}>
          {title}
        </div>
        <div className="text-[13px] leading-[18px]" style={{ color: colors.secondaryText }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default function WelcomePage() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-8"
      style={{ backgroundColor: colors.background }}
    >
      <div className="max-w-[520px] w-full mx-auto">
        {/* Header Section */}
        <div className="flex flex-col items-center mb-7">
          <div
            className="w-[100px] h-[100px] rounded-[28px] flex items-center justify-center mb-5"
            style={{ backgroundColor: colors.primaryLight }}
          >
            <img
              src="/images/icon.png"
              alt="StudyMate AI logo"
              className="w-[68px] h-[68px] object-contain"
            />
          </div>

          <div
            className="px-3 py-[5px] rounded-[20px] mb-3"
            style={{ backgroundColor: 'rgba(67, 97, 238, 0.1)' }}
          >
            <span
              className="text-[11px] font-bold tracking-[0.8px]"
              style={{ color: colors.primary }}
            >
              AI-POWERED STUDY PLATFORM
            </span>
          </div>

          <h1
            className="text-[32px] font-extrabold tracking-[-0.5px] mb-2 text-center m-0"
            style={{ color: colors.text }}
          >
            StudyMate AI
          </h1>
          <p
            className="text-[15px] leading-[22px] text-center px-3 m-0"
            style={{ color: colors.secondaryText }}
          >
            Master any subject with intelligent tutoring, interactive quizzes, and focused study
            analytics.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="flex flex-col gap-3 mb-8">
          <FeatureItem icon={<Sparkles size={22} />} title="AI Study Assistant">
            Instant explanations, problem-solving, and tailored concept breakdowns.
          </FeatureItem>
          <FeatureItem icon={<Timer size={22} />} title="Smart Focus Timer">
            Custom Pomodoro intervals and active session duration monitoring.
          </FeatureItem>
          <FeatureItem icon={<BarChart3 size={22} />} title="Deep Progress Analytics">
            Visualize study patterns, track subject hours, and identify knowledge gaps.
          </FeatureItem>
          <FeatureItem icon={<GraduationCap size={22} />} title="Interactive Quizzes">
            Test your mastery with automated scoring and instant review.
          </FeatureItem>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate('/Auth/login')}
            className="h-[54px] rounded-[14px] flex items-center justify-center text-white text-[16px] font-bold cursor-pointer transition-opacity hover:opacity-90"
            style={{
              backgroundColor: colors.primary,
              boxShadow: '0 4px 10px rgba(67, 97, 238, 0.25)',
            }}
          >
            Get Started
            <ArrowRight size={18} className="ml-2" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/inside/Home', { replace: true })}
            className="h-[52px] rounded-[14px] border flex items-center justify-center text-[15px] font-semibold cursor-pointer transition-opacity hover:opacity-85"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.cardBackground,
              color: colors.text,
            }}
          >
            Explore as Guest
          </button>

          <p
            className="text-[13px] text-center mt-2 m-0"
            style={{ color: colors.secondaryText }}
          >
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/Auth/login')}
              className="font-bold cursor-pointer bg-transparent border-0 p-0"
              style={{ color: colors.primary }}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
