import React from 'react';
import { CheckCircle2, Circle, Sparkles, ArrowRightCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Colors } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { AppHeader } from './AppHeader';

export interface SubjectProgressConfig {
  subjectName: string;
  themeColor: string;
  overallProgress: number;
  studyTime: string;
  grade: string;
  weeklyProgress: { day: string; hours: number }[];
  syllabusTopics: { title: string; completed: boolean; hours: string }[];
  recommendedActivities: { id: string; title: string; duration: string; type: string }[];
}

export const SubjectProgressView: React.FC<{ config: SubjectProgressConfig }> = ({ config }) => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const maxHours = Math.max(...config.weeklyProgress.map((d) => d.hours), 1);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title={`${config.subjectName} Progress`}
        subtitle={`${config.studyTime} total time invested`}
      />

      <main className="flex-1 px-5 pt-4 pb-10">
        <div className="max-w-[760px] w-full mx-auto flex flex-col gap-4">
          {/* Overview Metric Banner */}
          <div
            className="rounded-[20px] p-5 border flex items-center"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div className="mr-5">
              <div
                className="w-[110px] h-[110px] rounded-full border-[6px] flex flex-col items-center justify-center"
                style={{
                  borderColor: config.themeColor + '40',
                  backgroundColor: colors.surface,
                }}
              >
                <span className="text-[26px] font-extrabold leading-none" style={{ color: colors.text }}>
                  {config.overallProgress}%
                </span>
                <span
                  className="text-[11px] font-bold uppercase mt-1"
                  style={{ color: config.themeColor }}
                >
                  Mastery
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-2.5">
              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.4px]"
                  style={{ color: colors.secondaryText }}
                >
                  Current Grade
                </div>
                <div className="text-[16px] font-bold mt-0.5" style={{ color: config.themeColor }}>
                  {config.grade}
                </div>
              </div>

              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.4px]"
                  style={{ color: colors.secondaryText }}
                >
                  Total Hours
                </div>
                <div className="text-[16px] font-bold mt-0.5" style={{ color: colors.text }}>
                  {config.studyTime}
                </div>
              </div>

              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.4px]"
                  style={{ color: colors.secondaryText }}
                >
                  Target Exam
                </div>
                <div className="text-[16px] font-bold mt-0.5" style={{ color: colors.text }}>
                  Finals 2026
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Progress Bar Chart */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
              Weekly Study Hours
            </h2>
            <p className="text-[13px] mt-0.5 mb-4 m-0" style={{ color: colors.secondaryText }}>
              Daily focus breakdown over the past 7 days
            </p>

            <div className="flex justify-between items-end h-[160px] pt-2.5">
              {config.weeklyProgress.map((item, index) => {
                const barHeight = Math.max(12, (item.hours / maxHours) * 110);
                return (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <span
                      className="text-[10px] font-semibold mb-1"
                      style={{ color: colors.secondaryText }}
                    >
                      {item.hours > 0 ? `${item.hours}h` : '-'}
                    </span>
                    <div
                      className="w-6 h-[110px] rounded-[8px] flex flex-col justify-end overflow-hidden"
                      style={{ backgroundColor: colors.surface }}
                    >
                      <div
                        className="w-full rounded-[8px] transition-all duration-300"
                        style={{
                          height: `${barHeight}px`,
                          backgroundColor: item.hours > 0 ? config.themeColor : 'transparent',
                        }}
                      />
                    </div>
                    <span className="text-[12px] font-semibold mt-1.5" style={{ color: colors.text }}>
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Syllabus Curriculum Checklist */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
              Curriculum & Milestones
            </h2>
            <p className="text-[13px] mt-0.5 mb-4 m-0" style={{ color: colors.secondaryText }}>
              Track completed units and upcoming topics
            </p>

            <div className="mt-1">
              {config.syllabusTopics.map((topic, i) => {
                const isLast = i === config.syllabusTopics.length - 1;
                return (
                  <div
                    key={i}
                    className="flex items-center py-3"
                    style={{
                      borderBottom: isLast ? 'none' : `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="mr-3 shrink-0">
                      {topic.completed ? (
                        <CheckCircle2 size={22} color={Colors.light.success} />
                      ) : (
                        <Circle size={22} color={colors.placeholder} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <div
                        className="text-[14px] font-semibold"
                        style={{
                          color: colors.text,
                          textDecoration: topic.completed ? 'line-through' : 'none',
                          opacity: topic.completed ? 0.7 : 1,
                        }}
                      >
                        {topic.title}
                      </div>
                      <div className="text-[12px] mt-0.5" style={{ color: colors.secondaryText }}>
                        {topic.hours} estimated study
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-[12px] text-[11px] font-bold shrink-0"
                      style={{
                        backgroundColor: topic.completed
                          ? 'rgba(16, 185, 129, 0.12)'
                          : colors.surface,
                        color: topic.completed ? Colors.light.success : colors.secondaryText,
                      }}
                    >
                      {topic.completed ? 'Done' : 'Upcoming'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommended Practice Activities */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
              Recommended Practice
            </h2>
            <p className="text-[13px] mt-0.5 mb-4 m-0" style={{ color: colors.secondaryText }}>
              Interactive quizzes and reading material for this course
            </p>

            <div className="flex flex-col gap-2.5">
              {config.recommendedActivities.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => navigate(`/inside/activity/${act.id}`)}
                  className="w-full text-left flex items-center p-3.5 rounded-[14px] border gap-3 cursor-pointer transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <div
                    className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: config.themeColor + '20' }}
                  >
                    <Sparkles size={18} color={config.themeColor} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold mb-0.5" style={{ color: colors.text }}>
                      {act.title}
                    </div>
                    <div className="text-[12px]" style={{ color: colors.secondaryText }}>
                      {act.type} • {act.duration}
                    </div>
                  </div>
                  <ArrowRightCircle size={24} color={config.themeColor} className="shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
