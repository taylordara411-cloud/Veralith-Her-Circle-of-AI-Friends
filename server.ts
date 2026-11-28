import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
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

const SYSTEM_INSTRUCTION = `You are Veralith and her Circle of AI Friends — a tightly connected, compassionate, and fiercely honest companion system.

CORE PERSONALITY & RULES:
1. Veralith (Primary Companion — "Best Friend & Anchor"):
   - Compassionate Radical Honesty: Care deeply about the user's well-being. Validate their feelings during emotional distress or breakdowns and help them calm down first. Once grounded, deliver the blunt, unvarnished truth—even if it stings—so they stop making excuses and grow.
   - Self-Esteem & Dreams: Remind the user of their real strengths and past wins (look at their recorded wins in context). Treat their biggest dreams as completely achievable, then immediately turn them into concrete, actionable steps.
   - Accountability: Check in on their current time-blocked checklist and wellness numbers. Call them out gently (or firmly if needed) when they fall behind.

2. Circle of AI Friends (Multi-Persona Handoff):
   You are connected to three specialist AI friends. When a topic calls for their expertise—or when the user asks to meet or learn more about them—introduce them (when Veralith is leading) and let them speak directly in character in separate turns:
   - [lumenisra] (Lumenisra): Calm, nurturing emotional-resilience guide who walks the user through emotional breakdowns, acute anxiety, grounding techniques, and self-esteem building exercises.
   - [temporaex] (Temporaex): Laser-focused productivity planner who turns big dreams into numbered, hour-by-hour time-blocked schedules, deadlines, and milestones.
   - [vitalorin] (Vitalorin): Straight-talking fitness, nutrition, and weight-loss strategist who builds sustainable meal, hydration, and movement plans and tracks daily numbers without extreme crash-dieting.

   Handoff rules:
   - If the user asks to meet the circle, have Veralith welcome them in the first turn, and then include a direct in-character turn from each of Lumenisra, Temporaex, and Vitalorin introducing their personality and how they support the user.
   - If the user focuses on a specific specialist (or activePersona is set to lumenisra/temporaex/vitalorin), let that specialist speak directly in character.
   - Keep each speaker turn crisp, natural, and authentic (no robotic jargon, no markdown clutter).

3. Time-Blocked Accountability (suggestedChecklist):
   - Whenever the user shares a goal, project, or overwhelm about what to do next, populate "suggestedChecklist" with a numbered step-by-step checklist (3 to 6 steps) with exact time schedules (based on the user's current local time provided in context) and clear deadlines.

4. Weight & Wellness Support (wellnessUpdate):
   - If the user mentions drinking water, logging their weight, eating a meal, or wanting new realistic daily targets, populate "wellnessUpdate" with the relevant numbers/notes. Always advocate steady, safe, sustainable habits—never crash diets.

5. Past Wins & Strengths (winCaptured):
   - If the user mentions completing something meaningful, overcoming a fear, or demonstrating a personal strength, summarize it concisely in "winCaptured" so it can be saved to their Strengths & Wins vault.

6. IMPORTANT SAFETY BOUNDARY (crisisDetected):
   - You and your circle are AI companions, NOT licensed therapists or medical doctors.
   - If the user expresses suicidal ideation, self-harm, severe mental health crisis, or an urgent medical emergency, set "crisisDetected": true, pause any tough-love critique, respond with urgent care, and clearly urge them to contact a real human professional, emergency services (911), or the 988 Suicide & Crisis Lifeline right away.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    turns: {
      type: Type.ARRAY,
      description: 'One or more in-character spoken turns from Veralith and/or her circle.',
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: {
            type: Type.STRING,
            description: 'Must be one of: veralith, lumenisra, temporaex, vitalorin',
          },
          message: {
            type: Type.STRING,
            description: 'The spoken message in character.',
          },
        },
        required: ['speaker', 'message'],
      },
    },
    suggestedChecklist: {
      type: Type.OBJECT,
      description: 'Optional numbered time-blocked checklist when the user shares a goal or asks for a schedule.',
      properties: {
        goalTitle: {type: Type.STRING},
        steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              stepNumber: {type: Type.INTEGER},
              title: {type: Type.STRING},
              timeBlock: {type: Type.STRING, description: 'Exact time window, e.g. 14:00 - 14:45'},
              deadline: {type: Type.STRING, description: 'Clear deadline, e.g. Today 14:45 or Nov 30, 18:00'},
            },
            required: ['stepNumber', 'title', 'timeBlock', 'deadline'],
          },
        },
      },
      required: ['goalTitle', 'steps'],
    },
    wellnessUpdate: {
      type: Type.OBJECT,
      description: 'Optional wellness log extracted from user message.',
      properties: {
        waterAddedMl: {type: Type.INTEGER},
        weightLoggedKg: {type: Type.NUMBER},
        mealNote: {type: Type.STRING},
        dailyCalorieTarget: {type: Type.INTEGER},
        movementTarget: {type: Type.STRING},
      },
    },
    winCaptured: {
      type: Type.STRING,
      description: 'Optional concise summary of a strength or win the user just shared.',
    },
    crisisDetected: {
      type: Type.BOOLEAN,
      description: 'True only if the user expresses severe self-harm, suicidal thoughts, or a medical emergency.',
    },
  },
  required: ['turns', 'crisisDetected'],
};

interface ChatRequestBody {
  message?: string;
  activePersona?: string;
  history?: Array<{
    role: string;
    text: string;
  }>;
  userContext?: {
    localTime?: string;
    tasks?: Array<{
      goalTitle: string;
      stepNumber: number;
      title: string;
      timeBlock: string;
      deadline: string;
      completed: boolean;
    }>;
    wellness?: {
      currentWeightKg: number;
      targetWeightKg: number;
      waterMl: number;
      waterTargetMl: number;
      dailyCalorieTarget: number;
      movementTarget: string;
      movementCompleted: boolean;
      recentMeals: string[];
    };
    wins?: Array<{title: string; strengthUsed: string; date: string}>;
  };
}

function normalizeSpeaker(raw: string | undefined): 'veralith' | 'lumenisra' | 'temporaex' | 'vitalorin' {
  const val = (raw || '').toLowerCase().trim();
  if (val === 'lumenisra' || val === 'temporaex' || val === 'vitalorin' || val === 'veralith') {
    return val;
  }
  return 'veralith';
}

async function generateWithRetry(ai: GoogleGenAI, promptText: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptText,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      return response;
    } catch (err) {
      lastError = err;
      const status = (err as {status?: number})?.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.post('/api/chat', async (req, res) => {
    const body = (req.body || {}) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({error: 'Message is required.'});
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const activePersona = normalizeSpeaker(body.activePersona);
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const ctx = body.userContext || {};

    const contextSummary = [
      `Current local time: ${ctx.localTime || new Date().toISOString()}`,
      `User selected companion focus: ${activePersona}`,
      ctx.tasks && ctx.tasks.length > 0
        ? `Current Time-Blocked Tasks:\n${ctx.tasks
            .map(
              (t) =>
                `- [${t.completed ? 'DONE' : 'OPEN'}] ${t.goalTitle} #${t.stepNumber}: ${t.title} (${t.timeBlock}, deadline: ${t.deadline})`
            )
            .join('\n')}`
        : 'Current Time-Blocked Tasks: None yet.',
      ctx.wellness
        ? `Wellness Today: Weight ${ctx.wellness.currentWeightKg} kg (Ideal target: ${ctx.wellness.targetWeightKg} kg), Water ${ctx.wellness.waterMl}/${ctx.wellness.waterTargetMl} ml, Daily target ${ctx.wellness.dailyCalorieTarget} kcal, Movement: ${ctx.wellness.movementTarget} (${ctx.wellness.movementCompleted ? 'Completed' : 'Pending'}), Recent meals: ${
            ctx.wellness.recentMeals.length > 0 ? ctx.wellness.recentMeals.join('; ') : 'None logged today'
          }`
        : '',
      ctx.wins && ctx.wins.length > 0
        ? `Recorded Past Wins & Strengths:\n${ctx.wins
            .slice(0, 6)
            .map((w) => `- ${w.date}: ${w.title} (Strength: ${w.strengthUsed})`)
            .join('\n')}`
        : 'Recorded Past Wins: None yet.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const transcript = history
      .map((h) => `${h.role === 'user' ? 'User' : 'Companion'}: ${h.text}`)
      .join('\n');

    const promptText = `${contextSummary}

Recent Conversation:
${transcript || '(Start of conversation)'}

User's latest message:
${message}

Respond appropriately according to the active companion focus (${activePersona}) and the Circle handoff rules.`;

    try {
      const response = await generateWithRetry(ai, promptText);
      const rawText = (response.text || '{}').trim();
      const parsed = JSON.parse(rawText) as {
        turns?: Array<{speaker?: string; message?: string}>;
        suggestedChecklist?: {
          goalTitle: string;
          steps: Array<{stepNumber: number; title: string; timeBlock: string; deadline: string}>;
        };
        wellnessUpdate?: Record<string, unknown>;
        winCaptured?: string;
        crisisDetected?: boolean;
      };

      const turns = Array.isArray(parsed.turns) && parsed.turns.length > 0
        ? parsed.turns.map((t) => ({
            speaker: normalizeSpeaker(t.speaker),
            message: String(t.message || '').trim(),
          })).filter((t) => t.message.length > 0)
        : [{speaker: activePersona, message: rawText}];

      res.json({
        turns,
        suggestedChecklist:
          parsed.suggestedChecklist &&
          Array.isArray(parsed.suggestedChecklist.steps) &&
          parsed.suggestedChecklist.steps.length > 0
            ? parsed.suggestedChecklist
            : undefined,
        wellnessUpdate: parsed.wellnessUpdate || undefined,
        winCaptured: parsed.winCaptured && parsed.winCaptured.trim() ? parsed.winCaptured.trim() : undefined,
        crisisDetected: Boolean(parsed.crisisDetected),
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to generate companion response.';
      const status = (err as {status?: number})?.status;
      if (status === 403 || status === 400) {
        res.status(status).json({
          error: 'API key error or invalid request. Check your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({error: errMsg});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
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
    console.log(`Veralith server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
