import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FileText, Play, Trash2, Upload, User, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { NoticeModal } from '@/components/NoticeModal';
import { SubjectIconBadge } from '@/components/StudyIcons';
import { useStudy } from '@/context/StudyContext';
import { getIsoDayOffset } from '@/services/storage';
import { SUBJECT_LIST, SubjectKey } from '@/services/studyData';
import { formatDuration } from '@/utils/validation';

export const CreateSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const { sessions, addSession, updateSession, launchSessionInTimer } = useStudy();
  const existing = editId ? sessions.find((s) => s.id === editId) : undefined;

  const [name, setName] = useState('');
  const [subject, setSubject] = useState<SubjectKey>('Mathematics');
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [mode, setMode] = useState<'individual' | 'group'>('individual');
  const [scheduledDate, setScheduledDate] = useState(getIsoDayOffset(0));
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      if (SUBJECT_LIST.some((s) => s.key === existing.subject)) {
        setSubject(existing.subject as SubjectKey);
      }
      setDurationHours(existing.durationHours);
      setDurationMinutes(existing.durationMinutes);
      setMode(existing.mode);
      setScheduledDate(existing.scheduledDate || getIsoDayOffset(0));
      setNotes(existing.notes || '');
      setAttachments(existing.attachments || []);
    }
  }, [existing]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setAttachments((prev) => Array.from(new Set([...prev, ...files.map((f) => f.name)])));
    e.target.value = '';
  };

  const buildPayload = () => {
    if (!name.trim()) {
      setNotice({ title: 'Add a name', message: 'Please write what you plan to study.' });
      return null;
    }
    if (durationHours === 0 && durationMinutes === 0) {
      setNotice({ title: 'Set a time', message: 'Choose at least 5 minutes for this study session.' });
      return null;
    }
    return {
      name: name.trim(),
      subject,
      durationHours,
      durationMinutes,
      mode,
      scheduledDate,
      notes: notes.trim(),
      attachments,
    };
  };

  const handleSave = (andStart: boolean) => {
    const payload = buildPayload();
    if (!payload) return;

    if (existing) {
      updateSession(existing.id, payload);
      if (andStart) launchSessionInTimer({ ...existing, ...payload });
    } else {
      const created = addSession(payload);
      if (andStart) launchSessionInTimer(created);
    }
    navigate('/inside/Home');
  };

  return (
    <AppShell
      title={existing ? 'Edit Study Plan' : 'Add Study Plan'}
      subtitle="Choose a subject, time, and notes for your next study session"
      backTo="/inside/Home"
    >
      <div className="grid gap-6 lg:grid-cols-12 fade-in min-w-0">
        <div className="min-w-0 lg:col-span-8 space-y-5 rounded-2xl border border-line bg-surface p-4 sm:p-7">
          <div className="space-y-1.5">
            <label htmlFor="session-name" className="text-[13px] font-semibold text-ink">
              What will you study?
            </label>
            <input
              id="session-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chapter 3 math practice problems"
              className="w-full min-w-0 rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-ink block">Pick a subject</span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SUBJECT_LIST.map((subj) => {
                const active = subject === subj.key;
                return (
                  <button
                    key={subj.key}
                    type="button"
                    onClick={() => setSubject(subj.key)}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-2.5 py-2.5 text-[13px] font-medium transition-colors min-w-0 ${
                      active
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-elevated text-muted hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    <SubjectIconBadge subject={subj.key} size="sm" />
                    <span className="truncate">{subj.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 min-w-0">
              <span className="text-[13px] font-semibold text-ink block">How long?</span>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  aria-label="Hours"
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full min-w-0 rounded-lg border border-line bg-elevated px-3 py-2.5 font-mono text-[14px] text-ink focus:border-accent focus:outline-none"
                >
                  {[0, 1, 2, 3, 4].map((h) => (
                    <option key={h} value={h}>
                      {h} hr
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Minutes"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full min-w-0 rounded-lg border border-line bg-elevated px-3 py-2.5 font-mono text-[14px] text-ink focus:border-accent focus:outline-none"
                >
                  {[0, 5, 10, 15, 20, 25, 30, 40, 45, 50].map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label htmlFor="session-date" className="text-[13px] font-semibold text-ink block">
                Study date
              </label>
              <input
                id="session-date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-line bg-elevated px-3 py-2.5 text-[14px] text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-ink block">How are you studying?</span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('individual')}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-[13.5px] font-medium transition-colors ${
                  mode === 'individual'
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-elevated text-muted hover:text-ink'
                }`}
              >
                <User className="h-4 w-4 shrink-0" />
                <span>Alone</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('group')}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 text-[13.5px] font-medium transition-colors ${
                  mode === 'group'
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-elevated text-muted hover:text-ink'
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                <span>With friends</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="session-notes" className="text-[13px] font-semibold text-ink">
              Notes (optional)
            </label>
            <textarea
              id="session-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write page numbers, homework questions, or reminders..."
              className="w-full min-w-0 rounded-lg border border-line bg-elevated px-3.5 py-2.5 text-[14px] text-ink placeholder:text-faint focus:border-accent focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-ink block">Attach files (optional)</span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-elevated px-4 py-3.5 text-[13.5px] font-medium text-muted hover:border-accent hover:text-ink transition-colors">
              <Upload className="h-4 w-4 shrink-0" />
              <span>Add notes or worksheet</span>
              <input type="file" multiple className="hidden" onChange={handleFilePick} />
            </label>
            {attachments.length > 0 && (
              <div className="divide-y divide-line rounded-lg border border-line bg-elevated">
                {attachments.map((file) => (
                  <div key={file} className="flex items-center justify-between gap-2 px-3 py-2 text-[13px]">
                    <span className="flex min-w-0 items-center gap-2 text-ink">
                      <FileText className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span className="truncate">{file}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((f) => f !== file))}
                      aria-label={`Remove ${file}`}
                      className="text-faint hover:text-rose-600 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary Card */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-faint">
              Session Summary
            </p>
            <div className="flex items-start gap-3">
              <SubjectIconBadge subject={subject} />
              <div className="min-w-0">
                <h2 className="break-words font-display text-[20px] font-semibold text-ink">
                  {name.trim() || 'New study session'}
                </h2>
                <p className="mt-0.5 text-[13px] text-muted">
                  {subject} · {mode === 'group' ? 'Group study' : 'Solo study'}
                </p>
              </div>
            </div>
            <div className="border-t border-line pt-4 space-y-2.5 text-[13.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Time</span>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {formatDuration(durationHours, durationMinutes)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Date</span>
                <span className="font-medium text-ink">{scheduledDate}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Files</span>
                <span className="font-medium text-ink">{attachments.length}</span>
              </div>
            </div>
            <div className="pt-1 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[14px] font-medium text-accent-ink hover:bg-accent-hover transition-colors"
              >
                <Play className="h-4 w-4" />
                {existing ? 'Save & Start Now' : 'Save & Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="w-full rounded-lg border border-line bg-elevated px-4 py-2.5 text-[14px] font-medium text-ink hover:bg-subtle transition-colors"
              >
                {existing ? 'Save Changes' : 'Save to My Plan'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      <NoticeModal
        visible={Boolean(notice)}
        title={notice?.title || ''}
        message={notice?.message || ''}
        onClose={() => setNotice(null)}
      />
    </AppShell>
  );
};
