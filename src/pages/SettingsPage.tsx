import React, { useState, useEffect } from 'react';
import {
  UserCircle,
  Mail,
  Lock,
  Bell,
  Volume2,
  CloudOff,
  Languages,
  HelpCircle,
  AlertCircle,
  Info,
  FileText,
  Shield,
  ChevronRight,
  Check,
  GraduationCap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { AppHeader } from '../components/AppHeader';
import { NoticeModal } from '../components/NoticeModal';
import { StorageService } from '../services/storage';

const LANGUAGES = [
  'English (US)',
  'Spanish (Español)',
  'French (Français)',
  'German (Deutsch)',
  'Mandarin (中文)',
];

const SwitchControl: React.FC<{ checked: boolean; onChange: (val: boolean) => void }> = ({
  checked,
  onChange,
}) => {
  const { colors } = useTheme();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full p-0.5 border-0 cursor-pointer transition-colors relative shrink-0"
      style={{ backgroundColor: checked ? colors.primary : colors.border }}
    >
      <span
        className="block w-5 h-5 rounded-full bg-white transition-transform"
        style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  );
};

export default function SettingsPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [email, setEmail] = useState('alex@studymate.ai');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [offlineSync, setOfflineSync] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('English (US)');

  const [modalType, setModalType] = useState<string | null>(null);
  const [modalInput, setModalInput] = useState('');
  const [modalInput2, setModalInput2] = useState('');
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    StorageService.getSettings().then((s) => {
      setNotificationsEnabled(s.notificationsEnabled);
      setSoundEnabled(s.soundEnabled);
      setOfflineSync(s.offlineSync);
      setSelectedLanguage(s.language);
    });
    StorageService.getProfile().then((p) => {
      if (p.email) setEmail(p.email);
    });
  }, []);

  const openModal = (type: string) => {
    setModalType(type);
    setModalInput('');
    setModalInput2('');
  };

  const closeModal = () => setModalType(null);

  const handleModalSubmit = async () => {
    if (modalType === 'email') {
      if (!modalInput.includes('@')) {
        setNotice({ title: 'Invalid Email', message: 'Please enter a valid email address.' });
        return;
      }
      setEmail(modalInput.trim());
      await StorageService.saveProfile({ email: modalInput.trim() });
      setNotice({
        title: 'Email Updated',
        message: `Your account email has been updated to ${modalInput.trim()}.`,
      });
    } else if (modalType === 'password') {
      if (modalInput.length < 6) {
        setNotice({
          title: 'Invalid Password',
          message: 'Password must be at least 6 characters.',
        });
        return;
      }
      if (modalInput !== modalInput2) {
        setNotice({ title: 'Mismatch', message: 'Passwords do not match.' });
        return;
      }
      setNotice({
        title: 'Password Changed',
        message: 'Your password has been successfully updated.',
      });
    } else if (modalType === 'report') {
      if (!modalInput.trim()) {
        setNotice({
          title: 'Empty Report',
          message: 'Please describe the problem you encountered.',
        });
        return;
      }
      setNotice({
        title: 'Report Received',
        message: 'Thank you for your feedback! Our engineering team will review it.',
      });
    }
    closeModal();
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader title="Settings" subtitle="Preferences & App Configuration" />

      <main className="flex-1 px-5 pt-4 pb-10">
        <div className="max-w-[720px] w-full mx-auto flex flex-col gap-4">
          {/* Account & Security */}
          <div
            className="rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div
              className="text-[14px] font-bold px-[18px] pt-4 pb-2 uppercase tracking-[0.6px]"
              style={{ color: colors.text }}
            >
              Account &amp; Security
            </div>

            <button
              type="button"
              onClick={() => navigate('/inside/profile')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <UserCircle size={22} color={colors.primary} className="mr-3 shrink-0" />
                Edit Profile Details
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>

            <button
              type="button"
              onClick={() => openModal('email')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Mail size={22} color={colors.primary} className="mr-3 shrink-0" />
                Email Address
              </span>
              <span className="flex items-center gap-1.5 text-[13px]" style={{ color: colors.secondaryText }}>
                {email}
                <ChevronRight size={18} />
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('password')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Lock size={22} color={colors.primary} className="mr-3 shrink-0" />
                Change Password
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>
          </div>

          {/* Study Preferences */}
          <div
            className="rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div
              className="text-[14px] font-bold px-[18px] pt-4 pb-2 uppercase tracking-[0.6px]"
              style={{ color: colors.text }}
            >
              Study Preferences
            </div>

            <div
              className="flex items-center justify-between px-[18px] py-3.5"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Bell size={22} color={colors.primary} className="mr-3 shrink-0" />
                Study Reminders
              </span>
              <SwitchControl
                checked={notificationsEnabled}
                onChange={(val) => {
                  setNotificationsEnabled(val);
                  StorageService.saveSettings({ notificationsEnabled: val });
                }}
              />
            </div>

            <div
              className="flex items-center justify-between px-[18px] py-3.5"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Volume2 size={22} color={colors.primary} className="mr-3 shrink-0" />
                Timer Chimes &amp; Sound
              </span>
              <SwitchControl
                checked={soundEnabled}
                onChange={(val) => {
                  setSoundEnabled(val);
                  StorageService.saveSettings({ soundEnabled: val });
                }}
              />
            </div>

            <div
              className="flex items-center justify-between px-[18px] py-3.5"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <CloudOff size={22} color={colors.primary} className="mr-3 shrink-0" />
                Offline Sync Mode
              </span>
              <SwitchControl
                checked={offlineSync}
                onChange={(val) => {
                  setOfflineSync(val);
                  StorageService.saveSettings({ offlineSync: val });
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => openModal('language')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Languages size={22} color={colors.primary} className="mr-3 shrink-0" />
                App Language
              </span>
              <span className="flex items-center gap-1.5 text-[13px]" style={{ color: colors.secondaryText }}>
                {selectedLanguage}
                <ChevronRight size={18} />
              </span>
            </button>
          </div>

          {/* Help & Support */}
          <div
            className="rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div
              className="text-[14px] font-bold px-[18px] pt-4 pb-2 uppercase tracking-[0.6px]"
              style={{ color: colors.text }}
            >
              Help &amp; Support
            </div>

            <button
              type="button"
              onClick={() => openModal('help')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <HelpCircle size={22} color={colors.primary} className="mr-3 shrink-0" />
                Help Center &amp; FAQ
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>

            <button
              type="button"
              onClick={() => openModal('report')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <AlertCircle size={22} color={colors.primary} className="mr-3 shrink-0" />
                Report a Problem
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>

            <button
              type="button"
              onClick={() => openModal('about')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Info size={22} color={colors.primary} className="mr-3 shrink-0" />
                About StudyMate
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>
          </div>

          {/* Legal */}
          <div
            className="rounded-[20px] border overflow-hidden"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div
              className="text-[14px] font-bold px-[18px] pt-4 pb-2 uppercase tracking-[0.6px]"
              style={{ color: colors.text }}
            >
              Legal
            </div>

            <button
              type="button"
              onClick={() => openModal('terms')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <FileText size={22} color={colors.primary} className="mr-3 shrink-0" />
                Terms of Service
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>

            <button
              type="button"
              onClick={() => openModal('privacy')}
              className="w-full flex items-center justify-between px-[18px] py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <span className="flex items-center flex-1 text-[15px] font-medium" style={{ color: colors.text }}>
                <Shield size={22} color={colors.primary} className="mr-3 shrink-0" />
                Privacy Policy
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>
          </div>

          <p className="text-center text-[12px] mt-2 mb-5" style={{ color: colors.secondaryText }}>
            StudyMate AI v1.0.0 • Production Build 2026
          </p>
        </div>
      </main>

      {/* Dynamic Modals */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: colors.overlay }}
        >
          <div
            className="max-w-[440px] w-full rounded-[20px] border p-6"
            style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
          >
            {modalType === 'email' && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-1" style={{ color: colors.text }}>
                  Update Email Address
                </h3>
                <p className="text-[13px] m-0 mb-4" style={{ color: colors.secondaryText }}>
                  Enter the new email address for notifications and account recovery.
                </p>
                <input
                  type="email"
                  placeholder="newemail@example.com"
                  value={modalInput}
                  onChange={(e) => setModalInput(e.target.value)}
                  className="w-full h-12 rounded-[10px] border px-3.5 text-[14px] mb-3 outline-none"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                />
                <div className="flex justify-end gap-2.5 mt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-[10px] border text-[14px] font-semibold bg-transparent cursor-pointer"
                    style={{ borderColor: colors.border, color: colors.text }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleModalSubmit}
                    className="px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Save Email
                  </button>
                </div>
              </>
            )}

            {modalType === 'password' && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-1" style={{ color: colors.text }}>
                  Change Password
                </h3>
                <p className="text-[13px] m-0 mb-4" style={{ color: colors.secondaryText }}>
                  Choose a new strong password (at least 6 characters).
                </p>
                <input
                  type="password"
                  placeholder="New password"
                  value={modalInput}
                  onChange={(e) => setModalInput(e.target.value)}
                  className="w-full h-12 rounded-[10px] border px-3.5 text-[14px] mb-3 outline-none"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={modalInput2}
                  onChange={(e) => setModalInput2(e.target.value)}
                  className="w-full h-12 rounded-[10px] border px-3.5 text-[14px] mb-3 outline-none"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                />
                <div className="flex justify-end gap-2.5 mt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-[10px] border text-[14px] font-semibold bg-transparent cursor-pointer"
                    style={{ borderColor: colors.border, color: colors.text }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleModalSubmit}
                    className="px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Update Password
                  </button>
                </div>
              </>
            )}

            {modalType === 'language' && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-1" style={{ color: colors.text }}>
                  Select Language
                </h3>
                <div className="flex flex-col gap-2 my-3.5">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(lang);
                        StorageService.saveSettings({ language: lang });
                        closeModal();
                      }}
                      className="flex justify-between items-center p-3.5 rounded-[12px] border text-[14px] font-semibold cursor-pointer"
                      style={{
                        backgroundColor: selectedLanguage === lang ? colors.primaryLight : colors.surface,
                        borderColor: selectedLanguage === lang ? colors.primary : colors.border,
                        color: selectedLanguage === lang ? colors.primary : colors.text,
                      }}
                    >
                      {lang}
                      {selectedLanguage === lang && <Check size={18} color={colors.primary} />}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full px-4 py-2.5 rounded-[10px] border text-[14px] font-semibold bg-transparent cursor-pointer"
                  style={{ borderColor: colors.border, color: colors.text }}
                >
                  Close
                </button>
              </>
            )}

            {modalType === 'help' && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-3" style={{ color: colors.text }}>
                  Help Center &amp; FAQ
                </h3>
                <div className="max-h-[280px] overflow-y-auto mb-4 text-[13px] leading-[18px]">
                  <div className="font-bold mb-0.5" style={{ color: colors.text }}>
                    How does StudyMate AI work?
                  </div>
                  <p className="m-0 mb-3" style={{ color: colors.secondaryText }}>
                    StudyMate combines smart Pomodoro timers, subject analytics, and AI tutoring
                    for STEM subjects.
                  </p>
                  <div className="font-bold mb-0.5" style={{ color: colors.text }}>
                    Does it work offline?
                  </div>
                  <p className="m-0" style={{ color: colors.secondaryText }}>
                    Yes! All quiz engines, progress metrics, and the built-in study tutor operate
                    without an external connection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: colors.primary }}
                >
                  Got It
                </button>
              </>
            )}

            {modalType === 'report' && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-1" style={{ color: colors.text }}>
                  Report an Issue
                </h3>
                <p className="text-[13px] m-0 mb-4" style={{ color: colors.secondaryText }}>
                  Describe the error, bug, or feature request.
                </p>
                <textarea
                  rows={4}
                  placeholder="Describe what happened..."
                  value={modalInput}
                  onChange={(e) => setModalInput(e.target.value)}
                  className="w-full min-h-[90px] rounded-[10px] border p-3 text-[14px] mb-4 outline-none resize-y"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
                />
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-[10px] border text-[14px] font-semibold bg-transparent cursor-pointer"
                    style={{ borderColor: colors.border, color: colors.text }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleModalSubmit}
                    className="px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Submit Report
                  </button>
                </div>
              </>
            )}

            {modalType === 'about' && (
              <>
                <div className="flex flex-col items-center mb-4">
                  <GraduationCap size={48} color={colors.primary} />
                  <h3 className="text-[18px] font-bold mt-2 m-0" style={{ color: colors.text }}>
                    StudyMate AI
                  </h3>
                  <p className="text-[13px] text-center m-0 mt-1" style={{ color: colors.secondaryText }}>
                    Your Personal AI-Powered Learning Companion
                  </p>
                </div>
                <p className="text-[14px] leading-[22px] text-center m-0 mb-4" style={{ color: colors.secondaryText }}>
                  StudyMate is an intelligent learning ecosystem designed to streamline STEM
                  coursework through interactive assessments, focus tracking, and generative
                  tutoring.
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: colors.primary }}
                >
                  Close
                </button>
              </>
            )}

            {(modalType === 'terms' || modalType === 'privacy') && (
              <>
                <h3 className="text-[18px] font-bold m-0 mb-3" style={{ color: colors.text }}>
                  {modalType === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
                </h3>
                <p className="text-[13px] leading-5 m-0 mb-4" style={{ color: colors.secondaryText }}>
                  {modalType === 'terms'
                    ? 'By using StudyMate AI, you agree to utilize the platform for legitimate educational study purposes. All quizzes and content are curated for academic practice. User progress data is stored locally and securely.'
                    : 'StudyMate values your privacy. Your personal information, academic records, and study notes are kept confidential. We do not sell your personal data or share user study history with third-party advertisers.'}
                </p>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: colors.primary }}
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <NoticeModal
        open={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}
