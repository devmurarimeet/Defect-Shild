import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const screenshotOutputSchema = z.object({
  extractedError: z.string().min(1),
  detectedEnvironment: z.string().default('Unknown'),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']),
  explanation: z.string().min(1),
  rootCause: z.string().min(1),
  suggestedSolution: z.string().min(1),
  preventionTips: z.array(z.string()).default([]),
});

export async function analyzeScreenshotWithAI({ buffer, mimeType, notes = '' }) {
  const systemInstruction = `You are a Senior Debugging Engineer analyzing an error screenshot.
Extract the visible error text, identify the environment/stack, explain the root cause, and suggest a fix.
Return ONLY valid JSON matching:
{
  "extractedError": "Exact error text visible in screenshot",
  "detectedEnvironment": "e.g., Node.js, Chrome DevTools, React, Python",
  "severity": "Critical | High | Medium | Low",
  "explanation": "Plain-language explanation of the error",
  "rootCause": "Likely root cause",
  "suggestedSolution": "Step-by-step fix",
  "preventionTips": ["tip 1", "tip 2"]
}`;

  const base64Data = buffer.toString('base64');

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      {
        text: `Analyze this software error screenshot. Additional developer context: ${notes || 'None provided.'}`,
      },
    ],
  });

  const parsed = screenshotOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI screenshot analysis failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }
  return parsed.data;
}
