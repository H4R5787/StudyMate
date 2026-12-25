import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MarkdownTextProps {
  content: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={keyIdx++} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={keyIdx++}
          className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[0.88em] text-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <div className="group relative my-2.5 w-full max-w-full min-w-0 overflow-hidden rounded-lg border border-line bg-elevated">
      <div className="flex items-center justify-end border-b border-line px-3 py-1.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-ink transition-colors"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="w-full max-w-full overflow-x-auto p-3 font-mono text-[12.5px] sm:text-[13px] leading-relaxed text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MarkdownText: React.FC<MarkdownTextProps> = ({ content, className = '' }) => {
  const blocks: React.ReactNode[] = [];
  const parts = content.split(/(```[\s\S]*?```)/g);

  parts.forEach((part, partIdx) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '').trim();
      blocks.push(<CodeBlock key={`code-${partIdx}`} code={inner} />);
      return;
    }

    const lines = part.split('\n');
    let listItems: { ordered: boolean; items: string[] } | null = null;

    const flushList = (key: string) => {
      if (!listItems) return;
      if (listItems.ordered) {
        blocks.push(
          <ol key={key} className="my-2 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed">
            {listItems.items.map((item, i) => (
              <li key={i}>{renderInline(item)}</li>
            ))}
          </ol>
        );
      } else {
        blocks.push(
          <ul key={key} className="my-2 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed">
            {listItems.items.map((item, i) => (
              <li key={i}>{renderInline(item)}</li>
            ))}
          </ul>
        );
      }
      listItems = null;
    };

    lines.forEach((rawLine, lineIdx) => {
      const line = rawLine.trim();
      const key = `${partIdx}-${lineIdx}`;

      if (!line) {
        flushList(`list-${key}`);
        return;
      }

      if (line === '---' || line === '***') {
        flushList(`list-${key}`);
        blocks.push(<hr key={key} className="my-3 border-line" />);
        return;
      }

      if (line.startsWith('### ')) {
        flushList(`list-${key}`);
        blocks.push(
          <h4 key={key} className="mt-3 mb-1.5 font-display text-[17px] font-semibold text-ink">
            {renderInline(line.slice(4))}
          </h4>
        );
        return;
      }

      if (line.startsWith('## ')) {
        flushList(`list-${key}`);
        blocks.push(
          <h3 key={key} className="mt-3 mb-1.5 font-display text-[19px] font-semibold text-ink">
            {renderInline(line.slice(3))}
          </h3>
        );
        return;
      }

      const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
      if (orderedMatch) {
        if (!listItems || !listItems.ordered) {
          flushList(`list-${key}`);
          listItems = { ordered: true, items: [] };
        }
        listItems.items.push(orderedMatch[1]);
        return;
      }

      if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
        if (!listItems || listItems.ordered) {
          flushList(`list-${key}`);
          listItems = { ordered: false, items: [] };
        }
        listItems.items.push(line.slice(2));
        return;
      }

      flushList(`list-${key}`);
      blocks.push(
        <p key={key} className="my-1.5 text-[14.5px] leading-relaxed">
          {renderInline(line)}
        </p>
      );
    });

    flushList(`list-end-${partIdx}`);
  });

  return <div className={`space-y-0.5 text-ink ${className}`}>{blocks}</div>;
};
