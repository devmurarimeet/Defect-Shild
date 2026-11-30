import env from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function assertApiKey() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      'GEMINI_API_KEY is not configured on the server. Add your Google Gemini API key to server/.env to enable AI analysis.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }
}

/**
 * Normalize string, part-array, or Content-array into Gemini REST `contents` format.
 */
function normalizeContents(contents) {
  if (typeof contents === 'string') {
    return [{ role: 'user', parts: [{ text: contents }] }];
  }
  if (Array.isArray(contents)) {
    if (contents.length > 0 && contents[0]?.parts) {
      return contents;
    }
    return [{ role: 'user', parts: contents }];
  }
  return [{ role: 'user', parts: [{ text: String(contents || '') }] }];
}

function formatProviderError(status, bodyText) {
  try {
    const parsed = JSON.parse(bodyText);
    const msg = parsed?.error?.message || bodyText;
    if (status === 401 || msg.includes('API key not valid')) {
      return 'Gemini API key is invalid or unauthorized. Verify GEMINI_API_KEY in server/.env.';
    }
    return msg;
  } catch {
    return bodyText || `HTTP ${status}`;
  }
}

/**
 * Extract and parse JSON from Gemini response text, stripping accidental markdown fences.
 */
export function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new AppError('AI provider returned an empty response.', 502, 'AI_INVALID_RESPONSE');
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError('AI response could not be parsed as structured JSON.', 502, 'AI_PARSE_ERROR');
  }
}

async function callGeminiRest({ systemInstruction, contents, generationConfig, timeoutMs = 45000 }) {
  assertApiKey();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${GEMINI_API_BASE}/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        ...(systemInstruction
          ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
          : {}),
        contents: normalizeContents(contents),
        generationConfig,
      }),
      signal: controller.signal,
    });

    const bodyText = await response.text();
    if (!response.ok) {
      if (response.status === 429) {
        throw new AppError('Gemini API rate limit exceeded. Please wait and retry.', 429, 'AI_PROVIDER_RATE_LIMIT');
      }
      throw new AppError(
        `AI provider error: ${formatProviderError(response.status, bodyText)}`,
        502,
        'AI_PROVIDER_ERROR'
      );
    }

    const data = JSON.parse(bodyText);
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) {
      throw new AppError('AI provider returned an empty response.', 502, 'AI_INVALID_RESPONSE');
    }
    return text;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err?.name === 'AbortError') {
      throw new AppError('AI request timed out. Please try again.', 504, 'AI_TIMEOUT');
    }
    throw new AppError(`AI provider error: ${err?.message || 'Unknown failure'}`, 502, 'AI_PROVIDER_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call Gemini with timeout protection and normalized structured JSON output.
 */
export async function generateStructuredContent({ systemInstruction, contents, timeoutMs = 45000 }) {
  const text = await callGeminiRest({
    systemInstruction,
    contents,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
    timeoutMs,
  });
  return parseJsonResponse(text);
}

/**
 * Call Gemini for conversational text responses (used by Developer Assistant).
 */
export async function generateChatContent({ systemInstruction, contents, timeoutMs = 45000 }) {
  return callGeminiRest({
    systemInstruction,
    contents,
    generationConfig: {
      temperature: 0.3,
    },
    timeoutMs,
  });
}
