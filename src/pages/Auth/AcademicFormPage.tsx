import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/BrandMark';
import { useStudy } from '@/context/StudyContext';
import { SUBJECT_LIST } from '@/services/studyData';

const EDUCATION_LEVELS = ['High School', 'Undergraduate', 'Graduate', 'Self-Directed'];
const STUDY_GOALS = [
  'Prepare for upcoming exams',
  'Build a daily study habit',
  'Strengthen problem-solving speed',
  'Master core lab derivations',
];

export const AcademicFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, setTimerSubject } = useStudy();

  const [university, setUniversity] = useState(profile.university || '');
  const [major, setMajor] = useState(profile.major || '');
  const [educationLevel, setEducationLevel] = useState(profile.educationLevel || 'Undergraduate');
  const [dateOfBirth, setDateOfBirth] = useState(profile.dateOfBirth || '');
  const [targetSubject, setTargetSubject] = useState(profile.targetSubject || 'Mathematics');
  const [studyHoursPerDay, setStudyHoursPerDay] = useState(profile.studyHoursPerDay || '2');
  const [goals, setGoals] = useState<string[]>(profile.goals || [STUDY_GOALS[0]]);

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      university: university.trim() || profile.university,
      major: major.trim() || profile.major,
      educationLevel,
      dateOfBirth,
      targetSubject,
      studyHoursPerDay,
      goals,
    });
    const match = SUBJECT_LIST.find((s) => s.key === targetSubject);
    if (match) setTimerSubject(match.key);
    navigate('/inside/Home');
  };

  return (
    <div className="min-h-screen bg-canvas px-4 py-12 text-ink">
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-6 sm:p-10">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="font-display text-[19px] font-semibold">StudyMate</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/inside/Home')}
            className="text-[13px] font-medium text-muted hover:text-ink"
          >
            Skip for now
          </button>
        </div>

        <h1 className="font-display text-[32px] font-medium tracking-tight text-ink">
          Tailor your study studio
        </h1>
        <p className="mt-1.5 text-[14.5px] text-muted">
          These preferences are saved locally to personalize your profile and daily focus goals.
        </p>

        <form onSubmit={handleComplete} className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Institution
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="State University"
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Major / Focus area
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Applied Physics"
                className="w-full rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Level
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Date of birth
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-[13px] font-semibold text-ink">
              Daily goal (hours)
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                value={studyHoursPerDay}
                onChange={(e) => setStudyHoursPerDay(e.target.value)}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 font-mono text-[14px] font-normal text-ink focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-ink block">Primary focus subject</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SUBJECT_LIST.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setTargetSubject(s.key)}
                  className={`rounded-lg border px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                    targetSubject === s.key
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-ink block">Study goals</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {STUDY_GOALS.map((goal) => {
                const selected = goals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors ${
                      selected
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-elevated text-muted hover:text-ink'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-accent py-3 text-[14.5px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
          >
            Save & open StudyMate
          </button>
        </form>
      </div>
    </div>
  );
};
