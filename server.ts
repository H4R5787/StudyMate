import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getOfflineTutorResponse } from './src/services/tutor.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const ai = geminiApiKey
    ? new GoogleGenAI({
        apiKey: geminiApiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  app.post('/api/tutor', async (req: Request, res: Response) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    if (ai) {
      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction:
            'You are StudyMate AI Tutor, a helpful, concise, and encouraging STEM tutor specializing in Mathematics, Physics, Chemistry, Biology, and effective study techniques. Use clear step-by-step explanations.',
          input: prompt,
        });

        const text = (interaction as { output_text?: string }).output_text?.trim();
        if (text) {
          res.json({ reply: text, mode: 'gemini' });
          return;
        }
      } catch (err) {
        console.warn('Gemini tutor request failed, falling back to offline tutor:', err);
      }
    }

    const fallback = getOfflineTutorResponse(prompt);
    res.json({ reply: fallback, mode: 'offline' });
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
