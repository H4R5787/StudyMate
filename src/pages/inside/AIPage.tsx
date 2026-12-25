import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Zap, ArrowUp, Loader2 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/AppHeader';
import { BottomNav } from '../../components/BottomNav';
import { getOfflineTutorResponse } from '../../services/tutor';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  "Explain Newton's 2nd Law in simple terms",
  'How to balance a chemical equation?',
  'Difference between mitosis and meiosis',
  'How to find the derivative of x² · sin(x)?',
  'Give me 3 tips for studying physics formulas',
];

function renderFormattedText(content: string): React.ReactNode {
  const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded text-[13px] font-mono"
          style={{ backgroundColor: 'rgba(99, 102, 241, 0.12)' }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function AIPage() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [aiConnected, setAiConnected] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'ai',
      content:
        "Hello! I'm your StudyMate AI Tutor. Ask me any homework question, request formula explanations, or get study tips for Mathematics, Physics, Chemistry, and Biology.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/tutor/status')
      .then((res) => res.json())
      .then((data) => setAiConnected(Boolean(data?.connected)))
      .catch(() => setAiConnected(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText ?? query).trim();
    if (!textToSend || loading) return;

    const userMessage: ChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: String(Date.now() + 1),
              role: 'ai',
              content: data.reply,
              timestamp: new Date().toISOString(),
            },
          ]);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Tutor request failed, falling back to offline tutor:', err);
    }

    const offlineReply = getOfflineTutorResponse(textToSend);
    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now() + 1),
        role: 'ai',
        content: offlineReply,
        timestamp: new Date().toISOString(),
      },
    ]);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title="AI Study Assistant"
        subtitle={aiConnected ? 'Connected to StudyMate AI' : 'Built-in Study Tutor Mode'}
      />

      <div className="flex-1 flex flex-col min-h-0 pb-[72px] max-w-[820px] w-full mx-auto">
        {/* Quick Prompts Bar */}
        <div className="py-2.5 shrink-0">
          <div className="flex gap-2 overflow-x-auto px-4 scrollbar-hide">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(prompt)}
                className="flex items-center gap-1.5 px-3 py-[7px] rounded-[20px] border text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                }}
              >
                <Zap size={13} color={colors.primary} />
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3.5">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center mb-1 shrink-0"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Sparkles size={14} color="#ffffff" />
                  </div>
                )}

                <div
                  className="max-w-[82%] rounded-[18px] p-3.5"
                  style={
                    isUser
                      ? {
                          backgroundColor: colors.primary,
                          color: '#ffffff',
                          borderBottomRightRadius: '4px',
                        }
                      : {
                          backgroundColor: colors.cardBackground,
                          border: `1px solid ${colors.border}`,
                          color: colors.text,
                          borderBottomLeftRadius: '4px',
                        }
                  }
                >
                  <div className="text-[14px] leading-[22px] whitespace-pre-wrap break-words">
                    {renderFormattedText(msg.content)}
                  </div>
                  <div
                    className="text-[10px] mt-1 text-right"
                    style={{
                      color: isUser ? 'rgba(255,255,255,0.7)' : colors.secondaryText,
                    }}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div
              className="flex items-center gap-2.5 p-3 rounded-[14px] border self-start ml-9"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
              }}
            >
              <Loader2 size={16} color={colors.primary} className="animate-spin" />
              <span className="text-[13px]" style={{ color: colors.secondaryText }}>
                StudyMate is formulating an answer...
              </span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div
          className="flex items-end gap-2.5 px-4 py-2.5 border-t shrink-0"
          style={{
            backgroundColor: colors.cardBackground,
            borderTopColor: colors.border,
          }}
        >
          <textarea
            rows={1}
            placeholder="Ask a question or paste a problem..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={1000}
            className="flex-1 rounded-[20px] border px-4 py-2.5 text-[14px] leading-5 outline-none resize-none max-h-[120px]"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            }}
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !query.trim()}
            className="w-[42px] h-[42px] rounded-full flex items-center justify-center shrink-0 border-0 cursor-pointer transition-opacity disabled:opacity-50"
            style={{
              backgroundColor: query.trim() ? colors.primary : colors.surface,
              color: query.trim() ? '#ffffff' : colors.secondaryText,
            }}
            aria-label="Send message"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
