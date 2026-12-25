import React, { useState, useRef } from 'react';
import {
  BookOpen,
  Clock,
  User,
  Users,
  Paperclip,
  UploadCloud,
  FileText,
  XCircle,
  Calendar,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/AppHeader';
import { BottomNav } from '../../components/BottomNav';
import { NoticeModal } from '../../components/NoticeModal';
import { StorageService } from '../../services/storage';

const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'General Study',
];

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sessionName, setSessionName] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');
  const [durationHours, setDurationHours] = useState(1);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [mode, setMode] = useState<'individual' | 'group'>('individual');
  const [files, setFiles] = useState<{ name: string; size: number }[]>([]);
  const [sessionNotes, setSessionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{
    title: string;
    message: string;
    onConfirm?: () => void;
    label?: string;
  } | null>(null);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionName.trim()) {
      setNotice({
        title: 'Required Field',
        message: 'Please enter a name or topic for your study session.',
      });
      return;
    }

    setLoading(true);
    try {
      await StorageService.addSession({
        name: sessionName.trim(),
        subject: selectedSubject,
        durationHours,
        durationMinutes,
        mode,
        notes: sessionNotes.trim(),
        attachments: files.map((f) => f.name),
      });
      setNotice({
        title: 'Session Scheduled!',
        message: `"${sessionName.trim()}" has been created for ${selectedSubject}. Duration: ${durationHours}h ${durationMinutes}m.`,
        label: 'Go to Dashboard',
        onConfirm: () => navigate('/inside/Home', { replace: true }),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).map((f) => ({
      name: f.name,
      size: f.size,
    }));
    if (selected.length > 0) {
      setFiles((prev) => [...prev, ...selected]);
    }
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader title="New Study Session" subtitle="Schedule and customize study goals" />

      <main className="flex-1 px-5 pt-4 pb-[110px]">
        <form onSubmit={handleCreateSession} className="max-w-[680px] w-full mx-auto flex flex-col gap-4">
          {/* Session Details */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0 mb-4" style={{ color: colors.text }}>
              Session Details
            </h2>

            <div className="mb-4">
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
                Session Name *
              </label>
              <div
                className="flex items-center rounded-[12px] border px-3.5 h-[50px]"
                style={{ backgroundColor: colors.surface, borderColor: colors.border }}
              >
                <BookOpen size={20} color={colors.primary} className="mr-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder="e.g. Calculus Midterm Prep"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="flex-1 text-[15px] bg-transparent border-0 outline-none"
                  style={{ color: colors.text }}
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full rounded-[12px] border px-3.5 h-[50px] text-[15px] outline-none"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                }}
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-semibold mb-1.5" style={{ color: colors.text }}>
                Duration
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="flex items-center rounded-[12px] border px-3.5 h-[50px]"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                >
                  <Clock size={18} color={colors.primary} className="mr-2 shrink-0" />
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={durationHours}
                    onChange={(e) => setDurationHours(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
                    className="w-full text-[15px] bg-transparent border-0 outline-none"
                    style={{ color: colors.text }}
                  />
                  <span className="text-[13px] ml-1" style={{ color: colors.secondaryText }}>
                    hr
                  </span>
                </div>

                <div
                  className="flex items-center rounded-[12px] border px-3.5 h-[50px]"
                  style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                >
                  <Clock size={18} color={colors.primary} className="mr-2 shrink-0" />
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                    className="w-full text-[15px] bg-transparent border-0 outline-none"
                    style={{ color: colors.text }}
                  />
                  <span className="text-[13px] ml-1" style={{ color: colors.secondaryText }}>
                    min
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Study Mode */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0 mb-4" style={{ color: colors.text }}>
              Study Mode
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('individual')}
                className="p-4 rounded-[14px] border-[1.5px] flex flex-col items-center gap-1 cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: mode === 'individual' ? colors.primary : colors.surface,
                  borderColor: mode === 'individual' ? colors.primary : colors.border,
                }}
              >
                <User size={22} color={mode === 'individual' ? '#ffffff' : colors.primary} />
                <span
                  className="text-[15px] font-bold mt-1"
                  style={{ color: mode === 'individual' ? '#ffffff' : colors.text }}
                >
                  Solo Focus
                </span>
                <span
                  className="text-[12px]"
                  style={{
                    color: mode === 'individual' ? 'rgba(255,255,255,0.8)' : colors.secondaryText,
                  }}
                >
                  Distraction-free timer
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('group')}
                className="p-4 rounded-[14px] border-[1.5px] flex flex-col items-center gap-1 cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: mode === 'group' ? colors.primary : colors.surface,
                  borderColor: mode === 'group' ? colors.primary : colors.border,
                }}
              >
                <Users size={22} color={mode === 'group' ? '#ffffff' : colors.primary} />
                <span
                  className="text-[15px] font-bold mt-1"
                  style={{ color: mode === 'group' ? '#ffffff' : colors.text }}
                >
                  Group Room
                </span>
                <span
                  className="text-[12px]"
                  style={{
                    color: mode === 'group' ? 'rgba(255,255,255,0.8)' : colors.secondaryText,
                  }}
                >
                  Peer study tracking
                </span>
              </button>
            </div>
          </div>

          {/* Study Materials */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-[17px] font-bold m-0" style={{ color: colors.text }}>
                Study Materials
              </h2>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-[13px] font-bold border-0 cursor-pointer"
                style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
              >
                <Paperclip size={16} />
                Attach
              </button>
            </div>

            {files.length === 0 ? (
              <div
                className="p-5 rounded-[12px] border border-dashed flex flex-col items-center justify-center gap-2"
                style={{ backgroundColor: colors.surface, borderColor: colors.border }}
              >
                <UploadCloud size={28} color={colors.secondaryText} />
                <span className="text-[13px] text-center" style={{ color: colors.secondaryText }}>
                  No documents attached yet (PDF, DOCX, images)
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center p-3 rounded-[10px] border gap-2.5"
                    style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                  >
                    <FileText size={18} color={colors.primary} className="shrink-0" />
                    <span className="flex-1 text-[14px] truncate" style={{ color: colors.text }}>
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="bg-transparent border-0 p-0 cursor-pointer"
                      style={{ color: colors.danger }}
                      aria-label={`Remove ${file.name}`}
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Session Notes */}
          <div
            className="rounded-[18px] p-5 border"
            style={{
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h2 className="text-[17px] font-bold m-0 mb-3" style={{ color: colors.text }}>
              Session Notes &amp; Goals
            </h2>
            <textarea
              placeholder="What specific topics or problems do you plan to conquer?"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              rows={4}
              className="w-full min-h-[100px] rounded-[12px] border p-3.5 text-[14px] leading-5 outline-none resize-y"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] rounded-[14px] flex items-center justify-center gap-2 text-white text-[16px] font-bold mt-1 cursor-pointer transition-opacity hover:opacity-90 border-0 disabled:opacity-60"
            style={{
              backgroundColor: colors.primary,
              boxShadow: '0 4px 10px rgba(67, 97, 238, 0.25)',
            }}
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>
                <Calendar size={20} />
                Start / Schedule Session
              </>
            )}
          </button>
        </form>
      </main>

      <BottomNav />

      <NoticeModal
        open={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        actions={
          notice?.onConfirm
            ? [
                {
                  label: notice.label || 'OK',
                  onClick: () => {
                    const cb = notice.onConfirm;
                    setNotice(null);
                    cb?.();
                  },
                  variant: 'primary',
                },
              ]
            : undefined
        }
        onClose={() => setNotice(null)}
      />
    </div>
  );
}
