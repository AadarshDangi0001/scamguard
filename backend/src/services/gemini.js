import { httpError } from '../utils/httpError.js';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const hasKey = () => Boolean(process.env.GEMINI_API_KEY) && !process.env.GEMINI_API_KEY.startsWith('your_');

export function geminiStatus() {
  return {
    configured: hasKey(),
    model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  };
}

/**
 * Calls Gemini and returns parsed JSON that follows `schema`.
 * parts: Gemini content parts, e.g. [{ text }, { inlineData: { mimeType, data } }]
 */
export async function generateJSON({ system, parts, schema }) {
  const key = process.env.GEMINI_API_KEY;
  if (!hasKey()) throw httpError(500, 'GEMINI_API_KEY is missing. Add it to backend/.env and restart the server.');
  const { model } = geminiStatus();

  // Gemini sometimes answers 503 "high demand" or 429 for a few seconds: retry with backoff
  let res;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await callOnce();
    if (![429, 500, 503].includes(res.status) || attempt === 2) break;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }

  async function callOnce() {
    try {
      return await fetchGemini();
    } catch (e) {
      throw httpError(504, e.name === 'TimeoutError' ? 'Gemini took too long to respond' : 'Could not reach Gemini');
    }
  }

  function fetchGemini() {
    return fetch(`${API_BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      }),
    });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Gemini request failed (${res.status})`;
    const busy = res.status === 503 || res.status === 429;
    throw httpError(busy ? 503 : 502, busy ? 'Gemini is busy right now. Please try again in a few seconds.' : `Gemini: ${msg}`);
  }

  const candidate = data?.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) {
    const reason = candidate?.finishReason || data?.promptFeedback?.blockReason || 'unknown';
    throw httpError(502, `Gemini returned no answer (reason: ${reason})`);
  }
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw httpError(502, 'Gemini returned an unreadable answer, please try again');
  }
}

const FLAG = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    detail: { type: 'STRING' },
    severity: { type: 'STRING', enum: ['low', 'medium', 'high'] },
  },
  required: ['title', 'detail', 'severity'],
};

export const PROFILE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    riskScore: { type: 'INTEGER', description: '0-100 overall probability the profile is fake or a scam' },
    aiImageLikelihood: { type: 'INTEGER', description: '0-100, -1 if no image was given' },
    stolenImageLikelihood: { type: 'INTEGER', description: '0-100 chance it is a stock/celebrity/model photo, -1 if no image' },
    contentRisk: { type: 'INTEGER', description: '0-100 risk from bio/caption text, -1 if no text was given' },
    imageType: { type: 'STRING' },
    imageFindings: { type: 'ARRAY', items: { type: 'STRING' } },
    scamCategory: {
      type: 'STRING',
      enum: ['none', 'romance', 'investment_crypto', 'impersonation', 'giveaway_lottery', 'job_offer', 'phishing', 'bot_spam', 'other'],
    },
    summary: { type: 'STRING' },
    redFlags: { type: 'ARRAY', items: FLAG },
    greenFlags: { type: 'ARRAY', items: { type: 'STRING' } },
    recommendations: { type: 'ARRAY', items: { type: 'STRING' } },
    confidence: { type: 'INTEGER', description: '0-100 how confident you are in this assessment' },
  },
  required: [
    'riskScore', 'aiImageLikelihood', 'stolenImageLikelihood', 'contentRisk', 'imageType', 'imageFindings',
    'scamCategory', 'summary', 'redFlags', 'greenFlags', 'recommendations', 'confidence',
  ],
};

export const MESSAGE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    riskScore: { type: 'INTEGER' },
    scamCategory: PROFILE_SCHEMA.properties.scamCategory,
    summary: { type: 'STRING' },
    redFlags: { type: 'ARRAY', items: FLAG },
    tactics: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Manipulation tactics used, e.g. urgency, authority' },
    recommendations: { type: 'ARRAY', items: { type: 'STRING' } },
    suggestedReply: { type: 'STRING', description: 'A short safe reply, or empty if the user should not reply' },
    confidence: { type: 'INTEGER' },
  },
  required: ['riskScore', 'scamCategory', 'summary', 'redFlags', 'tactics', 'recommendations', 'suggestedReply', 'confidence'],
};
