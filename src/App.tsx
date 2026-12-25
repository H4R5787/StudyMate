import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudyProvider } from './context/StudyContext';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/Auth/LoginPage';
import { SignupPage } from './pages/Auth/SignupPage';
import { ForgotPasswordPage } from './pages/Auth/ForgotPasswordPage';
import { AcademicFormPage } from './pages/Auth/AcademicFormPage';
import { HomePage } from './pages/inside/HomePage';
import { ProfilePage } from './pages/inside/ProfilePage';
import { CreateSessionPage } from './pages/inside/CreateSessionPage';
import { ProgressPage } from './pages/inside/ProgressPage';
import { AIPage } from './pages/inside/AIPage';
import { PaperQuizPage } from './pages/inside/PaperQuizPage';
import { RecentActivitiesPage } from './pages/inside/RecentActivitiesPage';
import {
  BiologyProgress,
  ChemistryProgress,
  ComputerScienceProgress,
  EnglishProgress,
  GeographyProgress,
  HistoryProgress,
  MathematicsProgress,
  PhysicsProgress,
} from './pages/inside/SubjectProgressPages';
import { QuizView } from './pages/inside/activity/QuizView';
import {
  BIOLOGY_QUIZ,
  CHEMISTRY_QUIZ,
  CS_QUIZ,
  ENGLISH_QUIZ,
  GEOGRAPHY_QUIZ,
  HISTORY_QUIZ,
  MATH_QUIZ,
} from './services/studyData';
import { PhysicsChapterPage } from './pages/inside/activity/PhysicsChapterPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <StudyProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/Auth/login" element={<LoginPage />} />
          <Route path="/Auth/signup" element={<SignupPage />} />
          <Route path="/Auth/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/Auth/form-ai" element={<AcademicFormPage />} />
          <Route path="/inside/Home" element={<HomePage />} />
          <Route path="/inside/profile" element={<ProfilePage />} />
          <Route path="/inside/create-session" element={<CreateSessionPage />} />
          <Route path="/inside/progress" element={<ProgressPage />} />
          <Route path="/inside/ai-pages" element={<AIPage />} />
          <Route path="/inside/paper-quiz" element={<PaperQuizPage />} />
          <Route path="/inside/recent-activities" element={<RecentActivitiesPage />} />
          <Route path="/inside/progress/Mathematics" element={<MathematicsProgress />} />
          <Route path="/inside/progress/Physics" element={<PhysicsProgress />} />
          <Route path="/inside/progress/Chemistry" element={<ChemistryProgress />} />
          <Route path="/inside/progress/Biology" element={<BiologyProgress />} />
          <Route path="/inside/progress/Computer-Science" element={<ComputerScienceProgress />} />
          <Route path="/inside/progress/History" element={<HistoryProgress />} />
          <Route path="/inside/progress/English" element={<EnglishProgress />} />
          <Route path="/inside/progress/Geography" element={<GeographyProgress />} />
          <Route
            path="/inside/activity/1"
            element={<QuizView title="Math Practice Quiz" subject="Mathematics" routeId="1" questions={MATH_QUIZ} />}
          />
          <Route path="/inside/activity/2" element={<PhysicsChapterPage />} />
          <Route
            path="/inside/activity/3"
            element={<QuizView title="Chemistry Practice Quiz" subject="Chemistry" routeId="3" questions={CHEMISTRY_QUIZ} />}
          />
          <Route
            path="/inside/activity/4"
            element={<QuizView title="Biology Quiz & Cards" subject="Biology" routeId="4" questions={BIOLOGY_QUIZ} />}
          />
          <Route
            path="/inside/activity/5"
            element={<QuizView title="Computer Science Quiz" subject="Computer Science" routeId="5" questions={CS_QUIZ} />}
          />
          <Route
            path="/inside/activity/6"
            element={<QuizView title="World History Quiz" subject="History" routeId="6" questions={HISTORY_QUIZ} />}
          />
          <Route
            path="/inside/activity/7"
            element={<QuizView title="English & Writing Quiz" subject="English" routeId="7" questions={ENGLISH_QUIZ} />}
          />
          <Route
            path="/inside/activity/8"
            element={<QuizView title="Geography Quiz" subject="Geography" routeId="8" questions={GEOGRAPHY_QUIZ} />}
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudyProvider>
  );
}
