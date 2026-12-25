import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Download, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { NoticeModal } from '@/components/NoticeModal';
import { useStudy } from '@/context/StudyContext';
import { StorageService } from '@/services/storage';
import { ValidationUtils } from '@/utils/validation';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    profile,
    updateProfile,
    streakDays,
    totalFocusHours,
    averageQuizScore,
    activities,
  } = useStudy();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [university, setUniversity] = useState(profile.university);
  const [major, setMajor] = useState(profile.major);
  const [graduationYear, setGraduationYear] = useState(profile.graduationYear);
  const [bio, setBio] = useState(profile.bio);
  const [notice, setNotice] = useState<{ title: string; message: string; onConfirm?: () => void; confirmLabel?: string; destructive?: boolean } | null>(null);

  const initials = (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setNotice({
        title: 'Image too large',
        message: 'Please select an image smaller than 1.5 MB for local storage.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUri: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNotice({ title: 'Name required', message: 'Please enter your display name.' });
      return;
    }
    if (!ValidationUtils.validateEmail(email)) {
      setNotice({ title: 'Invalid email', message: 'Please enter a valid email address.' });
      return;
    }
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      university: university.trim(),
      major: major.trim(),
      graduationYear: graduationYear.trim(),
      bio: bio.trim(),
    });
    setNotice({ title: 'Profile updated', message: 'Your academic profile changes have been saved.' });
  };

  const handleExport = () => {
    const payload = StorageService.exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymate-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const quizCount = activities.filter((a) => a.kind === 'quiz').length;

  return (
    <AppShell
      title="Profile"
      subtitle="Your academic identity and study milestones"
      action={
        <button
          type="button"
          onClick={() => navigate('/settings')}
          aria-label="Open settings"
          className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 sm:px-3.5 text-[13px] font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
        >
          <SettingsIcon className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      }
    >
      <div className="grid gap-8 lg:grid-cols-12 fade-in">
        {/* Summary Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-line bg-surface p-6 text-center">
            <div className="relative mx-auto w-24 h-24">
              {profile.avatarUri ? (
                <img
                  src={profile.avatarUri}
                  alt={profile.name}
                  className="h-24 w-24 rounded-full border border-line object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent-soft font-display text-[32px] font-semibold text-accent">
                  {initials}
                </div>
              )}
              <label
                aria-label="Upload avatar"
                className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink shadow-xs hover:bg-subtle transition-colors"
              >
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>

            <h2 className="mt-4 font-display text-[22px] font-semibold text-ink">{profile.name}</h2>
            <p className="text-[13.5px] text-muted">{profile.major || 'Student'}</p>
            <p className="mt-0.5 text-[12.5px] text-faint">
              {profile.university} · Class of {profile.graduationYear}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5">
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-ink">{totalFocusHours}h</p>
                <p className="text-[11.5px] text-faint">Logged</p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-ink">{streakDays}d</p>
                <p className="text-[11.5px] text-faint">Streak</p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-ink">
                  {averageQuizScore !== null ? `${averageQuizScore}%` : quizCount}
                </p>
                <p className="text-[11.5px] text-faint">{averageQuizScore !== null ? 'Quiz avg' : 'Quizzes'}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 space-y-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium text-ink hover:bg-subtle transition-colors"
            >
              <Download className="h-4 w-4 text-muted" />
              Export study backup (JSON)
            </button>
            <button
              type="button"
              onClick={() =>
                setNotice({
                  title: 'Sign out?',
                  message: 'Your study logs and preferences remain safely saved in this browser.',
                  confirmLabel: 'Sign out',
                  onConfirm: () => navigate('/Auth/login'),
                })
              }
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>

        {/* Editable Form Column */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-line pb-4">
            <h2 className="font-display text-[20px] font-semibold text-ink">Academic details</h2>
            <p className="text-[13px] text-muted">Changes sync immediately across your workspace</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Full name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Institution
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Major / Field
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink sm:col-span-2">
              Graduation year
              <input
                type="text"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                className="w-full max-w-[180px] rounded-lg border border-line bg-elevated px-3.5 py-2.5 font-mono text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink sm:col-span-2">
              Study bio
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none resize-none"
              />
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-accent px-5 py-2.5 text-[14px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>

      <NoticeModal
        visible={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
        onConfirm={notice?.onConfirm}
        confirmLabel={notice?.confirmLabel}
        destructive={notice?.destructive}
      />
    </AppShell>
  );
};
