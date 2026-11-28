import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const findingSchema = z.object({
  category: z.string().min(1),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Info']),
  title: z.string().min(1),
  description: z.string().min(1),
  suggestion: z.string().min(1),
  lineHint: z.string().optional().default(''),
});

const codeReviewOutputSchema = z.object({
  qualityScore: z.number().min(0).max(100),
  summary: z.string().min(1),
  findings: z.array(findingSchema).default([]),
});

export async function reviewCodeWithAI({ language, code }) {
  const systemInstruction = `You are a Staff Application Security & Code Quality Reviewer.
Evaluate the code for readability, maintainability, performance, security weaknesses, and anti-patterns.
Return ONLY valid JSON matching:
{
  "qualityScore": 78,
  "summary": "Concise executive summary of code health",
  "findings": [
    {
      "category": "Security | Performance | Maintainability | Readability | Reliability",
      "severity": "Critical | High | Medium | Low | Info",
      "title": "Short finding title",
      "description": "What the issue is and why it matters",
      "suggestion": "Concrete improvement",
      "lineHint": "Function or line reference"
    }
  ]
}`;

  const prompt = `Language: ${language}

Code to Review:
${code}`;

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: prompt,
  });

  const parsed = codeReviewOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI code review failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }
  return parsed.data;
}
