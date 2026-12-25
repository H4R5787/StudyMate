import { SubjectKey, SUBJECT_LIST } from './studyData';
import { TutorMode } from './tutor';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  university: string;
  major: string;
  graduationYear: string;
  educationLevel?: string;
  dateOfBirth?: string;
  targetSubject?: string;
  studyHoursPerDay?: string;
  goals?: string[];
  avatarUri?: string | null;
}

export interface ScheduledSession {
  id: string;
  name: string;
  subject: SubjectKey | string;
  durationHours: number;
  durationMinutes: number;
  mode: 'individual' | 'group';
  scheduledDate?: string;
  completed?: boolean;
  notes?: string;
  attachments?: string[];
  createdAt: string;
}

export interface QuizAttemptReview {
  question: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  explanation: string;
}

export interface ActivityRecord {
  id: string;
  routeId: string;
  title: string;
  subject: SubjectKey | string;
  duration: string;
  minutes: number;
  date: string;
  score: string;
  numericScore?: number;
  timestamp: number;
  kind: 'quiz' | 'chapter' | 'focus' | 'session';
  review?: QuizAttemptReview[];
}

export interface FocusLog {
  id: string;
  subject: SubjectKey;
  minutes: number;
  label: string;
  timestamp: number;
  isoDate: string; // YYYY-MM-DD
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  source?: 'gemini' | 'guide';
  tutorStyle?: TutorMode;
}

export interface ChatThread {
  id: string;
  title: string;
  subject: string;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface UserSettings {
  theme: ThemePreference;
  defaultFocusMinutes: number;
  defaultBreakMinutes: number;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  offlineSync: boolean;
  language: string;
}

export interface StudyExportPayload {
  exportedAt: string;
  profile: UserProfile;
  settings: UserSettings;
  sessions: ScheduledSession[];
  activities: ActivityRecord[];
  focusLogs: FocusLog[];
  completedTopics: Record<string, boolean>;
  completedPhysicsSections: string[];
  chatThreads: ChatThread[];
}

const STORAGE_KEYS = {
  PROFILE: '@studymate_user_profile',
  SESSIONS: '@studymate_saved_sessions',
  ACTIVITIES: '@studymate_activity_history',
  FOCUS_LOGS: '@studymate_focus_logs',
  TOPICS: '@studymate_completed_topics',
  PHYSICS_SECTIONS: '@studymate_physics_sections',
  CHAT_THREADS: '@studymate_chat_threads',
  SETTINGS: '@studymate_app_settings',
  SEEDED: '@studymate_seeded_v2',
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Rivera',
  email: 'alex.rivera@studymate.edu',
  bio: 'Focused on building deep intuition across calculus, classical mechanics, and molecular biology.',
  university: 'State University',
  major: 'Applied Sciences',
  graduationYear: '2027',
  educationLevel: 'Undergraduate',
  targetSubject: 'Physics',
  studyHoursPerDay: '2.5',
  goals: ['Master Calculus II', 'Complete Classical Mechanics', 'Maintain daily focus streak'],
  avatarUri: null,
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  defaultFocusMinutes: 25,
  defaultBreakMinutes: 5,
  notificationsEnabled: true,
  soundEnabled: true,
  offlineSync: true,
  language: 'English (US)',
};

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    console.warn('localStorage write error:', e);
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    console.warn('localStorage remove error:', e);
  }
}

export function getIsoDayOffset(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function createSeedFocusLogs(): FocusLog[] {
  const pattern: Array<{ daysAgo: number; subject: SubjectKey; minutes: number; label: string }> = [
    { daysAgo: 6, subject: 'Mathematics', minutes: 50, label: 'Integration practice' },
    { daysAgo: 5, subject: 'Physics', minutes: 45, label: 'Free-body diagrams' },
    { daysAgo: 5, subject: 'Chemistry', minutes: 25, label: 'Molarity worksheet' },
    { daysAgo: 4, subject: 'Biology', minutes: 50, label: 'Cellular respiration notes' },
    { daysAgo: 3, subject: 'Mathematics', minutes: 60, label: 'Determinants review' },
    { daysAgo: 2, subject: 'Physics', minutes: 50, label: 'Projectile motion drills' },
    { daysAgo: 2, subject: 'Chemistry', minutes: 35, label: 'Equation balancing' },
    { daysAgo: 1, subject: 'Biology', minutes: 40, label: 'Mitosis flashcards' },
    { daysAgo: 1, subject: 'Mathematics', minutes: 25, label: 'Chain rule warm-up' },
    { daysAgo: 0, subject: 'Physics', minutes: 25, label: 'Energy conservation sprint' },
  ];

  return pattern.map((item, idx) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - item.daysAgo);
    return {
      id: `seed_focus_${idx}`,
      subject: item.subject,
      minutes: item.minutes,
      label: item.label,
      timestamp: dt.getTime(),
      isoDate: getIsoDayOffset(item.daysAgo),
    };
  });
}

function createSeedSessions(): ScheduledSession[] {
  return [
    {
      id: 'seed_session_1',
      name: 'Projectile Motion Problem Set',
      subject: 'Physics',
      durationHours: 0,
      durationMinutes: 45,
      mode: 'individual',
      scheduledDate: getIsoDayOffset(0),
      completed: false,
      notes: 'Focus on separating vertical flight time from horizontal range.',
      attachments: ['kinematics_sheet.pdf'],
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'seed_session_2',
      name: 'Eigenvalues & Matrix Diagonalization',
      subject: 'Mathematics',
      durationHours: 1,
      durationMinutes: 0,
      mode: 'group',
      scheduledDate: getIsoDayOffset(-1),
      completed: false,
      notes: 'Compare worked solutions for problem set #4.',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
      id: 'seed_session_3',
      name: 'Mitosis Active Recall Sprint',
      subject: 'Biology',
      durationHours: 0,
      durationMinutes: 25,
      mode: 'individual',
      scheduledDate: getIsoDayOffset(-2),
      completed: false,
      notes: 'Review P-MAT flashcards before attempting the mastery quiz.',
      createdAt: new Date(Date.now() - 259200000).toISOString(),
    },
  ];
}

function createSeedActivities(): ActivityRecord[] {
  const now = Date.now();
  return [
    {
      id: 'seed_act_1',
      routeId: '1',
      title: 'Calculus & Linear Algebra Quiz',
      subject: 'Mathematics',
      duration: '12m',
      minutes: 12,
      date: new Date(now - 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: '88%',
      numericScore: 88,
      timestamp: now - 86400000,
      kind: 'quiz',
    },
    {
      id: 'seed_act_2',
      routeId: '2',
      title: 'Classical Mechanics · Section 2.1',
      subject: 'Physics',
      duration: '25m',
      minutes: 25,
      date: new Date(now - 172800000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: 'Completed',
      numericScore: 100,
      timestamp: now - 172800000,
      kind: 'chapter',
    },
    {
      id: 'seed_act_3',
      routeId: '3',
      title: 'Stoichiometry & Molarity Quiz',
      subject: 'Chemistry',
      duration: '10m',
      minutes: 10,
      date: new Date(now - 259200000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: '75%',
      numericScore: 75,
      timestamp: now - 259200000,
      kind: 'quiz',
    },
  ];
}

function createSeedTopics(): Record<string, boolean> {
  return {
    'math-1': true,
    'math-2': true,
    'math-3': true,
    'math-4': true,
    'phys-1': true,
    'phys-2': true,
    'phys-3': true,
    'chem-1': true,
    'chem-2': true,
    'chem-3': true,
    'bio-1': true,
    'bio-2': true,
  };
}

export function createWelcomeThread(): ChatThread {
  return {
    id: 'thread_welcome',
    title: 'Getting started with StudyMate',
    subject: 'General',
    updatedAt: Date.now(),
    messages: [
      {
        id: 'msg_welcome_1',
        role: 'assistant',
        source: 'guide',
        tutorStyle: 'explain',
        timestamp: Date.now(),
        content: `### Welcome to StudyMate Tutor

Ask me to break down a derivation, walk you through a tricky formula with **Socratic hints**, generate quick practice problems, or condense a chapter into an exam-ready summary.

Try picking a subject above or asking:
- *"Walk me through Newton's laws with a worked example"*
- *"How do I differentiate x² · sin(x)?"*
- *"Compare mitosis and meiosis for an exam"*`,
      },
    ],
  };
}

export const StorageService = {
  ensureSeeded(): void {
    if (readStorage(STORAGE_KEYS.SEEDED)) return;
    if (!readStorage(STORAGE_KEYS.PROFILE)) {
      writeStorage(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
    }
    if (!readStorage(STORAGE_KEYS.SESSIONS)) {
      writeStorage(STORAGE_KEYS.SESSIONS, JSON.stringify(createSeedSessions()));
    }
    if (!readStorage(STORAGE_KEYS.ACTIVITIES)) {
      writeStorage(STORAGE_KEYS.ACTIVITIES, JSON.stringify(createSeedActivities()));
    }
    if (!readStorage(STORAGE_KEYS.FOCUS_LOGS)) {
      writeStorage(STORAGE_KEYS.FOCUS_LOGS, JSON.stringify(createSeedFocusLogs()));
    }
    if (!readStorage(STORAGE_KEYS.TOPICS)) {
      writeStorage(STORAGE_KEYS.TOPICS, JSON.stringify(createSeedTopics()));
    }
    if (!readStorage(STORAGE_KEYS.PHYSICS_SECTIONS)) {
      writeStorage(STORAGE_KEYS.PHYSICS_SECTIONS, JSON.stringify(['2.1']));
    }
    if (!readStorage(STORAGE_KEYS.CHAT_THREADS)) {
      writeStorage(STORAGE_KEYS.CHAT_THREADS, JSON.stringify([createWelcomeThread()]));
    }
    if (!readStorage(STORAGE_KEYS.SETTINGS)) {
      writeStorage(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    writeStorage(STORAGE_KEYS.SEEDED, '1');
  },

  getProfileSync(): UserProfile {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.PROFILE);
      if (data) return { ...DEFAULT_PROFILE, ...JSON.parse(data) };
    } catch {}
    return DEFAULT_PROFILE;
  },

  saveProfileSync(partial: Partial<UserProfile>): UserProfile {
    const updated = { ...this.getProfileSync(), ...partial };
    writeStorage(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    return updated;
  },

  getSessionsSync(): ScheduledSession[] {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.SESSIONS);
      if (data) return JSON.parse(data);
    } catch {}
    return [];
  },

  saveSessionsSync(sessions: ScheduledSession[]): void {
    writeStorage(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  },

  getActivitiesSync(): ActivityRecord[] {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.ACTIVITIES);
      if (data) return JSON.parse(data);
    } catch {}
    return [];
  },

  saveActivitiesSync(activities: ActivityRecord[]): void {
    writeStorage(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities.slice(0, 80)));
  },

  getFocusLogsSync(): FocusLog[] {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.FOCUS_LOGS);
      if (data) return JSON.parse(data);
    } catch {}
    return [];
  },

  saveFocusLogsSync(logs: FocusLog[]): void {
    writeStorage(STORAGE_KEYS.FOCUS_LOGS, JSON.stringify(logs.slice(0, 200)));
  },

  getCompletedTopicsSync(): Record<string, boolean> {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.TOPICS);
      if (data) return JSON.parse(data);
    } catch {}
    return {};
  },

  saveCompletedTopicsSync(map: Record<string, boolean>): void {
    writeStorage(STORAGE_KEYS.TOPICS, JSON.stringify(map));
  },

  getCompletedPhysicsSectionsSync(): string[] {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.PHYSICS_SECTIONS);
      if (data) return JSON.parse(data);
    } catch {}
    return ['2.1'];
  },

  saveCompletedPhysicsSectionsSync(ids: string[]): void {
    writeStorage(STORAGE_KEYS.PHYSICS_SECTIONS, JSON.stringify(ids));
  },

  getChatThreadsSync(): ChatThread[] {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.CHAT_THREADS);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [createWelcomeThread()];
  },

  saveChatThreadsSync(threads: ChatThread[]): void {
    writeStorage(STORAGE_KEYS.CHAT_THREADS, JSON.stringify(threads.slice(0, 30)));
  },

  getSettingsSync(): UserSettings {
    this.ensureSeeded();
    try {
      const data = readStorage(STORAGE_KEYS.SETTINGS);
      if (data) return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    } catch {}
    return DEFAULT_SETTINGS;
  },

  saveSettingsSync(partial: Partial<UserSettings>): UserSettings {
    const updated = { ...this.getSettingsSync(), ...partial };
    writeStorage(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  },

  exportPayload(): StudyExportPayload {
    return {
      exportedAt: new Date().toISOString(),
      profile: this.getProfileSync(),
      settings: this.getSettingsSync(),
      sessions: this.getSessionsSync(),
      activities: this.getActivitiesSync(),
      focusLogs: this.getFocusLogsSync(),
      completedTopics: this.getCompletedTopicsSync(),
      completedPhysicsSections: this.getCompletedPhysicsSectionsSync(),
      chatThreads: this.getChatThreadsSync(),
    };
  },

  resetToSampleData(): void {
    Object.values(STORAGE_KEYS).forEach((k) => removeStorage(k));
    this.ensureSeeded();
  },

  clearAll(): Promise<void> {
    Object.values(STORAGE_KEYS).forEach((k) => removeStorage(k));
    return Promise.resolve();
  },

  // Backward-compatible async wrappers
  async getProfile(): Promise<UserProfile> {
    return this.getProfileSync();
  },
  async saveProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    return this.saveProfileSync(profile);
  },
  async getSessions(): Promise<ScheduledSession[]> {
    return this.getSessionsSync();
  },
  async addSession(session: Omit<ScheduledSession, 'id' | 'createdAt'>): Promise<ScheduledSession> {
    const newSession: ScheduledSession = {
      ...session,
      id: 'session_' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    this.saveSessionsSync([newSession, ...this.getSessionsSync()]);
    return newSession;
  },
  async deleteSession(sessionId: string): Promise<void> {
    this.saveSessionsSync(this.getSessionsSync().filter((s) => s.id !== sessionId));
  },
  async getActivities(): Promise<ActivityRecord[]> {
    return this.getActivitiesSync();
  },
  async saveActivity(activity: Omit<ActivityRecord, 'id' | 'timestamp'>): Promise<ActivityRecord> {
    const record: ActivityRecord = {
      ...activity,
      id: 'act_' + Date.now(),
      timestamp: Date.now(),
    };
    this.saveActivitiesSync([record, ...this.getActivitiesSync()]);
    return record;
  },
  async getSettings(): Promise<UserSettings> {
    return this.getSettingsSync();
  },
  async saveSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return this.saveSettingsSync(settings);
  },
};

export function calculateStreakDays(focusLogs: FocusLog[], activities: ActivityRecord[]): number {
  const activeDays = new Set<string>();
  focusLogs.forEach((l) => activeDays.add(l.isoDate));
  activities.forEach((a) => {
    activeDays.add(new Date(a.timestamp).toISOString().slice(0, 10));
  });

  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const day = getIsoDayOffset(i);
    if (activeDays.has(day)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function getSubjectProgressSummary(
  subjectKey: SubjectKey,
  completedTopics: Record<string, boolean>,
  focusLogs: FocusLog[],
  activities: ActivityRecord[]
) {
  const def = SUBJECT_LIST.find((s) => s.key === subjectKey)!;
  const totalTopics = def.syllabus.length;
  const doneTopics = def.syllabus.filter((t) => Boolean(completedTopics[t.id])).length;
  const topicPct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;

  const extraMinutes = focusLogs
    .filter((l) => l.subject === subjectKey)
    .reduce((sum, l) => sum + l.minutes, 0);
  const totalHours = Number(((def.baseMinutes + extraMinutes) / 60).toFixed(1));

  const quizScores = activities
    .filter((a) => a.subject === subjectKey && typeof a.numericScore === 'number')
    .map((a) => a.numericScore as number);
  const avgScore =
    quizScores.length > 0
      ? Math.round(quizScores.reduce((sum, v) => sum + v, 0) / quizScores.length)
      : null;

  return {
    doneTopics,
    totalTopics,
    progressPct: topicPct,
    totalHours,
    weeklyMinutes: extraMinutes,
    avgScore,
  };
}
