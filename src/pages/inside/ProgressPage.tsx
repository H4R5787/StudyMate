import React, { useState, useEffect } from 'react';
import {
  Clock,
  Flame,
  GraduationCap,
  Settings,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/AppHeader';
import { BottomNav } from '../../components/BottomNav';
import { StorageService } from '../../services/storage';
import { ValidationUtils } from '../../utils/validation';

interface SubjectStat {
  name: string;
  shortName: string;
  time: number;
  progress: number;
  color: string;
  grade: string;
}

interface SessionRecord {
  id: string;
  routeId?: string;
  subject: string;
  duration: string;
  date: string;
  activityTitle: string;
}

const DEFAULT_HISTORY: SessionRecord[] = [
  { id: '1', routeId: '1', subject: 'Mathematics', activityTitle: 'Algebra & Equations Quiz', duration: '45 mins', date: '2026-09-27' },
  { id: '2', routeId: '2', subject: 'Physics', activityTitle: 'Mechanics & Newton Laws', duration: '1h 30m', date: '2026-09-26' },
  { id: '3', routeId: '3', subject: 'Chemistry', activityTitle: 'Stoichiometry & Molarity', duration: '30 mins', date: '2026-09-25' },
  { id: '4', routeId: '4', subject: 'Biology', activityTitle: 'Cell Division & Mitosis', duration: '40 mins', date: '2026-09-24' },
];

const SUBJECTS: SubjectStat[] = [
  { name: 'Mathematics', shortName: 'Math', time: 45, progress: 0.75, color: '#4361ee', grade: 'A-' },
  { name: 'Physics', shortName: 'Physics', time: 32, progress: 0.6, color: '#06d6a0', grade: 'B+' },
  { name: 'Chemistry', shortName: 'Chem', time: 28, progress: 0.45, color: '#f72585', grade: 'B' },
  { name: 'Biology', shortName: 'Biology', time: 18, progress: 0.3, color: '#ffb703', grade: 'B-' },
];

const STUDY_SERIES = {
  week: [
    { label: 'Mon', hours: 2.5 },
    { label: 'Tue', hours: 4.0 },
    { label: 'Wed', hours: 3.5 },
    { label: 'Thu', hours: 5.0 },
    { label: 'Fri', hours: 4.5 },
    { label: 'Sat', hours: 6.0 },
    { label: 'Sun', hours: 5.5 },
  ],
  month: [
    { label: 'W1', hours: 3.2 },
    { label: 'W2', hours: 4.5 },
    { label: 'W3', hours: 5.0 },
    { label: 'W4', hours: 4.2 },
    { label: 'W5', hours: 6.1 },
    { label: 'W6', hours: 5.5 },
    { label: 'W7', hours: 4.8 },
    { label: 'W8', hours: 3.9 },
    { label: 'W9', hours: 6.2 },
    { label: 'W10', hours: 5.0 },
    { label: 'W11', hours: 4.7 },
    { label: 'W12', hours: 5.8 },
  ],
  year: [
    { label: 'Jan', hours: 18 },
    { label: 'Mar', hours: 28 },
    { label: 'May', hours: 35 },
    { label: 'Jul', hours: 38 },
    { label: 'Sep', hours: 36 },
    { label: 'Nov', hours: 44 },
  ],
};

export default function ProgressPage() {
  const navigate = useNavigate();
  const { isDark, colors } = useTheme();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [history, setHistory] = useState<SessionRecord[]>(DEFAULT_HISTORY);

  useEffect(() => {
    StorageService.getActivities().then((stored) => {
      if (stored && stored.length > 0) {
        const storedRecords: SessionRecord[] = stored.map((s) => ({
          id: s.id,
          routeId: s.routeId,
          subject: s.subject,
          duration: s.duration,
          date: s.date || 'Today',
          activityTitle: s.title,
        }));
        setHistory([...storedRecords, ...DEFAULT_HISTORY]);
      }
    });
  }, []);

  const totalStudyHours =
    timeRange === 'week' ? '31.0 hrs' : timeRange === 'month' ? '124.5 hrs' : '385.0 hrs';
  const gridStroke = isDark ? '#1e293b' : '#f1f5f9';

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title="Study Analytics"
        subtitle="Performance metrics & time tracking"
        rightAction={{
          icon: <Settings size={20} />,
          onPress: () => navigate('/settings'),
          label: 'Settings',
        }}
      />

      <main className="flex-1 px-5 pt-4 pb-[110px]">
        <div className="max-w-[820px] w-full mx-auto">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div
              className="p-4 rounded-[16px] border flex flex-col items-center text-center"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-10 h-10 rounded-[12px] flex items-center justify-center mb-2"
                style={{ backgroundColor: 'rgba(67, 97, 238, 0.12)', color: colors.primary }}
              >
                <Clock size={22} />
              </div>
              <div className="text-[18px] font-extrabold mb-0.5" style={{ color: colors.text }}>
                {totalStudyHours}
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Total Focused Time
              </div>
            </div>

            <div
              className="p-4 rounded-[16px] border flex flex-col items-center text-center"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-10 h-10 rounded-[12px] flex items-center justify-center mb-2"
                style={{ backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' }}
              >
                <Flame size={22} />
              </div>
              <div className="text-[18px] font-extrabold mb-0.5" style={{ color: colors.text }}>
                14 Days
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Active Study Streak
              </div>
            </div>

            <div
              className="p-4 rounded-[16px] border flex flex-col items-center text-center"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-10 h-10 rounded-[12px] flex items-center justify-center mb-2"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}
              >
                <GraduationCap size={22} />
              </div>
              <div className="text-[18px] font-extrabold mb-0.5" style={{ color: colors.text }}>
                82%
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Average Quiz Score
              </div>
            </div>
          </div>

          {/* Time Range Selector */}
          <div
            className="flex rounded-[12px] p-1 mb-5"
            style={{ backgroundColor: colors.surface }}
          >
            {(['week', 'month', 'year'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                className="flex-1 py-2 rounded-[9px] text-[12px] font-bold tracking-[0.5px] border-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: timeRange === range ? colors.primary : 'transparent',
                  color: timeRange === range ? '#ffffff' : colors.secondaryText,
                }}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Study Hours Trend Chart */}
          <div
            className="rounded-[18px] p-5 border mb-5"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
              Study Hours Distribution
            </h2>
            <p className="text-[13px] mt-0.5 mb-4 m-0" style={{ color: colors.secondaryText }}>
              Time invested during the selected {timeRange}
            </p>

            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={STUDY_SERIES[timeRange]} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: colors.secondaryText, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: colors.secondaryText, fontSize: 12 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.cardBackground,
                      borderColor: colors.border,
                      borderRadius: 10,
                      color: colors.text,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke={colors.primary}
                    strokeWidth={3}
                    dot={{ r: 4, fill: colors.primary, strokeWidth: 2, stroke: colors.cardBackground }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subject Distribution Bar Chart */}
          <div
            className="rounded-[18px] p-5 border mb-5"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
              Subject Time Allocation
            </h2>
            <p className="text-[13px] mt-0.5 mb-4 m-0" style={{ color: colors.secondaryText }}>
              Hours dedicated to each core course
            </p>

            <div className="w-full h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SUBJECTS} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="shortName" tick={{ fill: colors.secondaryText, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: colors.secondaryText, fontSize: 12 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: colors.cardBackground,
                      borderColor: colors.border,
                      borderRadius: 10,
                      color: colors.text,
                    }}
                  />
                  <Bar dataKey="time" fill={colors.primary} radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subject Breakdown */}
          <div className="mb-3">
            <h2 className="text-[18px] font-bold m-0" style={{ color: colors.text }}>
              Subject Breakdown
            </h2>
            <p className="text-[13px] mt-0.5 m-0" style={{ color: colors.secondaryText }}>
              Tap to open syllabus &amp; notes
            </p>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            {SUBJECTS.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => navigate(`/inside/progress/${item.name}`)}
                className="w-full text-left p-4 rounded-[16px] border cursor-pointer transition-opacity hover:opacity-85"
                style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
              >
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[16px] font-bold" style={{ color: colors.text }}>
                    {item.name}
                  </span>
                  <span
                    className="px-2 py-[3px] rounded-[6px] text-[12px] font-bold"
                    style={{ backgroundColor: item.color + '20', color: item.color }}
                  >
                    {item.grade}
                  </span>
                </div>
                <div className="text-[13px] mb-2.5" style={{ color: colors.secondaryText }}>
                  {item.time} total study hours • {Math.round(item.progress * 100)}% complete
                </div>
                <div
                  className="h-2 rounded-[4px] overflow-hidden"
                  style={{ backgroundColor: colors.surface }}
                >
                  <div
                    className="h-full rounded-[4px]"
                    style={{ width: `${item.progress * 100}%`, backgroundColor: item.color }}
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Session History */}
          <div
            className="rounded-[18px] p-5 border mt-3"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0 mb-2" style={{ color: colors.text }}>
              Recent Completed Sessions
            </h2>
            {history.map((session, index) => {
              const isLast = index === history.length - 1;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => navigate(`/inside/activity/${session.routeId || session.id}`)}
                  className="w-full text-left flex items-center py-3.5 bg-transparent border-0 cursor-pointer transition-opacity hover:opacity-80"
                  style={{ borderBottom: isLast ? 'none' : `1px solid ${colors.border}` }}
                >
                  <div
                    className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center mr-3 shrink-0"
                    style={{ backgroundColor: colors.surface, color: colors.primary }}
                  >
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="text-[14px] font-semibold mb-0.5 truncate" style={{ color: colors.text }}>
                      {session.activityTitle}
                    </div>
                    <div className="text-[12px]" style={{ color: colors.secondaryText }}>
                      {session.subject} • {session.duration}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[12px]" style={{ color: colors.secondaryText }}>
                      {ValidationUtils.formatDateShort(session.date)}
                    </span>
                    <ChevronRight size={16} color={colors.secondaryText} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
