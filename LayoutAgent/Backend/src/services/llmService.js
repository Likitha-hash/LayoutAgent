import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildSystemPrompt } from '../prompts/systemPrompt.js';
import { getGoogleApiKey, getGeminiModel } from '../config/env.js';
import { applyLayoutPatch, tryAspectRatioTransform } from '../utils/layoutOps.js';

let _genAI = null;

function getGenAI() {
  if (_genAI) return _genAI;
  const apiKey = getGoogleApiKey();
  if (!apiKey) {
    const err = new Error(
      'GOOGLE_API_KEY is missing or invalid. Create a new key at https://aistudio.google.com/app/apikey and set it in Backend/.env, then restart.'
    );
    err.status = 500;
    throw err;
  }
  _genAI = new GoogleGenerativeAI(apiKey);
  return _genAI;
}

function mapGeminiError(err) {
  const msg = err?.message || String(err);
  const status = err?.status;

  if (status === 400 && /API_KEY_INVALID|API Key not found/i.test(msg)) {
    const e = new Error(
      'Google API key is invalid or was revoked. Create a new key at https://aistudio.google.com/app/apikey, update Backend/.env (GOOGLE_API_KEY=...), and restart the backend.'
    );
    e.status = 401;
    return e;
  }

  if (status === 429 || /quota|rate.?limit|Too Many Requests/i.test(msg)) {
    const retrySec = msg.match(/retry in (\d+)/i)?.[1];
    const wait = retrySec ? ` Wait about ${retrySec} seconds and try again.` : ' Wait a minute and try again.';
    const e = new Error(`Gemini rate limit reached.${wait}`);
    e.status = 429;
    return e;
  }

  if (status === 404 && /not found for API/i.test(msg)) {
    const e = new Error(
      `Model not available. Set GEMINI_MODEL=gemini-2.5-flash in Backend/.env (current: ${getGeminiModel()}).`
    );
    e.status = 400;
    return e;
  }

  return err;
}

function extractJson(rawText) {
  let text = rawText.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('No JSON object found in LLM response');
  }
  return text.slice(firstBrace, lastBrace + 1);
}

/** Close truncated JSON by balancing braces/brackets (best-effort). */
function tryRepairTruncatedJson(text) {
  let repaired = text.trim();
  const openBraces = (repaired.match(/\{/g) || []).length;
  const closeBraces = (repaired.match(/\}/g) || []).length;
  const openBrackets = (repaired.match(/\[/g) || []).length;
  const closeBrackets = (repaired.match(/\]/g) || []).length;

  for (let i = 0; i < openBrackets - closeBrackets; i++) repaired += ']';
  for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';
  return repaired;
}

function parseAgentResponse(rawText, baseLayout) {
  const cleaned = extractJson(rawText);
  const attempts = [cleaned, tryRepairTruncatedJson(cleaned)];

  let lastErr;
  for (const candidate of attempts) {
    try {
      const parsed = JSON.parse(candidate);
      if (!parsed.explanation) {
        throw new Error('LLM response missing required field: explanation');
      }
      if (
        !parsed.updatedLayout &&
        !parsed.artboard &&
        (!parsed.nodeUpdates || Object.keys(parsed.nodeUpdates).length === 0)
      ) {
        throw new Error('LLM response must include artboard and/or nodeUpdates (not a full layout)');
      }

      const updatedLayout = applyLayoutPatch(baseLayout, parsed);
      return {
        explanation: parsed.explanation,
        updatedLayout,
        changedNodeIds: parsed.changedNodeIds || [],
        operationType: parsed.operationType || 'unknown',
      };
    } catch (e) {
      lastErr = e;
    }
  }

  const preview = cleaned.slice(0, 500);
  throw new Error(
    `LLM returned invalid or incomplete JSON: ${lastErr.message}. Try a simpler request (e.g. one change at a time).\nPreview: ${preview}`
  );
}

function toGeminiHistory(history) {
  const turns = (history || [])
    .filter((m) => m.content && String(m.content).trim())
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content) }],
    }));

  while (turns.length > 0 && turns[0].role === 'model') {
    turns.shift();
  }
  return turns;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function generateWithModel(genAI, modelName, systemPrompt, geminiHistory, userMessage) {
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
    generationConfig: {
      maxOutputTokens: 16384,
      temperature: 0.15,
      responseMimeType: 'application/json',
    },
  });

  if (geminiHistory.length === 0) {
    const result = await model.generateContent(userMessage);
    return result.response.text();
  }

  const chat = model.startChat({ history: geminiHistory });
  const result = await chat.sendMessage(userMessage);
  return result.response.text();
}

async function generateWithRetry(genAI, modelName, systemPrompt, geminiHistory, userMessage) {
  const maxAttempts = 3;
  let lastErr;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await generateWithModel(genAI, modelName, systemPrompt, geminiHistory, userMessage);
    } catch (err) {
      lastErr = mapGeminiError(err);
      if (lastErr.status === 429 && attempt < maxAttempts) {
        const waitMs = 15000 * attempt;
        console.warn(`[llm] rate limited, retry ${attempt}/${maxAttempts - 1} in ${waitMs / 1000}s`);
        await sleep(waitMs);
        continue;
      }
      throw lastErr;
    }
  }
  throw lastErr;
}

export async function pingGemini() {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: getGeminiModel() });
  const result = await model.generateContent('Reply with exactly: OK');
  return result.response.text().trim();
}

export async function callLayoutAgent(layout, history, userMessage) {
  const quick = tryAspectRatioTransform(layout, userMessage);
  if (quick) return quick;

  const genAI = getGenAI();
  const modelName = getGeminiModel();
  const systemPrompt = buildSystemPrompt(layout);
  const geminiHistory = toGeminiHistory(history);

  let rawText = await generateWithRetry(
    genAI,
    modelName,
    systemPrompt,
    geminiHistory,
    userMessage
  );

  try {
    return parseAgentResponse(rawText, layout);
  } catch (firstErr) {
    console.warn('[llm] JSON parse failed, retrying with compact-json hint:', firstErr.message);
    const repairPrompt = `${userMessage}\n\nIMPORTANT: Return ONLY minified JSON with "explanation", "operationType", "changedNodeIds", and either "artboard" OR "nodeUpdates" — never include "updatedLayout" or the full layout.`;
    rawText = await generateWithRetry(
      genAI,
      modelName,
      systemPrompt,
      geminiHistory,
      repairPrompt
    );
    return parseAgentResponse(rawText, layout);
  }
}
