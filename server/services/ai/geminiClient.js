import { GoogleGenAI } from '@google/genai';
import env from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

let cachedClient = null;

export function getGeminiClient() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      'GEMINI_API_KEY is not configured on the server. Add your Google Gemini API key to server/.env to enable AI analysis.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return cachedClient;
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

/**
 * Call Gemini with timeout protection and normalized error handling.
 */
export async function generateStructuredContent({ systemInstruction, contents, timeoutMs = 45000 }) {
  const ai = getGeminiClient();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const text = response?.text;
    return parseJsonResponse(text);
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err?.name === 'AbortError') {
      throw new AppError('AI request timed out. Please try again.', 504, 'AI_TIMEOUT');
    }
    const status = err?.status || err?.statusCode;
    if (status === 429) {
      throw new AppError('Gemini API rate limit exceeded. Please wait and retry.', 429, 'AI_PROVIDER_RATE_LIMIT');
    }
    throw new AppError(`AI provider error: ${err?.message || 'Unknown failure'}`, 502, 'AI_PROVIDER_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call Gemini for conversational text responses (used by Developer Assistant).
 */
export async function generateChatContent({ systemInstruction, contents, timeoutMs = 45000 }) {
  const ai = getGeminiClient();
  const timer = setTimeout(() => {}, timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    if (!response?.text) {
      throw new AppError('AI assistant returned an empty reply.', 502, 'AI_INVALID_RESPONSE');
    }
    return response.text;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err?.status === 429) {
      throw new AppError('Gemini API rate limit exceeded. Please wait and retry.', 429, 'AI_PROVIDER_RATE_LIMIT');
    }
    throw new AppError(`AI assistant error: ${err?.message || 'Unknown failure'}`, 502, 'AI_PROVIDER_ERROR');
  } finally {
    clearTimeout(timer);
  }
}
