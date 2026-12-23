import { GoogleGenAI } from '@google/genai';

export type GeminiFeature =
  | 'assistant'
  | 'kundali'
  | 'matching'
  | 'brihat'
  | 'panchang'
  | 'horoscope'
  | 'remedies'
  | 'numerology'
  | 'vastu'
  | 'yagya';

const FEATURE_ENV_KEYS: Record<GeminiFeature, string> = {
  assistant: 'GEMINI_KEY_ASSISTANT',
  kundali: 'GEMINI_KEY_KUNDALI',
  matching: 'GEMINI_KEY_MATCHING',
  brihat: 'GEMINI_KEY_BRIHAT',
  panchang: 'GEMINI_KEY_PANCHANG',
  horoscope: 'GEMINI_KEY_HOROSCOPE',
  remedies: 'GEMINI_KEY_REMEDIES',
  numerology: 'GEMINI_KEY_NUMEROLOGY',
  vastu: 'GEMINI_KEY_VASTU',
  yagya: 'GEMINI_KEY_YAGYA',
};

// Track 404-skipped models for 1 hour
const skippedModels = new Map<string, number>();

function getModelChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const chain = [
    configured || 'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.8-flash',
    'gemini-flash-latest',
    'gemini-helium',
  ];
  return Array.from(new Set(chain.filter(Boolean)));
}

function getAvailableKeys(feature: GeminiFeature): string[] {
  const primary = process.env[FEATURE_ENV_KEYS[feature]]?.trim();
  const shared = process.env.GEMINI_API_KEY?.trim();
  const all = [primary, shared, ...Object.values(FEATURE_ENV_KEYS).map((k) => process.env[k]?.trim())];
  return Array.from(new Set(all.filter((k): k is string => Boolean(k))));
}

function extractStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const e = err as Record<string, unknown>;
  if (typeof e.status === 'number') return e.status;
  if (typeof e.code === 'number') return e.code;
  const msg = String(e.message || '');
  const m = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return m ? Number(m[1]) : undefined;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GeminiCallResult {
  text: string | null;
  aiAnswered: boolean;
  modelUsed?: string;
}

/**
 * Shared server-side Gemini helper using the modern Interactions API (`ai.interactions.create`).
 * Implements model fallback chain, 1h skip on 404, key rotation on 429, retries with jitter,
 * and strict 15s per-attempt timeout. Never logs API keys or personal birth data.
 */
export async function callGemini(params: {
  feature: GeminiFeature;
  systemInstruction: string;
  input: string;
}): Promise<GeminiCallResult> {
  const keys = getAvailableKeys(params.feature);
  if (keys.length === 0) {
    return { text: null, aiAnswered: false };
  }

  const now = Date.now();
  const models = getModelChain().filter((m) => {
    const until = skippedModels.get(m);
    if (!until) return true;
    if (now > until) {
      skippedModels.delete(m);
      return true;
    }
    return false;
  });

  let keyIndex = 0;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const apiKey = keys[keyIndex % keys.length];
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
          const interaction = await ai.interactions.create(
            {
              model,
              input: params.input,
              system_instruction: params.systemInstruction,
              store: false,
            },
            { signal: controller.signal }
          );
          clearTimeout(timer);
          const out = interaction.output_text?.trim();
          if (out) {
            console.log(`[AI] feature=${params.feature} model=${model} attempt=${attempt} status=200`);
            return { text: out, aiAnswered: true, modelUsed: model };
          }
          console.log(`[AI] feature=${params.feature} model=${model} attempt=${attempt} status=empty`);
          break;
        } finally {
          clearTimeout(timer);
        }
      } catch (err) {
        const status = extractStatus(err);
        const isTimeout = err instanceof Error && (err.name === 'AbortError' || /timeout/i.test(err.message));
        console.log(`[AI] feature=${params.feature} model=${model} attempt=${attempt} status=${isTimeout ? 'timeout' : status || 'error'}`);

        if (status === 404) {
          skippedModels.set(model, Date.now() + 3600_000);
          break; // try next model
        }
        if (status === 429) {
          keyIndex++;
          if (keyIndex >= keys.length) break; // no more keys for this model
          continue;
        }
        if (isTimeout || (status && [500, 502, 503, 504].includes(status))) {
          if (attempt < 2) {
            const backoff = attempt * 1000 + Math.floor(Math.random() * 400);
            await sleep(backoff);
            continue;
          }
          break; // move to next model
        }
        break;
      }
    }
  }

  return { text: null, aiAnswered: false };
}
