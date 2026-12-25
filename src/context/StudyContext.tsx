import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityRecord,
  ChatThread,
  FocusLog,
  ScheduledSession,
  StorageService,
  ThemePreference,
  UserProfile,
  UserSettings,
  calculateStreakDays,
  createWelcomeThread,
  getIsoDayOffset,
} from '@/services/storage';
import { SubjectKey } from '@/services/studyData';
import { playFocusChime } from '@/utils/audio';

export type TimerPhase = 'focus' | 'break';

export interface ActiveTimerState {
  phase: TimerPhase;
  focusMinutes: number;
  breakMinutes: number;
  timeLeft: number;
  isRunning: boolean;
  subject: SubjectKey;
  sessionId?: string;
  sessionLabel?: string;
  completedBlocksToday: number;
}

interface StudyContextValue {
  profile: UserProfile;
  settings: UserSettings;
  sessions: ScheduledSession[];
  activities: ActivityRecord[];
  focusLogs: FocusLog[];
  completedTopics: Record<string, boolean>;
  completedPhysicsSections: string[];
  chatThreads: ChatThread[];
  isDark: boolean;
  streakDays: number;
  totalFocusHours: number;
  weeklyFocusHours: number;
  averageQuizScore: number | null;
  lastTimerToast: string | null;
  clearTimerToast: () => void;

  // Profile & Settings
  updateProfile: (partial: Partial<UserProfile>) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  setTheme: (theme: ThemePreference) => void;

  // Sessions
  addSession: (session: Omit<ScheduledSession, 'id' | 'createdAt'>) => ScheduledSession;
  updateSession: (id: string, partial: Partial<ScheduledSession>) => void;
  toggleSessionComplete: (id: string) => void;
  deleteSession: (id: string) => void;

  // Activities & Logs
  logActivity: (activity: Omit<ActivityRecord, 'id' | 'timestamp'>) => ActivityRecord;
  deleteActivity: (id: string) => void;
  logFocusMinutes: (subject: SubjectKey, minutes: number, label: string) => void;

  // Curriculum completion
  toggleSyllabusTopic: (topicId: string) => void;
  togglePhysicsSection: (sectionId: string) => void;

  // Chat Threads
  saveChatThreads: (threads: ChatThread[]) => void;

  // Global Pomodoro Timer
  timer: ActiveTimerState;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setTimerPreset: (focusMinutes: number, breakMinutes: number) => void;
  setTimerPhase: (phase: TimerPhase) => void;
  setTimerSubject: (subject: SubjectKey) => void;
  launchSessionInTimer: (session: ScheduledSession) => void;
  completeTimerEarly: () => void;

  // Data management
  resetAllData: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function resolveIsDark(pref: ThemePreference): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(() => StorageService.getProfileSync());
  const [settings, setSettings] = useState<UserSettings>(() => StorageService.getSettingsSync());
  const [sessions, setSessions] = useState<ScheduledSession[]>(() => StorageService.getSessionsSync());
  const [activities, setActivities] = useState<ActivityRecord[]>(() => StorageService.getActivitiesSync());
  const [focusLogs, setFocusLogs] = useState<FocusLog[]>(() => StorageService.getFocusLogsSync());
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>(() =>
    StorageService.getCompletedTopicsSync()
  );
  const [completedPhysicsSections, setCompletedPhysicsSections] = useState<string[]>(() =>
    StorageService.getCompletedPhysicsSectionsSync()
  );
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => StorageService.getChatThreadsSync());
  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark(StorageService.getSettingsSync().theme));
  const [lastTimerToast, setLastTimerToast] = useState<string | null>(null);

  const [timer, setTimer] = useState<ActiveTimerState>(() => {
    const initialSettings = StorageService.getSettingsSync();
    return {
      phase: 'focus',
      focusMinutes: initialSettings.defaultFocusMinutes,
      breakMinutes: initialSettings.defaultBreakMinutes,
      timeLeft: initialSettings.defaultFocusMinutes * 60,
      isRunning: false,
      subject: 'Mathematics',
      completedBlocksToday: 0,
    };
  });

  // Apply theme to <html>
  useEffect(() => {
    const apply = () => {
      const dark = resolveIsDark(settings.theme);
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();

    if (settings.theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => apply();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [settings.theme]);

  // Ref for sound setting inside timer callback
  const soundEnabledRef = useRef(settings.soundEnabled);
  soundEnabledRef.current = settings.soundEnabled;

  const logFocusMinutes = useCallback((subject: SubjectKey, minutes: number, label: string) => {
    if (minutes <= 0) return;
    const entry: FocusLog = {
      id: `focus_${Date.now()}`,
      subject,
      minutes,
      label,
      timestamp: Date.now(),
      isoDate: getIsoDayOffset(0),
    };
    setFocusLogs((prev) => {
      const next = [entry, ...prev];
      StorageService.saveFocusLogsSync(next);
      return next;
    });
    const act: ActivityRecord = {
      id: `act_focus_${Date.now()}`,
      routeId: 'focus',
      title: label,
      subject,
      duration: `${minutes}m`,
      minutes,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: 'Focused',
      timestamp: Date.now(),
      kind: 'focus',
    };
    setActivities((prev) => {
      const next = [act, ...prev];
      StorageService.saveActivitiesSync(next);
      return next;
    });
  }, []);

  // Global ticking interval so timer keeps working across pages
  useEffect(() => {
    if (!timer.isRunning) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.timeLeft <= 1) {
          if (soundEnabledRef.current) {
            playFocusChime(prev.phase === 'focus' ? 'focus' : 'break');
          }
          if (prev.phase === 'focus') {
            const label = prev.sessionLabel || `${prev.subject} Focus Sprint`;
            window.setTimeout(() => {
              logFocusMinutes(prev.subject, prev.focusMinutes, label);
              setLastTimerToast(`Completed ${prev.focusMinutes}m ${prev.subject} focus block`);
            }, 0);
            return {
              ...prev,
              phase: 'break',
              isRunning: false,
              timeLeft: prev.breakMinutes * 60,
              completedBlocksToday: prev.completedBlocksToday + 1,
            };
          } else {
            window.setTimeout(() => {
              setLastTimerToast('Break finished — ready for your next focus block');
            }, 0);
            return {
              ...prev,
              phase: 'focus',
              isRunning: false,
              timeLeft: prev.focusMinutes * 60,
            };
          }
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.isRunning, logFocusMinutes]);

  // Update browser tab title while running
  useEffect(() => {
    if (timer.isRunning) {
      const mins = String(Math.floor(timer.timeLeft / 60)).padStart(2, '0');
      const secs = String(timer.timeLeft % 60).padStart(2, '0');
      document.title = `${mins}:${secs} · ${timer.phase === 'focus' ? 'Focus' : 'Break'} — StudyMate AI`;
    } else {
      document.title = 'StudyMate AI';
    }
  }, [timer.isRunning, timer.timeLeft, timer.phase]);

  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    const next = StorageService.saveProfileSync(partial);
    setProfile(next);
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    const next = StorageService.saveSettingsSync(partial);
    setSettings(next);
  }, []);

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      updateSettings({ theme });
    },
    [updateSettings]
  );

  const addSession = useCallback((session: Omit<ScheduledSession, 'id' | 'createdAt'>) => {
    const created: ScheduledSession = {
      ...session,
      id: `session_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setSessions((prev) => {
      const next = [created, ...prev];
      StorageService.saveSessionsSync(next);
      return next;
    });
    return created;
  }, []);

  const updateSession = useCallback((id: string, partial: Partial<ScheduledSession>) => {
    setSessions((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...partial } : s));
      StorageService.saveSessionsSync(next);
      return next;
    });
  }, []);

  const toggleSessionComplete = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s));
      StorageService.saveSessionsSync(next);
      return next;
    });
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      StorageService.saveSessionsSync(next);
      return next;
    });
  }, []);

  const logActivity = useCallback((activity: Omit<ActivityRecord, 'id' | 'timestamp'>) => {
    const record: ActivityRecord = {
      ...activity,
      id: `act_${Date.now()}`,
      timestamp: Date.now(),
    };
    setActivities((prev) => {
      const next = [record, ...prev];
      StorageService.saveActivitiesSync(next);
      return next;
    });
    return record;
  }, []);

  const deleteActivity = useCallback((id: string) => {
    setActivities((prev) => {
      const next = prev.filter((a) => a.id !== id);
      StorageService.saveActivitiesSync(next);
      return next;
    });
  }, []);

  const toggleSyllabusTopic = useCallback((topicId: string) => {
    setCompletedTopics((prev) => {
      const next = { ...prev, [topicId]: !prev[topicId] };
      StorageService.saveCompletedTopicsSync(next);
      return next;
    });
  }, []);

  const togglePhysicsSection = useCallback((sectionId: string) => {
    setCompletedPhysicsSections((prev) => {
      const exists = prev.includes(sectionId);
      const next = exists ? prev.filter((s) => s !== sectionId) : [...prev, sectionId];
      StorageService.saveCompletedPhysicsSectionsSync(next);
      return next;
    });
  }, []);

  const saveChatThreads = useCallback((threads: ChatThread[]) => {
    const normalized = threads.length > 0 ? threads : [createWelcomeThread()];
    setChatThreads(normalized);
    StorageService.saveChatThreadsSync(normalized);
  }, []);

  const startTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: true }));
  }, []);

  const pauseTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: false }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      timeLeft: (prev.phase === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60,
    }));
  }, []);

  const setTimerPreset = useCallback((focusMinutes: number, breakMinutes: number) => {
    setTimer((prev) => ({
      ...prev,
      focusMinutes,
      breakMinutes,
      phase: 'focus',
      isRunning: false,
      timeLeft: focusMinutes * 60,
      sessionId: undefined,
      sessionLabel: undefined,
    }));
  }, []);

  const setTimerPhase = useCallback((phase: TimerPhase) => {
    setTimer((prev) => ({
      ...prev,
      phase,
      isRunning: false,
      timeLeft: (phase === 'focus' ? prev.focusMinutes : prev.breakMinutes) * 60,
    }));
  }, []);

  const setTimerSubject = useCallback((subject: SubjectKey) => {
    setTimer((prev) => ({ ...prev, subject }));
  }, []);

  const launchSessionInTimer = useCallback((session: ScheduledSession) => {
    const totalMins = Math.max(5, Math.min(180, session.durationHours * 60 + session.durationMinutes));
    const allKeys: SubjectKey[] = [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'Computer Science',
      'History',
      'English',
      'Geography',
    ];
    const subjectCandidate = allKeys.includes(session.subject as SubjectKey)
      ? (session.subject as SubjectKey)
      : 'Mathematics';

    setTimer((prev) => ({
      ...prev,
      phase: 'focus',
      focusMinutes: totalMins,
      timeLeft: totalMins * 60,
      isRunning: true,
      subject: subjectCandidate,
      sessionId: session.id,
      sessionLabel: session.name,
    }));
  }, []);

  const completeTimerEarly = useCallback(() => {
    setTimer((prev) => {
      if (prev.phase !== 'focus') {
        return { ...prev, phase: 'focus', isRunning: false, timeLeft: prev.focusMinutes * 60 };
      }
      const elapsedSeconds = prev.focusMinutes * 60 - prev.timeLeft;
      const loggedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      const label = prev.sessionLabel || `${prev.subject} Focus Sprint`;
      window.setTimeout(() => {
        logFocusMinutes(prev.subject, loggedMinutes, label);
        setLastTimerToast(`Logged ${loggedMinutes}m ${prev.subject} focus block`);
      }, 0);
      if (soundEnabledRef.current) playFocusChime('focus');
      return {
        ...prev,
        phase: 'break',
        isRunning: false,
        timeLeft: prev.breakMinutes * 60,
        completedBlocksToday: prev.completedBlocksToday + 1,
      };
    });
  }, [logFocusMinutes]);

  const resetAllData = useCallback(() => {
    StorageService.resetToSampleData();
    setProfile(StorageService.getProfileSync());
    setSettings(StorageService.getSettingsSync());
    setSessions(StorageService.getSessionsSync());
    setActivities(StorageService.getActivitiesSync());
    setFocusLogs(StorageService.getFocusLogsSync());
    setCompletedTopics(StorageService.getCompletedTopicsSync());
    setCompletedPhysicsSections(StorageService.getCompletedPhysicsSectionsSync());
    setChatThreads(StorageService.getChatThreadsSync());
  }, []);

  const streakDays = useMemo(
    () => calculateStreakDays(focusLogs, activities),
    [focusLogs, activities]
  );

  const weeklyFocusHours = useMemo(() => {
    const cutoff = Date.now() - 7 * 86400000;
    const mins = focusLogs.filter((l) => l.timestamp >= cutoff).reduce((sum, l) => sum + l.minutes, 0);
    return Number((mins / 60).toFixed(1));
  }, [focusLogs]);

  const totalFocusHours = useMemo(() => {
    const mins = focusLogs.reduce((sum, l) => sum + l.minutes, 0);
    return Number(((1100 + mins) / 60).toFixed(1));
  }, [focusLogs]);

  const averageQuizScore = useMemo(() => {
    const scores = activities
      .filter((a) => typeof a.numericScore === 'number' && a.kind === 'quiz')
      .map((a) => a.numericScore as number);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
  }, [activities]);

  const value: StudyContextValue = {
    profile,
    settings,
    sessions,
    activities,
    focusLogs,
    completedTopics,
    completedPhysicsSections,
    chatThreads,
    isDark,
    streakDays,
    totalFocusHours,
    weeklyFocusHours,
    averageQuizScore,
    lastTimerToast,
    clearTimerToast: () => setLastTimerToast(null),
    updateProfile,
    updateSettings,
    setTheme,
    addSession,
    updateSession,
    toggleSessionComplete,
    deleteSession,
    logActivity,
    deleteActivity,
    logFocusMinutes,
    toggleSyllabusTopic,
    togglePhysicsSection,
    saveChatThreads,
    timer,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerPreset,
    setTimerPhase,
    setTimerSubject,
    launchSessionInTimer,
    completeTimerEarly,
    resetAllData,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
};

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
