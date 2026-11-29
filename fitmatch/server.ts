import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_BRANDS, INITIAL_SIZE_CHARTS } from './src/data/brandsDataset';
import { calculateSizeRecommendation } from './src/lib/sizingEngine';
import { BodyMeasurements, ClothingCategory, FitPreference, Gender } from './src/types/sizing';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '256kb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fitmatch', timestamp: new Date().toISOString() });
});

// Integration-ready Retailer API: Brand Directory
app.get('/api/v1/brands', (req, res) => {
  const market = typeof req.query.market === 'string' ? req.query.market : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;

  let filtered = INITIAL_BRANDS;
  if (market === 'India' || market === 'International') {
    filtered = filtered.filter((b) => b.market === market);
  }
  if (category) {
    filtered = filtered.filter((b) => b.categories.includes(category as ClothingCategory));
  }

  res.json({
    count: filtered.length,
    brands: filtered.map((b) => ({
      id: b.id,
      name: b.name,
      country: b.country,
      market: b.market,
      sizingRegion: b.sizingRegion,
      categories: b.categories,
      verified: b.verified,
      verificationDate: b.verificationDate,
      sourceUrl: b.sourceUrl,
      websiteUrl: b.websiteUrl,
    })),
  });
});

// Integration-ready Retailer API: Stateless Size Recommendation
app.post('/api/v1/recommend', (req, res) => {
  const { brandId, category, gender, measurements, fitPreference } = req.body ?? {};

  if (typeof brandId !== 'string' || typeof category !== 'string') {
    res.status(400).json({ error: 'brandId and category are required strings.' });
    return;
  }

  const brand = INITIAL_BRANDS.find((b) => b.id === brandId);
  if (!brand) {
    res.status(404).json({ error: `Unknown brandId: ${brandId}` });
    return;
  }

  const validGender: Gender = gender === 'women' ? 'women' : 'men';
  const validFit: FitPreference =
    fitPreference === 'slim' ||
    fitPreference === 'relaxed' ||
    fitPreference === 'oversized'
      ? fitPreference
      : 'regular';

  const safeMeasurements: BodyMeasurements = {};
  if (measurements && typeof measurements === 'object') {
    const keys: (keyof BodyMeasurements)[] = [
      'heightCm',
      'weightKg',
      'chestCm',
      'waistCm',
      'hipCm',
      'shoulderCm',
      'neckCm',
      'sleeveCm',
      'inseamCm',
      'thighCm',
    ];
    for (const k of keys) {
      const val = Number((measurements as Record<string, unknown>)[k]);
      if (Number.isFinite(val) && val > 0 && val < 300) {
        safeMeasurements[k] = val;
      }
    }
  }

  const result = calculateSizeRecommendation({
    brand,
    charts: INITIAL_SIZE_CHARTS,
    category: category as ClothingCategory,
    gender: validGender,
    measurements: safeMeasurements,
    fitPreference: validFit,
  });

  res.json(result);
});

// Server-side AI Measurement & Fit Assistant
app.post('/api/ai/fit-assistant', async (req, res) => {
  const { question, context } = req.body ?? {};
  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Please provide a question about body measurements or clothing fit.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'AI Fit Assistant is not configured yet. Please ensure GEMINI_API_KEY is set in Secrets.',
    });
    return;
  }

  try {
    const sanitizedQuestion = question.trim().slice(0, 600);
    const contextSummary = context ? JSON.stringify(context).slice(0, 1200) : 'None provided';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `User question: ${sanitizedQuestion}\nCurrent measurement & brand context: ${contextSummary}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are the FITMATCH Tailoring & Sizing Specialist. Give concise, practical, accurate advice (max 120 words) on how to measure body dimensions accurately with a soft tape measure, how Indian vs International (US/UK/EU) cuts differ, and how Slim/Regular/Relaxed/Oversized fit preferences affect sizing. Never invent official brand size charts; if asked about an unverified chart, state that verified charts in FITMATCH govern the exact output.',
      },
    });

    res.json({ answer: (response.text ?? '').trim() });
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(502).json({
      error: 'Unable to reach the AI Fit Assistant right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FITMATCH server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
