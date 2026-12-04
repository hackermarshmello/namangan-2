import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const GEMINI_KEY = process.env.GEMINI_API_KEY?.trim();

const ttsAi =
  GEMINI_KEY && GEMINI_KEY !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: GEMINI_KEY,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

const liveAi =
  GEMINI_KEY && GEMINI_KEY !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: GEMINI_KEY,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function normalizeTextForSpeech(raw: string, lang: string): string {
  let out = raw
    .replace(/[*_`~#✓•]/g, ' ')
    .replace(/→/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  // Make USD prices sound natural in speech
  out = out.replace(/\$(\d+(?:[.,]\d+)?)\s*(?:USD)?/gi, (_m, amount: string) => {
    if (lang === 'ru') return `${amount} долларов`;
    if (lang === 'en') return `${amount} dollars`;
    return `${amount} dollar`;
  });

  // Convert 2026 reformed Uzbek letters (ö, ğ, ş, ç, ʼ) to standard Uzbek Latin
  // so multilingual TTS pronounces Uzbek phonetics cleanly and fluently
  if (lang === 'uz' || /[öÖğĞşŞçÇʼ]/.test(out)) {
    out = out
      .replace(/Ö/g, 'Oʻ')
      .replace(/ö/g, 'oʻ')
      .replace(/Ğ/g, 'Gʻ')
      .replace(/ğ/g, 'gʻ')
      .replace(/Ş/g, 'Sh')
      .replace(/ş/g, 'sh')
      .replace(/Ç/g, 'Ch')
      .replace(/ç/g, 'ch')
      .replace(/ʼ/g, 'ʻ');
  }

  return out.slice(0, 650);
}

const ALLOWED_FEEDBACK_CATEGORIES = [
  'Xizmat tezligi',
  'Narx şaffofligi',
  'Tozalik',
  'Taom sifati',
  'Xodimlar muomalasi',
  'Til',
  'Internet',
] as const;

async function generateWithFallback(ai: GoogleGenAI, params: {
  contents: any;
  config?: any;
}) {
  const modelsToTry = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-4-hydrogen',
    'gemini-4-neon',
  ];
  let lastErr: unknown = null;
  for (const model of modelsToTry) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (res && typeof res.text === 'string' && res.text.trim()) {
        return res;
      }
    } catch (err) {
      lastErr = err;
      console.warn(`Model ${model} failed, trying next...`, err instanceof Error ? err.message : err);
    }
  }
  throw lastErr || new Error('All model fallbacks failed');
}

function safeJsonParse(text: string): any {
  const cleaned = (text ?? '').trim();
  if (!cleaned || cleaned.startsWith('<')) {
    throw new Error('Upstream AI returned non-JSON response');
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match) {
      return JSON.parse(match[1]);
    }
    throw new Error('Invalid JSON from AI');
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = createGeminiClient();
    res.json({ ok: true, aiConfigured: Boolean(ai) });
  });

  // 1. AI Trip Planner & Modifier
  app.post('/api/ai/plan', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const lang = ['uz', 'en', 'ru'].includes(body.lang) ? body.lang : 'uz';
      const rawDaysNum = Number(body.days);
      const isHalfDay = rawDaysNum === 0.5;
      const daysCount = isHalfDay ? 1 : Math.max(1, Math.min(7, Math.round(rawDaysNum || 2)));
      const people = Math.max(1, Math.min(30, Number(body.people) || 2));
      const budget = Math.max(100000, Number(body.budget) || 2500000);
      const originName = clampString(body.originName, 120) || 'Toshkent';
      const travelStyle = ['tarixiy', 'ananaviy', 'tabiat', 'biznes', 'gastro', 'ziyorat'].includes(body.travelStyle) ? body.travelStyle : 'tarixiy';
      const startDate = clampString(body.startDate, 20) || '2026-05-15';
      const arrivalTime = clampString(body.arrivalTime, 10) || '10:00';
      const pace = ['relaxed', 'balanced', 'active'].includes(body.pace) ? body.pace : 'balanced';
      const landingHub = clampString(body.landingHub, 40) || 'namangan_rail';
      const localTransitMode = clampString(body.localTransitMode, 20) || 'bus';
      const interests: string[] = Array.isArray(body.interests)
        ? body.interests.filter((x: unknown): x is string => typeof x === 'string').slice(0, 10)
        : [];
      const modificationPrompt = clampString(body.modificationPrompt, 400);
      const currentPlan = body.currentPlan && typeof body.currentPlan === 'object' ? body.currentPlan : null;

      const places = Array.isArray(body.places) ? body.places : [];
      const hotels = Array.isArray(body.hotels) ? body.hotels : [];
      const activeCashbackRules = Array.isArray(body.activeCashbackRules)
        ? body.activeCashbackRules
        : [];
      const ticketExclusions =
        body.ticketExclusions && typeof body.ticketExclusions === 'object'
          ? body.ticketExclusions
          : null;
      const validPlaceIds = new Set<string>(
        places.map((p: { id?: string }) => String(p.id || '')).filter(Boolean)
      );
      const validHotelIds = new Set<string>(
        hotels.map((h: { id?: string }) => String(h.id || '')).filter(Boolean)
      );

      if (validPlaceIds.size === 0 || validHotelIds.size === 0) {
        res.status(400).json({ error: 'Catalog places and hotels are required.' });
        return;
      }

      const catalogSummary = places.map((p: Record<string, unknown>) => ({
        id: p.id,
        name: p.name,
        area: p.area,
        hours: p.hours,
        price: p.price,
        duration: p.duration,
        tags: p.tags,
        category: p.category,
        nearbyOfferings: p.nearbyOfferings,
      }));

      const hotelsSummary = hotels.map((h: Record<string, unknown>) => ({
        id: h.id,
        name: h.name,
        area: h.area,
        pricePerNight: h.pricePerNight,
        rating: h.rating,
      }));

      const langLabel =
        lang === 'uz'
          ? 'Uzbek (2026 reformed Latin alphabet using ö, ğ, ş, ç, and ʼ instead of o‘, g‘, sh, ch)'
          : lang === 'ru'
            ? 'Russian'
            : 'English';

      const stopsRule = isHalfDay
        ? 'Produce EXACTLY 1 array in "days" with 3 high-value nearby stops fitting a 5-hour express visit.'
        : `Produce EXACTLY ${daysCount} day arrays in "days". Each day must contain ${pace === 'relaxed' ? '3 to 4' : pace === 'active' ? '4 to 6' : '3 to 5'} place IDs.`;

      const systemInstruction = [
        'You are the Visit Namangan AI trip planner.',
        `The traveler is coming from "${originName}" with travel style "${travelStyle}".`,
        'STRICT RULES:',
        '1. Use ONLY place IDs from the provided places list and ONE hotel ID from the provided hotels list. NEVER invent new places, IDs, prices, or hours.',
        `2. ${stopsRule}`,
        '3. Include at least one food/dining place (category "taom" or tag "taom") in each day for lunch/dinner.',
        '4. Group places from the same or nearby areas together on the same day, respecting arrivalTime on Day 1 and opening/closing hours.',
        `5. Tailor the itinerary and explanation ("note") specifically to the selected travel style ("${travelStyle}") and origin ("${originName}"). Explain clearly in "note" WHY these specific destinations were chosen and what makes them unique and distinct from what the traveler experiences in their home region/country (e.g., Silk Road history at Axikent, legendary Chust blacksmith craft, blooming flower greenhouses, mountain air of Chortoq, or authentic Vodiy Plov culture).`,
        '6. Mention active approved cross-partner cashback deals, nearby offerings, or worker expense savings in "note" when relevant.',
        `7. Write "note" as 2–3 concise informative sentences explaining the itinerary rationale in ${langLabel}.`,
      ].join('\n');

      const promptPayload = {
        daysCount,
        isHalfDay,
        arrivalTime,
        pace,
        landingHub,
        localTransitMode,
        people,
        budgetUZS: budget,
        origin: originName,
        travelStyle,
        startDate,
        interests,
        modificationRequest: modificationPrompt || null,
        currentPlan,
        activeCashbackRules,
        ticketExclusions,
        places: catalogSummary,
        hotels: hotelsSummary,
      };

      const response = await generateWithFallback(ai, {
        contents: JSON.stringify(promptPayload),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                description: 'Array of days, each containing valid catalog place IDs.',
              },
              hotel: {
                type: Type.STRING,
                description: 'Valid hotel ID from the provided hotels list.',
              },
              note: {
                type: Type.STRING,
                description: 'Concise summary in the requested user language.',
              },
            },
            required: ['days', 'hotel', 'note'],
          },
        },
      });

      const parsed = safeJsonParse(response.text ?? '{}') as {
        days?: unknown;
        hotel?: unknown;
        note?: unknown;
      };

      // Validate and sanitize output against catalog IDs
      const cleanedDays: string[][] = [];
      const rawDays = Array.isArray(parsed.days) ? parsed.days : [];
      for (let i = 0; i < daysCount; i++) {
        const dayArr = Array.isArray(rawDays[i]) ? rawDays[i] : [];
        const filtered: string[] = dayArr.filter(
          (id: unknown): id is string => typeof id === 'string' && validPlaceIds.has(id)
        );
        cleanedDays.push(Array.from(new Set<string>(filtered)).slice(0, 6));
      }

      const hotelId =
        typeof parsed.hotel === 'string' && validHotelIds.has(parsed.hotel)
          ? parsed.hotel
          : String(hotels[0].id);

      const note = typeof parsed.note === 'string' ? parsed.note.slice(0, 280) : '';

      res.json({ days: cleanedDays, hotel: hotelId, note });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI planning request failed';
      console.error('AI /api/ai/plan error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 2. Visit AI Multilingual Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const message = clampString(body.message, 800);
      if (!message) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }
      const agentLang = ['uz', 'en', 'ru'].includes(body.agentLang) ? body.agentLang : 'uz';
      const context = body.context && typeof body.context === 'object' ? body.context : {};
      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

      const systemInstruction = [
        'You are "Visit AI", the official multilingual travel companion for Namangan, Uzbekistan — acting simultaneously as a personal navigator, tour guide, live translator, trip planner, and situational/budget analyst.',
        'RULES:',
        '1. Reply in the language the tourist used (or default to the selected agentLang if ambiguous).',
        '2. Use ONLY facts, places, nearby offerings (like bespoke suit tailoring, souvenirs, historical trails, attractions), active approved cross-partner cashback rules, ticket deduction scenarios, opening hours, transport options, and prices present in the provided Namangan catalog and context. Convert any UZS prices in context to $ USD using 1 USD = 12,500 UZS and express ALL money strictly in $ USD (never so‘m/UZS/сум unless quoting official cash-exchange desk notes like 1 USD = 12,500 UZS). If you do not know something, explicitly say so — NEVER invent places, prices, or hours.',
        '3. Explain clearly that cashback is NEVER withdrawn as cash — it circulates city-wide across partner venues (up to 30% off at other businesses). Also guide tourists on official 24/7 airport/rail/bank currency exchange, advance bookings, holiday/pre-holiday offers, and situational alerts (flight/rail changes, weather, Kamchik Pass & city road closures).',
        '4. PLAN EDITING: If the tourist asks to modify their trip plan (change days 0.5–7, budgetUSD, arrivalTime, landingHub, localTransitMode, transportId, hotelId, excludeTransportTicket, excludeHotelCost, excludeLandingTransfer, add or remove place IDs from catalogPlaces, swap outdoor spots to indoor during bad weather/force majeure, or add a price adjustment manualAdjustmentUSD + manualAdjustmentNote), populate "planPatch" with ONLY the requested changes and a brief Uzbek 2026 orthography "summaryUz". Otherwise set "hasPlanPatch": false and omit/empty planPatch.',
        '5. Keep "reply" concise (strictly <= 70 words).',
        '6. When writing Uzbek (either in "reply", "reply_uz", "user_uz", or "planPatch.summaryUz"), ALWAYS use the 2026 reformed Uzbek Latin alphabet: ö (for oʻ/o‘), ğ (for gʻ/g‘), ş (for sh), ç (for ch), and ʼ (for tutuq belgisi).',
      ].join('\n');

      const contents = JSON.stringify({
        agentLang,
        touristMessage: message,
        recentHistory: history,
        namanganContext: context,
      });

      const response = await generateWithFallback(ai, {
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              reply_uz: { type: Type.STRING },
              user_uz: { type: Type.STRING },
              hasPlanPatch: { type: Type.BOOLEAN },
              planPatch: {
                type: Type.OBJECT,
                properties: {
                  days: { type: Type.NUMBER },
                  budgetUSD: { type: Type.NUMBER },
                  arrivalTime: { type: Type.STRING },
                  landingHub: { type: Type.STRING },
                  localTransitMode: { type: Type.STRING },
                  transportId: { type: Type.STRING },
                  hotelId: { type: Type.STRING },
                  excludeTransportTicket: { type: Type.BOOLEAN },
                  excludeHotelCost: { type: Type.BOOLEAN },
                  excludeLandingTransfer: { type: Type.BOOLEAN },
                  addPlaceIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                  removePlaceIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                  swapOutdoorToIndoor: { type: Type.BOOLEAN },
                  manualAdjustmentUSD: { type: Type.NUMBER },
                  manualAdjustmentNote: { type: Type.STRING },
                  summaryUz: { type: Type.STRING },
                },
              },
            },
            required: ['reply', 'reply_uz', 'user_uz', 'hasPlanPatch'],
          },
        },
      });

      const parsed = safeJsonParse(response.text ?? '{}') as {
        reply?: string;
        reply_uz?: string;
        user_uz?: string;
        hasPlanPatch?: boolean;
        planPatch?: Record<string, unknown>;
      };

      res.json({
        reply: parsed.reply || '',
        reply_uz: parsed.reply_uz || parsed.reply || '',
        user_uz: parsed.user_uz || message,
        planPatch: parsed.hasPlanPatch && parsed.planPatch ? parsed.planPatch : undefined,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI chat request failed';
      console.error('AI /api/ai/chat error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 2b. Visit AI Voice Transcription
  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'audio/webm';
      const agentLang = ['uz', 'en', 'ru'].includes(body.agentLang) ? body.agentLang : 'uz';
      if (!audioBase64) {
        res.status(400).json({ error: 'Audio data is required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe the tourist voice message accurately. Preferred language hint: ${agentLang}. If Uzbek, write in clean Uzbek Latin. If there is only silence or background noise with no clear speech, return an empty string.`,
            },
          ],
        },
      });

      res.json({ text: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Audio transcription failed';
      console.error('AI /api/ai/transcribe error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 2c. Visit AI Text-to-Speech (Clear, fluent female voice)
  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    if (!ttsAi) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const rawText = clampString(body.text, 650);
      const lang = ['uz', 'en', 'ru'].includes(body.lang) ? body.lang : 'uz';
      if (!rawText) {
        res.status(400).json({ error: 'Text is required.' });
        return;
      }

      const spokenText = normalizeTextForSpeech(rawText, lang);
      const stylePrompt =
        lang === 'ru'
          ? 'Warm, bright, fluent young female travel concierge speaking natural, articulate Russian with friendly warmth and smooth pacing.'
          : lang === 'en'
            ? 'Warm, bright, fluent young female travel concierge speaking clear, natural English with friendly warmth and smooth conversational pacing.'
            : 'Warm, bright, fluent young Uzbek woman speaking clear, natural, articulate Uzbek as a friendly travel guide with smooth conversational pacing.';

      const buildPayload = (model: string) => ({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: spokenText,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
        },
      });

      let response;
      try {
        response = await ttsAi.models.generateContent(buildPayload('gemini-3.8-flash-tts'));
      } catch (primaryErr) {
        console.warn(
          'Primary TTS model fallback to gemini-3.8-flash-lite-tts:',
          primaryErr instanceof Error ? primaryErr.message : primaryErr
        );
        response = await ttsAi.models.generateContent(buildPayload('gemini-3.8-flash-lite-tts'));
      }

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'No audio returned from TTS model.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      console.error('AI /api/ai/tts error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 3. Visit AI Feedback Analyzer & PII Redactor
  app.post('/api/ai/feedback', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const text = clampString(body.text, 1000);
      const stars = Math.max(1, Math.min(5, Number(body.stars) || 5));
      const bizName = clampString(body.bizName, 120);
      const lang = ['uz', 'en', 'ru'].includes(body.lang) ? body.lang : 'uz';

      if (!text) {
        res.status(400).json({ error: 'Feedback text is required.' });
        return;
      }

      const systemInstruction = [
        'You analyze anonymous tourist feedback for Namangan businesses.',
        'TASKS:',
        '1. Remove ALL personal names, phone numbers, email addresses, passport/ID numbers, or PII before producing "q_uz".',
        '2. Translate and summarize the sanitized feedback into clean 2026 reformed Uzbek Latin (using ö, ğ, ş, ç, ʼ) as "q_uz".',
        '3. Set "k" (sentiment) to exactly one of: "ijobiy", "neytral", "salbiy".',
        `4. Choose up to 3 categories for "c" strictly from this exact list: ${ALLOWED_FEEDBACK_CATEGORIES.join(', ')}.`,
        '5. Write "thanks" as a warm, 1-sentence thank-you message in the language the tourist wrote in (if Uzbek, use ö, ğ, ş, ç, ʼ).',
      ].join('\n');

      const response = await generateWithFallback(ai, {
        contents: JSON.stringify({ bizName, stars, text, fallbackLang: lang }),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              q_uz: { type: Type.STRING },
              k: { type: Type.STRING },
              c: { type: Type.ARRAY, items: { type: Type.STRING } },
              thanks: { type: Type.STRING },
            },
            required: ['q_uz', 'k', 'c', 'thanks'],
          },
        },
      });

      const parsed = safeJsonParse(response.text ?? '{}') as {
        q_uz?: string;
        k?: string;
        c?: unknown[];
        thanks?: string;
      };

      const validCategories = (Array.isArray(parsed.c) ? parsed.c : [])
        .filter((cat): cat is string => typeof cat === 'string' && (ALLOWED_FEEDBACK_CATEGORIES as readonly string[]).includes(cat))
        .slice(0, 3);

      const sentiment =
        parsed.k === 'ijobiy' || parsed.k === 'neytral' || parsed.k === 'salbiy'
          ? parsed.k
          : stars >= 4
            ? 'ijobiy'
            : stars === 3
              ? 'neytral'
              : 'salbiy';

      res.json({
        q_uz: parsed.q_uz || text,
        k: sentiment,
        c: validCategories,
        thanks: parsed.thanks || 'Rahmat!',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI feedback analysis failed';
      console.error('AI /api/ai/feedback error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 4. Tourist Impression & Value-for-Money Analyzer
  app.post('/api/ai/impression', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const placeName = clampString(body.placeName, 140) || 'Namangan maskani';
      const areaName = clampString(body.areaName, 80) || 'Namangan';
      const priceUZS = Math.max(0, Number(body.priceUZS) || 0);
      const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
      const valueForMoney = Math.max(1, Math.min(5, Number(body.valueForMoney) || 5));
      const text = clampString(body.text, 1200);

      if (!text) {
        res.status(400).json({ error: 'Impression text is required.' });
        return;
      }

      const systemInstruction = [
        'You analyze a tourist impression for a Namangan attraction/business focusing on minimal-cost high-impression value.',
        'TASKS:',
        '1. Determine "aiSentiment": "ijobiy", "neytral", or "salbiy".',
        '2. Determine "aiValueVerdict": "high_value", "fair_value", or "overpriced" based on valueForMoney and text.',
        '3. Write "aiSummaryUz" (1 concise sentence in 2026 reformed Uzbek Latin using ö, ğ, ş, ç, ʼ; express prices only in $ USD with 1 USD = 12,500 UZS).',
        '4. Extract 1-3 short strengths ("aiStrengths") and 0-2 weaknesses/gaps ("aiWeaknesses") in 2026 reformed Uzbek Latin.',
      ].join('\n');

      const response = await generateWithFallback(ai, {
        contents: JSON.stringify({
          placeName,
          areaName,
          priceUSD: Number((priceUZS / 12500).toFixed(2)),
          rating,
          valueForMoney,
          text,
        }),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              aiSentiment: { type: Type.STRING },
              aiValueVerdict: { type: Type.STRING },
              aiSummaryUz: { type: Type.STRING },
              aiStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              aiWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['aiSentiment', 'aiValueVerdict', 'aiSummaryUz', 'aiStrengths', 'aiWeaknesses'],
          },
        },
      });

      const parsed = safeJsonParse(response.text ?? '{}') as {
        aiSentiment?: string;
        aiValueVerdict?: string;
        aiSummaryUz?: string;
        aiStrengths?: unknown[];
        aiWeaknesses?: unknown[];
      };

      const aiSentiment =
        parsed.aiSentiment === 'ijobiy' || parsed.aiSentiment === 'neytral' || parsed.aiSentiment === 'salbiy'
          ? parsed.aiSentiment
          : rating >= 4
            ? 'ijobiy'
            : rating === 3
              ? 'neytral'
              : 'salbiy';

      const aiValueVerdict =
        parsed.aiValueVerdict === 'high_value' ||
        parsed.aiValueVerdict === 'fair_value' ||
        parsed.aiValueVerdict === 'overpriced'
          ? parsed.aiValueVerdict
          : valueForMoney >= 4
            ? 'high_value'
            : valueForMoney === 3
              ? 'fair_value'
              : 'overpriced';

      res.json({
        aiSentiment,
        aiValueVerdict,
        aiSummaryUz: parsed.aiSummaryUz || text,
        aiStrengths: Array.isArray(parsed.aiStrengths)
          ? parsed.aiStrengths.filter((s): s is string => typeof s === 'string').slice(0, 3)
          : [],
        aiWeaknesses: Array.isArray(parsed.aiWeaknesses)
          ? parsed.aiWeaknesses.filter((s): s is string => typeof s === 'string').slice(0, 3)
          : [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI impression analysis failed';
      console.error('AI /api/ai/impression error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  // 5. Multi-Panel AI Insights (Admin, Monitoring, Business)
  app.post('/api/ai/insights', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
        code: 'NO_API_KEY',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const scope = ['admin', 'monitoring', 'business'].includes(body.scope)
        ? body.scope
        : 'admin';
      const lang = ['uz', 'en', 'ru'].includes(body.lang) ? body.lang : 'uz';
      const bizName = clampString(body.bizName, 140);
      const impressions = Array.isArray(body.impressions) ? body.impressions.slice(0, 30) : [];
      const feedbacks = Array.isArray(body.feedbacks) ? body.feedbacks.slice(0, 30) : [];
      const stats = body.stats && typeof body.stats === 'object' ? body.stats : {};

      const langLabel =
        lang === 'uz'
          ? 'Uzbek (strictly 2026 reformed Latin alphabet: ö, ğ, ş, ç, ʼ)'
          : lang === 'ru'
            ? 'Russian'
            : 'English';

      const systemInstruction = [
        `You are the Visit Namangan Strategic AI Analyst for the "${scope}" panel.`,
        'Analyze ALL provided tourist impressions, value-for-money scores, feedbacks, and flow stats.',
        'Express all monetary values strictly in $ USD (never UZS/so‘m).',
        `Write all fields in ${langLabel}:`,
        '- headline: 1 crisp executive sentence.',
        '- flowAnalysis: 2 sentences analyzing customer flow, peak demand, and how minimal-cost high-impression experiences convert visitors.',
        '- strengths: 3 concrete bullet points of achievements/wins observed in impressions.',
        '- weaknesses: 2-3 specific gaps or friction points observed in impressions.',
        '- recommendations: 3 actionable improvements (especially for the target business if scope="business", or regional/platform ops if monitoring/admin).',
      ].join('\n');

      const response = await generateWithFallback(ai, {
        contents: JSON.stringify({ scope, bizName: bizName || null, stats, impressions, feedbacks }),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              flowAnalysis: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['headline', 'flowAnalysis', 'strengths', 'weaknesses', 'recommendations'],
          },
        },
      });

      const parsed = safeJsonParse(response.text ?? '{}') as {
        headline?: string;
        flowAnalysis?: string;
        strengths?: unknown[];
        weaknesses?: unknown[];
        recommendations?: unknown[];
      };

      res.json({
        scope,
        headline: parsed.headline || '',
        flowAnalysis: parsed.flowAnalysis || '',
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.filter((s): s is string => typeof s === 'string').slice(0, 4)
          : [],
        weaknesses: Array.isArray(parsed.weaknesses)
          ? parsed.weaknesses.filter((s): s is string => typeof s === 'string').slice(0, 4)
          : [],
        recommendations: Array.isArray(parsed.recommendations)
          ? parsed.recommendations.filter((s): s is string => typeof s === 'string').slice(0, 4)
          : [],
        generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        usedGemini: true,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI insights generation failed';
      console.error('AI /api/ai/insights error:', message);
      res.status(502).json({ error: message, code: 'UPSTREAM_ERROR' });
    }
  });

  const httpServer = http.createServer(app);

  // 6. Gemini 4 Live Real-Time Voice Bridge (/api/live-voice)
  const liveWss = new WebSocketServer({ noServer: true });
  httpServer.on('upgrade', (request, socket, head) => {
    const urlStr = request.url || '';
    if (urlStr.startsWith('/api/live-voice')) {
      liveWss.handleUpgrade(request, socket, head, (ws) => {
        liveWss.emit('connection', ws, request);
      });
    }
  });

  liveWss.on('connection', (clientWs: WebSocket, req) => {
    const reqUrl = new URL(req.url || '/api/live-voice', `http://localhost:${PORT}`);
    const initialLang = reqUrl.searchParams.get('lang') || 'uz';
    const agentLang = ['uz', 'en', 'ru'].includes(initialLang) ? initialLang : 'uz';

    const activeLiveAi =
      liveAi ||
      (() => {
        const key = process.env.GEMINI_API_KEY?.trim();
        if (!key || key === 'MY_GEMINI_API_KEY') return null;
        return new GoogleGenAI({
          apiKey: key,
          apiVersion: 'v1beta',
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      })();

    if (!activeLiveAi) {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(
          JSON.stringify({
            type: 'error',
            code: 'NO_API_KEY',
            message: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
          })
        );
        clientWs.close();
      }
      return;
    }

    let session: Awaited<ReturnType<typeof activeLiveAi.live.connect>> | null = null;
    let sessionStarting = false;
    let closedByClient = false;

    const sendJson = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const startLiveSession = async (langCode: string, contextSummary?: string) => {
      if (session || sessionStarting || closedByClient) return;
      sessionStarting = true;

      const langInstruction =
        langCode === 'ru'
          ? 'Respond fluently in warm, clear Russian unless the tourist speaks another language.'
          : langCode === 'en'
            ? 'Respond fluently in warm, clear English unless the tourist speaks another language.'
            : 'Respond fluently in clear, natural Uzbek with warm female intonation unless the tourist speaks another language.';

      const systemInstruction = [
        'You are "Visit AI", the official warm, articulate young female travel concierge for Namangan, Uzbekistan.',
        langInstruction,
        'Speak naturally, clearly, and concisely (2-3 crisp sentences per turn) so real-time voice dialogue feels effortless.',
        'Convert prices to $ USD (1 USD = 12,500 UZS). Explain clearly that cashback circulates city-wide across partner venues and is never cashed out.',
        'Never invent places, prices, or hours not present in the Namangan catalog context.',
        contextSummary ? `Active Namangan context:\n${contextSummary.slice(0, 3500)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      try {
        session = await activeLiveAi.live.connect({
          model: 'gemini-4-live',
          config: {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Zephyr' },
              },
            },
            systemInstruction,
          },
          callbacks: {
            onopen: () => {
              sendJson({ type: 'ready' });
            },
            onmessage: (message: LiveServerMessage) => {
              const content = message.serverContent;
              if (!content) return;

              if (content.interrupted) {
                sendJson({ type: 'interrupted' });
              }
              if (content.inputTranscription?.text) {
                sendJson({
                  type: 'input_transcript',
                  text: content.inputTranscription.text,
                });
              }
              if (content.outputTranscription?.text) {
                sendJson({
                  type: 'output_transcript',
                  text: content.outputTranscription.text,
                });
              }
              for (const part of content.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  sendJson({ type: 'audio', data: part.inlineData.data });
                }
              }
              if (content.turnComplete) {
                sendJson({ type: 'turn_complete' });
              }
            },
            onerror: (err: unknown) => {
              const msg =
                err instanceof Error ? err.message : 'Gemini 4 Live connection error';
              console.error('Gemini 4 Live error:', msg);
              sendJson({ type: 'error', message: msg });
            },
            onclose: () => {
              session = null;
              if (!closedByClient) {
                sendJson({ type: 'closed' });
              }
            },
          },
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Failed to connect Gemini 4 Live';
        console.error('Gemini 4 Live connect error:', msg);
        sendJson({ type: 'error', message: msg });
        clientWs.close();
      } finally {
        sessionStarting = false;
      }
    };

    const autoStartTimer = setTimeout(() => {
      if (!session && !sessionStarting && !closedByClient) {
        void startLiveSession(agentLang);
      }
    }, 150);

    clientWs.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          lang?: string;
          contextSummary?: string;
          data?: string;
          text?: string;
        };

        if (msg.type === 'setup') {
          clearTimeout(autoStartTimer);
          const nextLang =
            msg.lang && ['uz', 'en', 'ru'].includes(msg.lang) ? msg.lang : agentLang;
          void startLiveSession(nextLang, msg.contextSummary);
          return;
        }

        if (msg.type === 'audio' && msg.data && session) {
          session.sendRealtimeInput({
            audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
          });
          return;
        }

        if (msg.type === 'text' && msg.text && session) {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch (err) {
        console.warn('Invalid /api/live-voice client payload:', err);
      }
    });

    clientWs.on('close', () => {
      closedByClient = true;
      clearTimeout(autoStartTimer);
      if (session) {
        try {
          session.close();
        } catch {
          // ignore
        }
        session = null;
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Visit Namangan server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
