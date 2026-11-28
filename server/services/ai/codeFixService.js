import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const codeFixOutputSchema = z.object({
  detectedLanguage: z.string().min(1),
  correctedCode: z.string().min(1),
  explanation: z.string().min(1),
  changesSummary: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(100).default(85),
});

export async function generateCodeFixWithAI({ language, code, errorContext }) {
  const systemInstruction = `You are a Senior Software Engineer specializing in safe defect remediation.
Fix the provided code based on the error context without altering unrelated behavior.
Return ONLY valid JSON matching:
{
  "detectedLanguage": "Language name",
  "correctedCode": "Full corrected code",
  "explanation": "Clear explanation of what was fixed and why",
  "changesSummary": ["change 1", "change 2"],
  "confidence": 85
}`;

  const prompt = `Language: ${language}
Error Context: ${errorContext || 'General bug fix and safety hardening'}

Original Code:
${code}`;

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: prompt,
  });

  const parsed = codeFixOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI code fix failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }
  return parsed.data;
}
