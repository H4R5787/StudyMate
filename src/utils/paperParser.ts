export interface ExtractedPaperQuestion {
  number: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  answerText: string;
  explanation: string;
  topic: string;
}

export interface ParsedPaperResult {
  title: string;
  subject: string;
  source: 'gemini' | 'parser';
  questions: ExtractedPaperQuestion[];
  note?: string;
}

const QUESTION_SPLIT_RE = /(?:^|\n)\s*(?:Q(?:uestion)?\.?\s*(\d+)[).:\-]?\s+|(\d+)[).]\s+)/i;

function extractInlineOptions(block: string): { stem: string; options: string[]; answerHint?: number } {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
  const stemLines: string[] = [];
  const options: string[] = [];
  let answerHint: number | undefined;

  for (const line of lines) {
    const ansMatch = line.match(/^(?:ans(?:wer)?|correct)\s*[:\-]\s*(?:([A-D])\b|(.+))/i);
    if (ansMatch) {
      if (ansMatch[1]) {
        answerHint = ansMatch[1].toUpperCase().charCodeAt(0) - 65;
      }
      continue;
    }

    const optMatch = line.match(/^(?:\(?([A-Da-d])[\).:\]]\s+)(.+)$/);
    if (optMatch) {
      options.push(optMatch[2].trim());
      continue;
    }

    if (options.length === 0) {
      stemLines.push(line);
    } else {
      // append wrapped continuation to previous option
      options[options.length - 1] = `${options[options.length - 1]} ${line}`;
    }
  }

  return {
    stem: stemLines.join(' ').trim(),
    options,
    answerHint:
      answerHint !== undefined && answerHint >= 0 && answerHint < options.length
        ? answerHint
        : undefined,
  };
}

export function parseQuestionSheetText(rawText: string, fallbackTitle = 'Uploaded Question Sheet'): ParsedPaperResult {
  const text = (rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) {
    return {
      title: fallbackTitle,
      subject: 'General',
      source: 'parser',
      questions: [],
      note: 'No readable question text was found.',
    };
  }

  const lines = text.split('\n');
  const blocks: string[] = [];
  let current: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const isNewQuestion = /^(?:Q(?:uestion)?\.?\s*\d+[).:\-]?|\d+[).])\s+/i.test(line);
    if (isNewQuestion && current.length > 0) {
      blocks.push(current.join('\n'));
      current = [line.replace(/^(?:Q(?:uestion)?\.?\s*\d+[).:\-]?|\d+[).])\s+/i, '')];
    } else if (isNewQuestion) {
      current = [line.replace(/^(?:Q(?:uestion)?\.?\s*\d+[).:\-]?|\d+[).])\s+/i, '')];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) {
    blocks.push(current.join('\n'));
  }

  const questions: ExtractedPaperQuestion[] = [];
  blocks.forEach((blk) => {
    const { stem, options, answerHint } = extractInlineOptions(blk);
    if (!stem || stem.length < 4) return;
    const safeIdx = answerHint !== undefined ? answerHint : 0;
    const answerText =
      options.length > 0
        ? options[safeIdx]
        : 'Connect your Gemini API key in Settings > Secrets for automatic full step-by-step answers to open-ended sheets.';

    questions.push({
      number: questions.length + 1,
      question: stem,
      options,
      correctAnswerIndex: options.length > 0 ? safeIdx : -1,
      answerText,
      explanation:
        answerHint !== undefined && options.length > 0
          ? `Detected answer key option **${String.fromCharCode(65 + safeIdx)}) ${options[safeIdx]}** directly from your sheet.`
          : 'This question was extracted cleanly from your uploaded sheet. Tap **Ask AI Tutor** below for a worked answer anytime.',
      topic: 'Question Sheet',
    });
  });

  // Fallback if user pasted lines separated by '?'
  if (questions.length === 0 && QUESTION_SPLIT_RE.test(text) === false) {
    const sentences = text
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 6);
    sentences.slice(0, 20).forEach((s, i) => {
      questions.push({
        number: i + 1,
        question: s,
        options: [],
        correctAnswerIndex: -1,
        answerText:
          'Tap Ask AI Tutor for a full step-by-step solution, or connect GEMINI_API_KEY in Settings > Secrets for automatic solving.',
        explanation: 'Extracted from your uploaded text sheet.',
        topic: 'Question Sheet',
      });
    });
  }

  return {
    title: fallbackTitle,
    subject: 'General',
    source: 'parser',
    questions: questions.slice(0, 30),
    note:
      questions.length > 0
        ? 'Parsed offline from your text. Add GEMINI_API_KEY in Settings > Secrets to automatically scan PDFs/photos and write full worked answers.'
        : 'Could not detect clear questions. Try numbering them (1., 2., 3.) or uploading a clearer photo/PDF with live AI enabled.',
  };
}
