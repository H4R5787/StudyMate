import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  History,
  MessageSquarePlus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MarkdownText } from '@/components/MarkdownText';
import { useStudy } from '@/context/StudyContext';
import { ChatMessage, ChatThread } from '@/services/storage';
import { SUBJECT_LIST } from '@/services/studyData';
import { TutorMode } from '@/services/tutor';

const TUTOR_MODES: Array<{ key: TutorMode; label: string; hint: string }> = [
  { key: 'explain', label: 'Explain', hint: 'Clear step-by-step answer' },
  { key: 'socratic', label: 'Give Hint', hint: 'Small clue to help you solve it' },
  { key: 'quiz', label: 'Quiz Me', hint: '2–3 quick practice questions' },
  { key: 'summary', label: 'Short Notes', hint: 'Key points for exam review' },
];

const QUICK_PROMPTS = [
  { subject: 'Physics', text: "Explain Newton's three laws simply" },
  { subject: 'Mathematics', text: 'How do I differentiate x² · sin(x)?' },
  { subject: 'Chemistry', text: 'How to balance chemical equations?' },
  { subject: 'Biology', text: 'Difference between mitosis and meiosis' },
];

export const AIPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { chatThreads, saveChatThreads } = useStudy();

  const [activeThreadId, setActiveThreadId] = useState<string>(chatThreads[0]?.id || 'thread_welcome');
  const [subject, setSubject] = useState<string>('General');
  const [mode, setMode] = useState<TutorMode>('explain');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tutorConnected, setTutorConnected] = useState<boolean | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showThreadsMobile, setShowThreadsMobile] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const handledDeepLinkRef = useRef<string | null>(null);

  const activeThread: ChatThread =
    chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];

  useEffect(() => {
    let cancelled = false;
    fetch('/api/tutor/status')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setTutorConnected(Boolean(data?.connected));
      })
      .catch(() => {
        if (!cancelled) setTutorConnected(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, isLoading]);

  const sendMessage = async (rawPrompt: string, overrideSubject?: string) => {
    const prompt = rawPrompt.trim();
    if (!prompt || isLoading) return;

    const chosenSubject = overrideSubject || subject;
    const targetThread = chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0];

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };

    const nextTitle =
      targetThread.messages.length <= 1 &&
      (targetThread.title === 'New chat' || targetThread.title === 'New conversation' || targetThread.title === 'Getting started with StudyMate')
        ? prompt.slice(0, 38) + (prompt.length > 38 ? '…' : '')
        : targetThread.title;

    const updatedWithUser: ChatThread = {
      ...targetThread,
      title: nextTitle,
      subject: chosenSubject,
      updatedAt: Date.now(),
      messages: [...targetThread.messages, userMsg],
    };

    saveChatThreads([
      updatedWithUser,
      ...chatThreads.filter((t) => t.id !== targetThread.id),
    ]);
    setActiveThreadId(updatedWithUser.id);
    setInput('');
    setIsLoading(true);

    try {
      const history = targetThread.messages
        .filter((m) => m.id !== 'msg_welcome_1')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, subject: chosenSubject, mode, history }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content:
          typeof data?.reply === 'string' && data.reply.trim()
            ? data.reply
            : 'Please try asking your question in a slightly different way.',
        timestamp: Date.now(),
        source: data?.mode === 'gemini' ? 'gemini' : 'guide',
        tutorStyle: mode,
      };

      saveChatThreads([
        {
          ...updatedWithUser,
          updatedAt: Date.now(),
          messages: [...updatedWithUser.messages, assistantMsg],
        },
        ...chatThreads.filter((t) => t.id !== targetThread.id),
      ]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `msg_e_${Date.now()}`,
        role: 'assistant',
        content: 'Could not connect right now. Please check your internet and try again.',
        timestamp: Date.now(),
        source: 'guide',
      };
      saveChatThreads([
        {
          ...updatedWithUser,
          updatedAt: Date.now(),
          messages: [...updatedWithUser.messages, errorMsg],
        },
        ...chatThreads.filter((t) => t.id !== targetThread.id),
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const qPrompt = searchParams.get('prompt');
    const qSubject = searchParams.get('subject');
    if (qPrompt && handledDeepLinkRef.current !== qPrompt) {
      handledDeepLinkRef.current = qPrompt;
      if (qSubject) setSubject(qSubject);
      void sendMessage(qPrompt, qSubject || undefined);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const handleNewThread = () => {
    const fresh: ChatThread = {
      id: `thread_${Date.now()}`,
      title: 'New chat',
      subject,
      updatedAt: Date.now(),
      messages: [
        {
          id: `msg_intro_${Date.now()}`,
          role: 'assistant',
          source: tutorConnected ? 'gemini' : 'guide',
          tutorStyle: mode,
          timestamp: Date.now(),
          content: `Ready to help with **${subject === 'General' ? 'any subject' : subject}**. Type your question below!`,
        },
      ],
    };
    saveChatThreads([fresh, ...chatThreads]);
    setActiveThreadId(fresh.id);
    setShowThreadsMobile(false);
  };

  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = chatThreads.filter((t) => t.id !== id);
    saveChatThreads(remaining);
    if (activeThreadId === id && remaining.length > 0) {
      setActiveThreadId(remaining[0].id);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {}
  };

  return (
    <AppShell
      title="AI Tutor"
      subtitle={
        tutorConnected === null
          ? 'Connecting…'
          : tutorConnected
          ? 'Live AI answers ready'
          : 'Study guide mode'
      }
      fullBleed
      action={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowThreadsMobile((v) => !v)}
            aria-label="Open saved chats"
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink"
          >
            <History className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNewThread}
            aria-label="New chat"
            className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg bg-accent px-2.5 sm:px-3.5 text-[13px] font-medium text-accent-ink hover:bg-accent-hover transition-colors whitespace-nowrap"
          >
            <MessageSquarePlus className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </div>
      }
    >
      <div className="relative flex h-[calc(100dvh-3.5rem-4rem)] sm:h-[calc(100dvh-4rem-4rem)] lg:h-[calc(100dvh-4rem)] w-full max-w-full overflow-hidden">
        {/* Mobile Backdrop */}
        {showThreadsMobile && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setShowThreadsMobile(false)}
          />
        )}

        {/* Saved Chats Rail */}
        <aside
          className={`${
            showThreadsMobile ? 'fixed inset-y-0 left-0 z-40 flex w-[270px] max-w-[85vw] shadow-xl' : 'hidden'
          } lg:static lg:flex lg:w-64 lg:shrink-0 lg:shadow-none flex-col border-r border-line bg-elevated`}
        >
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-line">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-faint">
              Saved Chats
            </span>
            <button
              type="button"
              onClick={() => setShowThreadsMobile(false)}
              className="lg:hidden rounded p-1 text-muted hover:text-ink"
              aria-label="Close saved chats"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {chatThreads.map((thread) => {
              const isActive = thread.id === activeThread?.id;
              return (
                <div
                  key={thread.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveThreadId(thread.id);
                    setShowThreadsMobile(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setActiveThreadId(thread.id);
                      setShowThreadsMobile(false);
                    }
                  }}
                  className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-surface border border-line text-ink'
                      : 'text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{thread.title}</p>
                    <p className="truncate text-[11.5px] text-faint">{thread.subject}</p>
                  </div>
                  {chatThreads.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteThread(thread.id, e)}
                      aria-label="Delete chat"
                      className="rounded p-1 text-faint hover:text-rose-600 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Area */}
        <section className="flex min-w-0 flex-1 flex-col bg-canvas">
          {/* Subject & Style Bar (mobile-safe wrap / scroll) */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-line bg-canvas px-3 py-2.5 sm:px-6">
            <select
              aria-label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full sm:w-auto rounded-lg border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink focus:border-accent focus:outline-none"
            >
              <option value="General">All Subjects</option>
              {SUBJECT_LIST.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.title}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide rounded-lg border border-line bg-elevated p-0.5">
              {TUTOR_MODES.map((m) => {
                const active = mode === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    title={m.hint}
                    onClick={() => setMode(m.key)}
                    className={`flex-1 sm:flex-none rounded-md px-2.5 py-1 text-[12px] sm:text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                      active ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6">
            <div className="mx-auto max-w-3xl space-y-4 sm:space-y-5">
              {activeThread?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex min-w-0 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[88%] sm:max-w-[80%] break-words rounded-2xl rounded-br-sm bg-accent px-4 py-2.5 text-[14px] sm:text-[14.5px] leading-relaxed text-accent-ink">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="min-w-0 max-w-full sm:max-w-[92%] break-words overflow-hidden rounded-2xl border border-line bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
                      <MarkdownText content={msg.content} />
                      <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between gap-3 text-[11.5px] text-faint">
                        <span className="truncate">
                          {msg.source === 'gemini' ? 'AI Tutor' : 'Study Guide'}
                          {msg.tutorStyle
                            ? ` · ${TUTOR_MODES.find((t) => t.key === msg.tutorStyle)?.label || msg.tutorStyle}`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex shrink-0 items-center gap-1 hover:text-ink transition-colors"
                        >
                          {copiedId === msg.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedId === msg.id ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-line bg-surface px-4 py-3 text-[14px] text-muted">
                    Writing answer…
                  </div>
                </div>
              )}

              {activeThread && activeThread.messages.length <= 1 && !isLoading && (
                <div className="pt-1">
                  <p className="mb-2 text-[12px] font-medium text-faint">Try asking:</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {QUICK_PROMPTS.map((qp) => (
                      <button
                        key={qp.text}
                        type="button"
                        onClick={() => {
                          setSubject(qp.subject);
                          void sendMessage(qp.text, qp.subject);
                        }}
                        className="min-w-0 rounded-xl border border-line bg-surface px-3.5 py-3 text-left transition-colors hover:border-accent"
                      >
                        <p className="text-[11.5px] font-medium text-accent">{qp.subject}</p>
                        <p className="mt-0.5 text-[13.5px] text-ink">{qp.text}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          </div>

          {/* Input Box */}
          <div className="border-t border-line bg-canvas px-3 py-2.5 sm:px-6 sm:py-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-xl border border-line-strong bg-surface p-1.5 sm:p-2 focus-within:border-accent transition-colors"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage(input);
                  }
                }}
                placeholder="Type your homework question…"
                className="max-h-32 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-[14.5px] text-ink placeholder:text-faint focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send question"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
};
