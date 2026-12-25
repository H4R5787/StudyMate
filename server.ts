import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getOfflineTutorResponse, TutorMode } from './src/services/tutor.ts';
import { parseQuestionSheetText, ExtractedPaperQuestion } from './src/utils/paperParser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

const VALID_MODES = new Set<TutorMode>(['explain', 'socratic', 'quiz', 'summary']);
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_DOC_MIMES = new Set(['application/pdf']);

function buildSystemInstruction(mode: TutorMode, subject?: string): string {
  const subjectClause =
    subject && subject !== 'General'
      ? `The student is currently focusing on ${subject}. Tailor examples, notation, and analogies to ${subject}.`
      : 'You specialize in Mathematics, Physics, Chemistry, Biology, Computer Science, History, English, Geography, and effective study methods.';

  const modeInstructions: Record<TutorMode, string> = {
    explain:
      'Give a simple, step-by-step explanation easy for any student to understand. Highlight key formulas in inline code or fenced blocks, and include one short worked example.',
    socratic:
      'Give a helpful small hint without spoiling the final answer right away. Break the first step down simply and ask 1–2 guiding questions.',
    quiz:
      'Write 2–3 short practice questions on the topic, followed by a "Solutions" section at the bottom so the student can try first.',
    summary:
      'Write short, clear exam revision notes with bullet points, key facts/formulas, and one common mistake to avoid.',
  };

  return [
    'You are StudyMate AI Tutor, a friendly, clear teacher helping students learn.',
    subjectClause,
    modeInstructions[mode],
    'Use clean Markdown formatting. Never output raw HTML. Keep answers easy to read on a phone screen.',
  ].join(' ');
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is HistoryTurn =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as HistoryTurn).role === 'user' || (item as HistoryTurn).role === 'assistant') &&
        typeof (item as HistoryTurn).content === 'string' &&
        (item as HistoryTurn).content.trim().length > 0
    )
    .slice(-12)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 2000),
    }));
}

function normalizeExtractedQuestions(raw: unknown): ExtractedPaperQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((q): q is Record<string, unknown> => Boolean(q) && typeof q === 'object')
    .map((q, idx) => {
      const options = Array.isArray(q.options)
        ? q.options.filter((o): o is string => typeof o === 'string' && o.trim().length > 0).slice(0, 6)
        : [];
      const rawIdx = typeof q.correctAnswerIndex === 'number' ? Math.round(q.correctAnswerIndex) : 0;
      const safeIdx = options.length > 0 ? Math.max(0, Math.min(options.length - 1, rawIdx)) : -1;
      const answerText =
        typeof q.answerText === 'string' && q.answerText.trim()
          ? q.answerText.trim()
          : safeIdx >= 0
          ? options[safeIdx]
          : 'See explanation below.';

      return {
        number: idx + 1,
        question: typeof q.question === 'string' ? q.question.trim() : `Question ${idx + 1}`,
        options,
        correctAnswerIndex: safeIdx,
        answerText,
        explanation:
          typeof q.explanation === 'string' && q.explanation.trim()
            ? q.explanation.trim()
            : 'Review the core rule for this topic.',
        topic: typeof q.topic === 'string' && q.topic.trim() ? q.topic.trim() : 'General',
      };
    })
    .filter((q) => q.question.length > 2)
    .slice(0, 30);
}

async function startServer() {
  const app = express();
  // Support uploading base64 images / PDF question papers up to ~12 MB
  app.use(express.json({ limit: '16mb' }));

  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  const ai = geminiApiKey
    ? new GoogleGenAI({
        apiKey: geminiApiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  app.post('/api/tutor', async (req: Request, res: Response) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 4000) : '';
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'explain';
    const mode: TutorMode = VALID_MODES.has(rawMode as TutorMode) ? (rawMode as TutorMode) : 'explain';
    const subject =
      typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 60) : 'General';
    const history = sanitizeHistory(req.body?.history);

    if (ai) {
      try {
        const transcript =
          history.length > 0
            ? [
                'Conversation history:',
                ...history.map((t) => `${t.role === 'user' ? 'Student' : 'Tutor'}: ${t.content}`),
                `Student: ${prompt}`,
              ].join('\n\n')
            : prompt;

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction: buildSystemInstruction(mode, subject),
          input: transcript,
          store: false,
        });

        const text = (interaction as { output_text?: string }).output_text?.trim();
        if (text) {
          res.json({ reply: text, mode: 'gemini', tutorStyle: mode });
          return;
        }
      } catch (err) {
        console.warn('Live AI tutor request failed, falling back to study guide:', err);
      }
    }

    const fallback = getOfflineTutorResponse(prompt, mode, subject);
    res.json({ reply: fallback, mode: 'guide', tutorStyle: mode });
  });

  app.post('/api/paper-quiz', async (req: Request, res: Response) => {
    const fileName =
      typeof req.body?.fileName === 'string' && req.body.fileName.trim()
        ? req.body.fileName.trim().slice(0, 120)
        : 'Question Sheet';
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 30000) : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const fileBase64 = typeof req.body?.fileBase64 === 'string' ? req.body.fileBase64.trim() : '';
    const requestedSubject =
      typeof req.body?.subject === 'string' && req.body.subject.trim()
        ? req.body.subject.trim().slice(0, 60)
        : 'Auto-detect';

    const hasMedia = Boolean(fileBase64 && (ALLOWED_IMAGE_MIMES.has(mimeType) || ALLOWED_DOC_MIMES.has(mimeType)));

    if (!rawText && !hasMedia) {
      res.status(400).json({ error: 'Please upload a question paper (PDF, image, or text) or paste questions.' });
      return;
    }

    if (ai) {
      try {
        const promptText = [
          `Carefully extract EVERY question from this student question paper/sheet (${fileName}).`,
          requestedSubject !== 'Auto-detect' ? `Subject hint: ${requestedSubject}.` : 'Detect the subject automatically.',
          'For each question:',
          '1. Write the clean, properly formatted question text.',
          '2. If the sheet has multiple-choice options, preserve them. If it is short-answer or open-ended, generate 4 clear, fair multiple-choice options (including the exact right answer and 3 realistic distractors) so the student can also play it as an interactive quiz!',
          '3. Set `correctAnswerIndex` to the 0-based index of the correct option.',
          '4. Write `answerText` with the complete, properly formatted final answer.',
          '5. Write `explanation` with a clear, easy step-by-step solution students can understand immediately.',
          '6. Give a short `topic` label (1–3 words).',
          rawText ? `\nQuestion sheet text:\n${rawText}` : '',
        ].join('\n');

        const inputBlocks: Array<
          | { type: 'image'; mime_type: string; data: string }
          | { type: 'document'; mime_type: string; data: string }
          | { type: 'text'; text: string }
        > = [];

        if (hasMedia) {
          if (ALLOWED_IMAGE_MIMES.has(mimeType)) {
            inputBlocks.push({ type: 'image', mime_type: mimeType, data: fileBase64 });
          } else if (ALLOWED_DOC_MIMES.has(mimeType)) {
            inputBlocks.push({ type: 'document', mime_type: mimeType, data: fileBase64 });
          }
        }
        inputBlocks.push({ type: 'text', text: promptText });

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction:
            'You are an accurate exam solver and quiz generator for students. Always extract questions cleanly in exact order and return valid JSON matching the requested schema.',
          input: inputBlocks,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                subject: { type: 'string' },
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      correctAnswerIndex: { type: 'integer' },
                      answerText: { type: 'string' },
                      explanation: { type: 'string' },
                      topic: { type: 'string' },
                    },
                    required: ['question', 'options', 'correctAnswerIndex', 'answerText', 'explanation', 'topic'],
                  },
                },
              },
              required: ['title', 'subject', 'questions'],
            },
          },
          store: false,
        });

        const outputText = (interaction as { output_text?: string }).output_text?.trim();
        if (outputText) {
          const parsed = JSON.parse(outputText) as {
            title?: string;
            subject?: string;
            questions?: unknown;
          };
          const questions = normalizeExtractedQuestions(parsed.questions);
          if (questions.length > 0) {
            res.json({
              title: (parsed.title || fileName).slice(0, 100),
              subject: parsed.subject || (requestedSubject !== 'Auto-detect' ? requestedSubject : 'General'),
              source: 'gemini',
              questions,
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Live AI paper quiz extraction failed, falling back to text parser:', err);
      }
    }

    if (rawText) {
      const parsed = parseQuestionSheetText(rawText, fileName);
      res.json(parsed);
      return;
    }

    res.status(422).json({
      error:
        'To read uploaded PDF or photo question sheets automatically, add your GEMINI_API_KEY in Settings > Secrets. For now, you can paste the question text directly and extract it immediately.',
      needsKeyForMedia: true,
    });
  });

  app.get('/api/tutor/status', (_req: Request, res: Response) => {
    res.json({ connected: Boolean(ai) });
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`StudyMate server listening at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start StudyMate server:', err);
  process.exit(1);
});
