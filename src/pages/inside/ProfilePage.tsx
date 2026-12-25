import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Pencil,
  X,
  Lock,
  Bell,
  Settings,
  LogOut,
  Trash2,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/AppHeader';
import { BottomNav } from '../../components/BottomNav';
import { NoticeModal } from '../../components/NoticeModal';
import { StorageService } from '../../services/storage';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const [profileData, setProfileData] = useState({
    name: 'Alex Johnson',
    email: 'alex@studymate.ai',
    bio: 'Computer Science & Physics student passionate about AI-driven learning.',
    university: 'Stanford University',
    major: 'Computer Science',
    graduationYear: '2026',
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [notice, setNotice] = useState<{
    title: string;
    message: string;
    actions?: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' | 'danger' }[];
  } | null>(null);

  useEffect(() => {
    StorageService.getProfile().then((prof) => {
      setProfileData({
        name: prof.name,
        email: prof.email,
        bio: prof.bio,
        university: prof.university,
        major: prof.major,
        graduationYear: prof.graduationYear,
      });
      if (prof.avatarUri) {
        setImage(prof.avatarUri);
      }
    });
    StorageService.getSettings().then((s) => {
      setNotificationsEnabled(s.notificationsEnabled);
    });
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (dataUrl) {
        setImage(dataUrl);
        await StorageService.saveProfile({ avatarUri: dataUrl });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await StorageService.saveProfile({
        ...profileData,
        avatarUri: image,
      });
      setEditMode(false);
      setNotice({
        title: 'Profile Updated',
        message: 'Your profile information has been saved successfully.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = () => {
    if (!newPassword || newPassword.length < 6) {
      setNotice({
        title: 'Invalid Password',
        message: 'Password must be at least 6 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ title: 'Mismatch', message: 'Passwords do not match.' });
      return;
    }
    setShowPasswordModal(false);
    setNewPassword('');
    setConfirmPassword('');
    setNotice({
      title: 'Password Updated',
      message: 'Your security credentials have been updated.',
    });
  };

  const confirmLogout = () => {
    setNotice({
      title: 'Log Out',
      message: 'Are you sure you want to end your session?',
      actions: [
        { label: 'Cancel', onClick: () => setNotice(null), variant: 'secondary' },
        {
          label: 'Log Out',
          onClick: () => {
            setNotice(null);
            navigate('/Auth/login', { replace: true });
          },
          variant: 'danger',
        },
      ],
    });
  };

  const confirmDelete = () => {
    setNotice({
      title: 'Delete Account',
      message:
        'Are you sure? All study history, quiz scores, and saved sessions will be permanently erased.',
      actions: [
        { label: 'Cancel', onClick: () => setNotice(null), variant: 'secondary' },
        {
          label: 'Permanently Delete',
          onClick: async () => {
            await StorageService.clearAll();
            setNotice(null);
            navigate('/', { replace: true });
          },
          variant: 'danger',
        },
      ],
    });
  };

  const toggleNotifications = () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    StorageService.saveSettings({ notificationsEnabled: next });
    setNotice({
      title: 'Notifications',
      message: `Study reminders are now ${next ? 'enabled' : 'disabled'}.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title="Student Profile"
        subtitle="Manage personal & academic records"
        rightAction={{
          icon: editMode ? <X size={20} /> : <Pencil size={18} />,
          onPress: () => setEditMode(!editMode),
          label: editMode ? 'Cancel Edit' : 'Edit Profile',
        }}
      />

      <main className="flex-1 px-5 pt-4 pb-[110px]">
        <div className="max-w-[720px] w-full mx-auto flex flex-col gap-4">
          {/* Avatar & Personal Info */}
          <div
            className="rounded-[20px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div className="flex flex-col items-center mb-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => editMode && fileInputRef.current?.click()}
                className={`relative mb-3 bg-transparent border-0 p-0 ${editMode ? 'cursor-pointer' : 'cursor-default'}`}
                aria-label={editMode ? 'Upload avatar photo' : 'Profile avatar'}
              >
                <img
                  src={image || '/images/icon.png'}
                  alt={profileData.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
                {editMode && (
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center absolute bottom-0 right-0 border-2 border-white"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Camera size={15} color="#ffffff" />
                  </div>
                )}
              </button>
              <div className="text-[20px] font-bold" style={{ color: colors.text }}>
                {profileData.name}
              </div>
              <div className="text-[13px] mt-0.5" style={{ color: colors.secondaryText }}>
                {profileData.email}
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  Full Name
                </div>
                {editMode ? (
                  <input
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full h-[46px] rounded-[10px] border px-3 text-[14px] outline-none"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.name}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  Email Address
                </div>
                {editMode ? (
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    className="w-full h-[46px] rounded-[10px] border px-3 text-[14px] outline-none"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.email}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  Bio
                </div>
                {editMode ? (
                  <textarea
                    rows={3}
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    className="w-full rounded-[10px] border p-3 text-[14px] outline-none resize-y min-h-[70px]"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.bio}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div
            className="rounded-[20px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[16px] font-bold m-0 mb-4" style={{ color: colors.text }}>
              Academic Information
            </h2>

            <div className="flex flex-col gap-3.5">
              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  University / Institution
                </div>
                {editMode ? (
                  <input
                    value={profileData.university}
                    onChange={(e) => setProfileData({ ...profileData, university: e.target.value })}
                    className="w-full h-[46px] rounded-[10px] border px-3 text-[14px] outline-none"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.university}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  Major / Field of Study
                </div>
                {editMode ? (
                  <input
                    value={profileData.major}
                    onChange={(e) => setProfileData({ ...profileData, major: e.target.value })}
                    className="w-full h-[46px] rounded-[10px] border px-3 text-[14px] outline-none"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.major}
                  </div>
                )}
              </div>

              <div>
                <div className="text-[12px] font-semibold mb-1" style={{ color: colors.secondaryText }}>
                  Graduation Year
                </div>
                {editMode ? (
                  <input
                    value={profileData.graduationYear}
                    onChange={(e) => setProfileData({ ...profileData, graduationYear: e.target.value })}
                    className="w-full h-[46px] rounded-[10px] border px-3 text-[14px] outline-none"
                    style={{ color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }}
                  />
                ) : (
                  <div className="text-[15px] font-medium" style={{ color: colors.text }}>
                    {profileData.graduationYear}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Security & Preferences */}
          <div
            className="rounded-[20px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[16px] font-bold m-0 mb-2" style={{ color: colors.text }}>
              Security &amp; Preferences
            </h2>

            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="w-full flex items-center py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <Lock size={20} color={colors.primary} className="mr-3 shrink-0" />
              <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.text }}>
                Change Password
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>

            <button
              type="button"
              onClick={toggleNotifications}
              className="w-full flex items-center py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <Bell size={20} color={colors.primary} className="mr-3 shrink-0" />
              <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.text }}>
                Study Reminder Notifications
              </span>
              {notificationsEnabled ? (
                <ToggleRight size={28} color={colors.primary} />
              ) : (
                <ToggleLeft size={28} color={colors.secondaryText} />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="w-full flex items-center py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <Settings size={20} color={colors.primary} className="mr-3 shrink-0" />
              <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.text }}>
                All App Settings
              </span>
              <ChevronRight size={18} color={colors.secondaryText} />
            </button>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="w-full h-[52px] rounded-[14px] text-white text-[16px] font-bold border-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: colors.primary }}
            >
              {loading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          )}

          {/* Danger Zone */}
          <div
            className="rounded-[20px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <button
              type="button"
              onClick={confirmLogout}
              className="w-full flex items-center py-3.5 bg-transparent border-0 cursor-pointer text-left"
              style={{ borderBottom: `1px solid ${colors.border}` }}
            >
              <LogOut size={20} color={colors.danger} className="mr-3 shrink-0" />
              <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.danger }}>
                Log Out
              </span>
            </button>

            <button
              type="button"
              onClick={confirmDelete}
              className="w-full flex items-center py-3.5 bg-transparent border-0 cursor-pointer text-left"
            >
              <Trash2 size={20} color={colors.danger} className="mr-3 shrink-0" />
              <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.danger }}>
                Delete Account &amp; Data
              </span>
            </button>
          </div>
        </div>
      </main>

      <BottomNav />

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: colors.overlay }}
        >
          <div
            className="max-w-[420px] w-full rounded-[20px] border p-6"
            style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
          >
            <h3 className="text-[18px] font-bold m-0 mb-1" style={{ color: colors.text }}>
              Change Password
            </h3>
            <p className="text-[13px] m-0 mb-4" style={{ color: colors.secondaryText }}>
              Enter a new password of at least 6 characters.
            </p>
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-12 rounded-[10px] border px-3.5 text-[14px] mb-3 outline-none"
              style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-12 rounded-[10px] border px-3.5 text-[14px] mb-3 outline-none"
              style={{ backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }}
            />
            <div className="flex justify-end gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2.5 rounded-[10px] border text-[14px] font-semibold bg-transparent cursor-pointer"
                style={{ borderColor: colors.border, color: colors.text }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdatePassword}
                className="px-5 py-2.5 rounded-[10px] border-0 text-[14px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: colors.primary }}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      <NoticeModal
        open={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        actions={notice?.actions}
        onClose={() => setNotice(null)}
      />
    </div>
  );
}
