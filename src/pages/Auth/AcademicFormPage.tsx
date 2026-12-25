import React, { useState } from 'react';
import { GraduationCap, User, Calendar, Building2, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { StorageService } from '../../services/storage';
import { NoticeModal } from '../../components/NoticeModal';

const EDUCATION_LEVELS = [
  'Middle School',
  'High School',
  'Undergraduate',
  "Graduate / Master's",
  'Doctoral / PhD',
  'Professional / Self-Taught',
];

const TARGET_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'General Sciences',
];

const STUDY_HOURS_OPTIONS = [
  'Less than 1 hour',
  '1-2 hours',
  '2-3 hours',
  '4+ hours',
];

export default function AcademicFormPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [date, setDate] = useState('2002-01-01');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    educationLevel: 'Undergraduate',
    university: '',
    targetSubject: 'Mathematics',
    studyHoursPerDay: '2-3 hours',
    additionalInfo: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setNotice({
        title: 'Required Field',
        message: 'Please enter your full name to set up your profile.',
      });
      return;
    }
    if (!formData.educationLevel) {
      setNotice({
        title: 'Required Field',
        message: 'Please select your current education level.',
      });
      return;
    }

    setLoading(true);
    try {
      await StorageService.saveProfile({
        name: formData.fullName.trim(),
        university: formData.university.trim() || 'Stanford University',
        major: formData.targetSubject || 'Computer Science',
        bio: `${formData.educationLevel} scholar studying ${formData.targetSubject}. Target daily focus: ${formData.studyHoursPerDay}.`,
      });
    } finally {
      setLoading(false);
      navigate('/inside/Home', { replace: true });
    }
  };

  return (
    <div className="min-h-screen px-6 py-10" style={{ backgroundColor: colors.background }}>
      <div className="max-w-[580px] w-full mx-auto">
        <div className="flex flex-col items-center mb-7">
          <div
            className="w-[72px] h-[72px] rounded-[20px] flex items-center justify-center mb-4"
            style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
          >
            <GraduationCap size={36} />
          </div>
          <h1 className="text-[26px] font-extrabold mb-1.5 text-center m-0" style={{ color: colors.text }}>
            Academic Profile
          </h1>
          <p className="text-[14px] leading-5 text-center px-4 m-0" style={{ color: colors.secondaryText }}>
            Personalize your StudyMate AI learning plan and recommendations
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Full Name */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Full Name *
            </label>
            <div
              className="flex items-center rounded-[14px] px-3.5 border-[1.5px] h-[52px]"
              style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
            >
              <User size={20} color={colors.primary} className="mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="e.g. Alex Johnson"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="flex-1 text-[15px] bg-transparent border-0 outline-none"
                style={{ color: colors.text }}
              />
            </div>
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Date of Birth
            </label>
            <div
              className="flex items-center rounded-[14px] px-3.5 border-[1.5px] h-[52px]"
              style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
            >
              <Calendar size={20} color={colors.primary} className="mr-2.5 shrink-0" />
              <input
                type="date"
                value={date}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                className="flex-1 text-[15px] bg-transparent border-0 outline-none"
                style={{ color: colors.text }}
              />
            </div>
          </div>

          {/* Education Level */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Education Level *
            </label>
            <select
              value={formData.educationLevel}
              onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
              className="w-full rounded-[14px] px-3.5 border-[1.5px] h-[52px] text-[15px] outline-none"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              <option value="">Select Education Level</option>
              {EDUCATION_LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* University */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Institution / University
            </label>
            <div
              className="flex items-center rounded-[14px] px-3.5 border-[1.5px] h-[52px]"
              style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
            >
              <Building2 size={20} color={colors.primary} className="mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="e.g. Stanford University or Lincoln High"
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className="flex-1 text-[15px] bg-transparent border-0 outline-none"
                style={{ color: colors.text }}
              />
            </div>
          </div>

          {/* Primary Subject */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Primary Focus Subject
            </label>
            <select
              value={formData.targetSubject}
              onChange={(e) => setFormData({ ...formData, targetSubject: e.target.value })}
              className="w-full rounded-[14px] px-3.5 border-[1.5px] h-[52px] text-[15px] outline-none"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              {TARGET_SUBJECTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Daily Target Study Time */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Daily Target Study Time
            </label>
            <select
              value={formData.studyHoursPerDay}
              onChange={(e) => setFormData({ ...formData, studyHoursPerDay: e.target.value })}
              className="w-full rounded-[14px] px-3.5 border-[1.5px] h-[52px] text-[15px] outline-none"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              {STUDY_HOURS_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Additional Info */}
          <div>
            <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
              Learning Goals & Notes
            </label>
            <textarea
              placeholder="What are you currently preparing for? (e.g. AP Exams, Finals, GRE)"
              value={formData.additionalInfo}
              onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
              rows={3}
              className="w-full rounded-[14px] border-[1.5px] p-3.5 text-[14px] leading-5 outline-none resize-y min-h-[88px]"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.text,
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] rounded-[14px] flex items-center justify-center text-white text-[16px] font-bold mt-3 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: colors.primary,
              boxShadow: '0 4px 10px rgba(67, 97, 238, 0.25)',
            }}
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>
                Complete Profile &amp; Get Started
                <ArrowRight size={18} className="ml-2" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/inside/Home', { replace: true })}
            className="py-3 text-[14px] font-medium bg-transparent border-0 cursor-pointer"
            style={{ color: colors.secondaryText }}
          >
            Skip for now
          </button>
        </form>
      </div>

      <NoticeModal
        open={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}
