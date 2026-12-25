import React, { useState, useEffect } from 'react';
import {
  User,
  PlusCircle,
  Sparkles,
  BarChart3,
  Timer,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  Clock,
  Calendar,
  Trash2,
  Calculator,
  Orbit,
  FlaskConical,
  Leaf,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { BottomNav } from '../../components/BottomNav';
import { NoticeModal } from '../../components/NoticeModal';
import { StorageService, ScheduledSession } from '../../services/storage';
import { ValidationUtils } from '../../utils/validation';

interface SubjectItem {
  id: string;
  name: string;
  progress: number;
  color: string;
  image: string;
  sessions: number;
  totalHours: string;
}

const SUBJECTS: SubjectItem[] = [
  {
    id: 'Mathematics',
    name: 'Mathematics',
    progress: 75,
    color: '#4361ee',
    image: '/images/math1.jpg',
    sessions: 14,
    totalHours: '18.5h',
  },
  {
    id: 'Physics',
    name: 'Physics',
    progress: 60,
    color: '#06d6a0',
    image: '/images/physics.jpg',
    sessions: 10,
    totalHours: '12.0h',
  },
  {
    id: 'Chemistry',
    name: 'Chemistry',
    progress: 45,
    color: '#f72585',
    image: '/images/maxresdefault.jpg',
    sessions: 8,
    totalHours: '9.2h',
  },
  {
    id: 'Biology',
    name: 'Biology',
    progress: 30,
    color: '#ffb703',
    image: '/images/biology.jpg',
    sessions: 5,
    totalHours: '6.0h',
  },
];

interface RecentActivity {
  id: string;
  title: string;
  subject: string;
  duration: string;
  date: string;
  icon: React.ReactNode;
  score?: string;
}

const RECENT_ACTIVITIES: RecentActivity[] = [
  {
    id: '1',
    title: 'Algebra & Equations Quiz',
    subject: 'Mathematics',
    duration: '15 mins',
    date: 'Today',
    icon: <Calculator size={20} />,
    score: '5/5',
  },
  {
    id: '2',
    title: "Newton's Laws of Motion",
    subject: 'Physics',
    duration: '35 mins',
    date: 'Yesterday',
    icon: <Orbit size={20} />,
    score: 'Completed',
  },
  {
    id: '3',
    title: 'Periodic Table & Molarity Test',
    subject: 'Chemistry',
    duration: '20 mins',
    date: '2 days ago',
    icon: <FlaskConical size={20} />,
    score: '4/5',
  },
  {
    id: '4',
    title: 'Cell Biology & Mitosis Test',
    subject: 'Biology',
    duration: '25 mins',
    date: '3 days ago',
    icon: <Leaf size={20} />,
    score: '5/5',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [userName, setUserName] = useState('Scholar');
  const [scheduledSessions, setScheduledSessions] = useState<ScheduledSession[]>([]);
  const [studySeconds, setStudySeconds] = useState(1500);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState<'study' | 'break'>('study');
  const [timerNotice, setTimerNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    StorageService.getProfile().then((prof) => {
      if (prof.name) {
        setUserName(prof.name.split(' ')[0]);
      }
    });
    StorageService.getSessions().then((sess) => {
      setScheduledSessions(sess);
    });
  }, []);

  useEffect(() => {
    if (!isTimerRunning) return;
    const timer = window.setInterval(() => {
      setStudySeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          const nextMode = timerMode === 'study' ? 'break' : 'study';
          setTimerNotice({
            title: timerMode === 'study' ? 'Study Session Complete!' : 'Break Finished!',
            message:
              timerMode === 'study'
                ? 'Great focus! Take a 5-minute restorative break.'
                : 'Ready to dive back into your studies?',
          });
          setTimerMode(nextMode);
          return nextMode === 'study' ? 1500 : 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isTimerRunning, timerMode]);

  const resetTimer = () => {
    setIsTimerRunning(false);
    setStudySeconds(timerMode === 'study' ? 1500 : 300);
  };

  const switchTimerMode = (mode: 'study' | 'break') => {
    setIsTimerRunning(false);
    setTimerMode(mode);
    setStudySeconds(mode === 'study' ? 1500 : 300);
  };

  const handleDeleteSession = async (id: string) => {
    await StorageService.deleteSession(id);
    setScheduledSessions((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <main className="px-5 pt-5 pb-[110px]">
        <div className="max-w-[820px] w-full mx-auto">
          {/* Greeting Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <div
                className="inline-block px-2 py-[3px] rounded-[6px] mb-1.5"
                style={{ backgroundColor: 'rgba(67, 97, 238, 0.1)' }}
              >
                <span
                  className="text-[10px] font-bold tracking-[0.6px]"
                  style={{ color: colors.primary }}
                >
                  STUDYMATE DASHBOARD
                </span>
              </div>
              <h1
                className="text-[26px] font-extrabold tracking-[-0.5px] m-0"
                style={{ color: colors.text }}
              >
                Welcome, {userName}!
              </h1>
              <p className="text-[14px] mt-0.5 m-0" style={{ color: colors.secondaryText }}>
                {new Date().toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/inside/profile')}
              className="w-12 h-12 rounded-[16px] flex items-center justify-center border cursor-pointer transition-opacity hover:opacity-85 shrink-0"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                color: colors.primary,
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
              }}
              aria-label="View Profile"
            >
              <User size={20} />
            </button>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button
              type="button"
              onClick={() => navigate('/inside/create-session')}
              className="text-left p-4 rounded-[18px] border cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center mb-2.5"
                style={{ backgroundColor: 'rgba(67, 97, 238, 0.12)', color: colors.primary }}
              >
                <PlusCircle size={24} />
              </div>
              <div className="text-[14px] font-bold mb-0.5" style={{ color: colors.text }}>
                New Session
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Create study plan
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/inside/ai-pages')}
              className="text-left p-4 rounded-[18px] border cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center mb-2.5"
                style={{ backgroundColor: 'rgba(247, 37, 133, 0.12)', color: '#f72585' }}
              >
                <Sparkles size={24} />
              </div>
              <div className="text-[14px] font-bold mb-0.5" style={{ color: colors.text }}>
                AI Tutor
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Ask any question
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/inside/progress')}
              className="text-left p-4 rounded-[18px] border cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div
                className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center mb-2.5"
                style={{ backgroundColor: 'rgba(6, 214, 160, 0.12)', color: '#06d6a0' }}
              >
                <BarChart3 size={24} />
              </div>
              <div className="text-[14px] font-bold mb-0.5" style={{ color: colors.text }}>
                Analytics
              </div>
              <div className="text-[11px]" style={{ color: colors.secondaryText }}>
                Weekly progress
              </div>
            </button>
          </div>

          {/* Active Study Timer Card */}
          <div
            className="p-5 rounded-[20px] border mb-7 transition-transform duration-300"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 3px 8px rgba(0, 0, 0, 0.06)',
              transform: isTimerRunning ? 'scale(1.015)' : 'scale(1)',
            }}
          >
            <div className="flex justify-between items-center mb-4 gap-2 flex-wrap">
              <div className="flex items-center">
                <Timer size={20} color={colors.primary} className="mr-1.5" />
                <h2 className="text-[16px] font-bold m-0" style={{ color: colors.text }}>
                  Focus Timer
                </h2>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => switchTimerMode('study')}
                  className="px-2.5 py-1 rounded-[20px] text-[12px] font-semibold cursor-pointer border-0"
                  style={{
                    backgroundColor: timerMode === 'study' ? colors.primary : 'transparent',
                    color: timerMode === 'study' ? '#ffffff' : colors.secondaryText,
                  }}
                >
                  Study 25m
                </button>
                <button
                  type="button"
                  onClick={() => switchTimerMode('break')}
                  className="px-2.5 py-1 rounded-[20px] text-[12px] font-semibold cursor-pointer border-0"
                  style={{
                    backgroundColor: timerMode === 'break' ? colors.primary : 'transparent',
                    color: timerMode === 'break' ? '#ffffff' : colors.secondaryText,
                  }}
                >
                  Break 5m
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="text-[54px] font-extrabold tracking-[-1px] tabular-nums leading-none"
                style={{ color: colors.text }}
              >
                {ValidationUtils.formatSeconds(studySeconds)}
              </div>
              <div
                className="text-[13px] font-medium mt-1.5 mb-[18px]"
                style={{ color: isTimerRunning ? colors.primary : colors.secondaryText }}
              >
                {isTimerRunning ? 'Session in progress • Stay focused' : 'Paused • Ready when you are'}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="flex items-center px-7 py-3 rounded-[14px] gap-2 text-white text-[15px] font-bold cursor-pointer transition-opacity hover:opacity-90 border-0"
                  style={{
                    backgroundColor: isTimerRunning ? '#ef4444' : colors.primary,
                    boxShadow: '0 3px 6px rgba(0, 0, 0, 0.15)',
                  }}
                >
                  {isTimerRunning ? <Pause size={20} /> : <Play size={20} />}
                  {isTimerRunning ? 'Pause' : 'Start Focus'}
                </button>

                <button
                  type="button"
                  onClick={resetTimer}
                  className="w-12 h-12 rounded-[14px] flex items-center justify-center cursor-pointer border-0 transition-opacity hover:opacity-80"
                  style={{ backgroundColor: colors.surface, color: colors.text }}
                  aria-label="Reset timer"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Subject Mastery Carousel */}
          <div className="flex justify-between items-end mb-3.5">
            <div>
              <h2 className="text-[19px] font-bold m-0" style={{ color: colors.text }}>
                Course Progress
              </h2>
              <p className="text-[13px] mt-0.5 m-0" style={{ color: colors.secondaryText }}>
                Tap any subject to view detailed performance
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/inside/progress')}
              className="flex items-center gap-0.5 text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer shrink-0"
              style={{ color: colors.primary }}
            >
              View All
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex gap-3.5 overflow-x-auto pb-1 scrollbar-hide">
            {SUBJECTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/inside/progress/${item.name}`)}
                className="w-[210px] shrink-0 text-left rounded-[18px] border overflow-hidden cursor-pointer transition-transform hover:-translate-y-0.5 p-0"
                style={{
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
                }}
              >
                <div className="h-[110px] w-full relative">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 0, 0, 0.25)' }} />
                  <span
                    className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[8px] text-white text-[12px] font-bold"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.name}
                  </span>
                </div>

                <div className="p-3.5">
                  <div className="flex justify-between items-center mb-2">
                    <span
                      className="flex items-center gap-1 text-[12px] font-medium"
                      style={{ color: colors.secondaryText }}
                    >
                      <Clock size={13} /> {item.totalHours}
                    </span>
                    <span className="text-[13px] font-bold" style={{ color: colors.text }}>
                      {item.progress}%
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-[3px] overflow-hidden"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <div
                      className="h-full rounded-[3px]"
                      style={{ width: `${item.progress}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Custom Scheduled Sessions Section */}
          {scheduledSessions.length > 0 && (
            <div className="mt-6">
              <div className="flex justify-between items-end mb-3.5">
                <div>
                  <h2 className="text-[19px] font-bold m-0" style={{ color: colors.text }}>
                    Custom Study Sessions
                  </h2>
                  <p className="text-[13px] mt-0.5 m-0" style={{ color: colors.secondaryText }}>
                    Your scheduled goals &amp; study blocks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/inside/create-session')}
                  className="text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer"
                  style={{ color: colors.primary }}
                >
                  + Add
                </button>
              </div>

              <div
                className="rounded-[20px] border overflow-hidden"
                style={{
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
                }}
              >
                {scheduledSessions.map((s, index) => {
                  const isLast = index === scheduledSessions.length - 1;
                  return (
                    <div
                      key={s.id}
                      className="flex items-center p-4"
                      style={{ borderBottom: isLast ? 'none' : `1px solid ${colors.border}` }}
                    >
                      <div
                        className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center mr-3.5 shrink-0"
                        style={{ backgroundColor: colors.surface, color: colors.primary }}
                      >
                        <Calendar size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-semibold truncate mb-0.5" style={{ color: colors.text }}>
                          {s.name}
                        </div>
                        <div className="text-[12px]" style={{ color: colors.secondaryText }}>
                          {s.subject} • {s.durationHours}h {s.durationMinutes}m • {s.mode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s.id)}
                        className="p-1.5 bg-transparent border-0 cursor-pointer"
                        style={{ color: colors.secondaryText }}
                        aria-label="Delete session"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Activities Section */}
          <div className="flex justify-between items-end mt-7 mb-3.5">
            <div>
              <h2 className="text-[19px] font-bold m-0" style={{ color: colors.text }}>
                Recent Activities
              </h2>
              <p className="text-[13px] mt-0.5 m-0" style={{ color: colors.secondaryText }}>
                Resume recent quizzes and practice modules
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/inside/recent-activities')}
              className="flex items-center gap-0.5 text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer shrink-0"
              style={{ color: colors.primary }}
            >
              All Activities
              <ChevronRight size={14} />
            </button>
          </div>

          <div
            className="rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
            }}
          >
            {RECENT_ACTIVITIES.map((activity, index) => {
              const isLast = index === RECENT_ACTIVITIES.length - 1;
              return (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => navigate(`/inside/activity/${activity.id}`)}
                  className="w-full text-left flex items-center p-4 bg-transparent border-0 cursor-pointer transition-opacity hover:opacity-80"
                  style={{ borderBottom: isLast ? 'none' : `1px solid ${colors.border}` }}
                >
                  <div
                    className="w-[42px] h-[42px] rounded-[12px] flex items-center justify-center mr-3.5 shrink-0"
                    style={{ backgroundColor: colors.surface, color: colors.primary }}
                  >
                    {activity.icon}
                  </div>
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="text-[14px] font-semibold truncate mb-0.5" style={{ color: colors.text }}>
                      {activity.title}
                    </div>
                    <div className="text-[12px]" style={{ color: colors.secondaryText }}>
                      {activity.subject} • {activity.duration} • {activity.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activity.score && (
                      <span
                        className="px-2 py-[3px] rounded-[6px] text-[11px] font-bold"
                        style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
                      >
                        {activity.score}
                      </span>
                    )}
                    <ChevronRight size={16} color={colors.secondaryText} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <BottomNav />

      <NoticeModal
        open={Boolean(timerNotice)}
        title={timerNotice?.title || ''}
        message={timerNotice?.message || ''}
        onClose={() => setTimerNotice(null)}
      />
    </div>
  );
}
