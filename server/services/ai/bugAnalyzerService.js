import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const bugAnalysisOutputSchema = z.object({
  errorClassification: z.string().min(1),
  errorCategory: z.string().min(1),
  rootCause: z.string().min(1),
  explanation: z.string().min(1),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']),
  affectedCode: z.string().default(''),
  suggestedSolution: z.string().min(1),
  correctedCode: z.string().default(''),
  preventionRecommendations: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(100).default(85),
});

export async function analyzeBugWithAI(input) {
  const systemInstruction = `You are a Principal Software Debugging Engineer for Defect Shield.
Analyze the provided software error, stack trace, and code.
Return ONLY valid JSON matching this exact structure:
{
  "errorClassification": "Specific exception or defect type (e.g., NullPointerException / Async Race Condition)",
  "errorCategory": "Short category (e.g., Runtime TypeError, Auth, Database, Concurrency, Memory, Network)",
  "rootCause": "Concise technical root cause",
  "explanation": "Clear step-by-step explanation of why this occurs",
  "severity": "Critical | High | Medium | Low",
  "affectedCode": "The problematic snippet or symbol",
  "suggestedSolution": "Actionable remediation steps",
  "correctedCode": "Clean, corrected code snippet (never fabricate unrelated code)",
  "preventionRecommendations": ["tip 1", "tip 2"],
  "confidence": 85
}`;

  const prompt = `Language: ${input.language}
Error Title: ${input.errorTitle}
Error Message: ${input.errorMessage}
Stack Trace:
${input.stackTrace || 'N/A'}

Source Code:
${input.sourceCode || 'N/A'}

Expected Behavior: ${input.expectedBehavior || 'N/A'}
Actual Behavior: ${input.actualBehavior || 'N/A'}`;

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: prompt,
  });

  const parsed = bugAnalysisOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI bug analysis failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }
  return parsed.data;
}
