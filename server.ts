import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// Initialize GoogleGenAI if key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health and capability check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasAiKey: Boolean(apiKey),
    engine: apiKey ? 'hybrid-gemini-local' : 'local-deterministic',
  });
});

// Natural Language AI Calculation endpoint
app.post('/api/calculate', async (req: Request, res: Response) => {
  const { query, currentResult } = req.body;

  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Query string is required' });
  }

  const trimmedQuery = query.trim();

  // If no AI key is configured, client will handle local calculation
  if (!ai) {
    return res.json({
      fallbackToLocal: true,
      message: 'AI key not configured; running in high-precision local deterministic mode.',
    });
  }

  try {
    const prompt = `You are the mathematical engine of CalcGenius, a world-class intelligent calculator.
Analyze this user query: "${trimmedQuery}".
${currentResult ? `Context: Previous/current calculated result on screen was: ${currentResult}` : ''}

Strictly adhere to mathematical truth. Compute with exact arithmetic.
If the query is ambiguous or missing required numbers (e.g. "What is the discount?" without specifying price or rate), set isAmbiguous: true and provide a helpful clarificationQuestion.
Otherwise, identify:
1. Exact formula.
2. Numeric result (number or clean string if algebra/equation).
3. Formatted display string (e.g. "₹2,700 per person", "80%", "x = 5").
4. Step-by-step breakdown: each step with a clear title, plain explanation, and math formula.
5. Beginner-friendly simplified explanation (ELI5 - explain like I'm 10, using intuitive real-world metaphors).
6. Calculation type: one of ['percentage', 'discount', 'split', 'savings', 'equation', 'currency', 'tax_gst', 'arithmetic', 'unit_conversion', 'general'].
7. Exact vs approximation flag (e.g. 1/3 is approximate, 4/5 is exact).
8. Contextual smart follow-up actions (2 to 4 actions relevant to this specific result).
9. "What If?" variables if applicable (e.g. discount rate, months saved, tip %, number of people) so the user can compare alternatives.`;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API call timed out after 6 seconds')), 6000)
    );

    const generatePromise = ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: 'LOW' as any,
        },
        responseMimeType: 'application/json',
      },
    });

    const response: any = await Promise.race([generatePromise, timeoutPromise]);
    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      success: true,
      engine: 'gemini-3.8-flash',
      ...parsed,
    });
  } catch (error: any) {
    console.warn('Gemini invocation fell back to local engine:', error.message);
    return res.json({
      fallbackToLocal: true,
      error: error.message || 'Gemini processing unavailable, fell back to local deterministic engine',
    });
  }
});

// Server-side Vite dev middleware mounting or static serving
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CalcGenius server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
