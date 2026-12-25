import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import AcademicFormPage from './pages/Auth/AcademicFormPage';
import HomePage from './pages/inside/HomePage';
import ProfilePage from './pages/inside/ProfilePage';
import CreateSessionPage from './pages/inside/CreateSessionPage';
import ProgressPage from './pages/inside/ProgressPage';
import AIPage from './pages/inside/AIPage';
import RecentActivitiesPage from './pages/inside/RecentActivitiesPage';
import {
  MathematicsProgress,
  PhysicsProgress,
  ChemistryProgress,
  BiologyProgress,
} from './pages/inside/SubjectProgressPages';
import {
  QuizView,
  MATH_QUIZ,
  CHEMISTRY_QUIZ,
  BIOLOGY_QUIZ,
} from './pages/inside/activity/QuizView';
import PhysicsChapterPage from './pages/inside/activity/PhysicsChapterPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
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
        <Route path="/inside/recent-activities" element={<RecentActivitiesPage />} />
        <Route path="/inside/progress/Mathematics" element={<MathematicsProgress />} />
        <Route path="/inside/progress/Physics" element={<PhysicsProgress />} />
        <Route path="/inside/progress/Chemistry" element={<ChemistryProgress />} />
        <Route path="/inside/progress/Biology" element={<BiologyProgress />} />
        <Route path="/inside/activity/1" element={<QuizView config={MATH_QUIZ} />} />
        <Route path="/inside/activity/2" element={<PhysicsChapterPage />} />
        <Route path="/inside/activity/3" element={<QuizView config={CHEMISTRY_QUIZ} />} />
        <Route path="/inside/activity/4" element={<QuizView config={BIOLOGY_QUIZ} />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
