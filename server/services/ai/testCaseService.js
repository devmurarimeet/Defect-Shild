import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const testCaseItemSchema = z.object({
  category: z.enum(['positive', 'negative', 'boundary', 'edge']),
  title: z.string().min(1),
  description: z.string().min(1),
  input: z.string().min(1),
  expectedOutput: z.string().min(1),
  testCode: z.string().min(1),
});

const testGenOutputSchema = z.object({
  unitTestSuiteCode: z.string().min(1),
  cases: z.array(testCaseItemSchema).min(1),
});

export async function generateTestCasesWithAI({ language, framework, code }) {
  const systemInstruction = `You are a Senior QA Automation Engineer.
Generate thorough positive, negative, boundary, and edge test cases plus a clean unit test suite.
Return ONLY valid JSON matching:
{
  "unitTestSuiteCode": "Complete runnable unit test file",
  "cases": [
    {
      "category": "positive | negative | boundary | edge",
      "title": "Test case title",
      "description": "What is being verified",
      "input": "Input values or state",
      "expectedOutput": "Expected return value or behavior",
      "testCode": "Individual test snippet"
    }
  ]
}`;

  const prompt = `Language: ${language}
Testing Framework: ${framework}

Source Code Under Test:
${code}`;

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: prompt,
  });

  const parsed = testGenOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI test generation failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }
  return parsed.data;
}
