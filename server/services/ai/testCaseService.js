import { z } from 'zod';
import { generateStructuredContent } from './geminiClient.js';
import { AppError } from '../../utils/AppError.js';

const toStringValue = (val) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
};

const normalizeCategory = (val) => {
  const s = String(val || 'positive').toLowerCase().trim();
  if (s.includes('neg')) return 'negative';
  if (s.includes('bound')) return 'boundary';
  if (s.includes('edge')) return 'edge';
  return 'positive';
};

const testCaseItemSchema = z.object({
  category: z.preprocess(normalizeCategory, z.enum(['positive', 'negative', 'boundary', 'edge'])),
  title: z.preprocess(toStringValue, z.string().min(1)),
  description: z.preprocess(toStringValue, z.string().min(1)),
  input: z.preprocess(toStringValue, z.string().min(1)),
  expectedOutput: z.preprocess(toStringValue, z.string().min(1)),
  actualResult: z.preprocess(toStringValue, z.string().default('')),
  defectDetected: z.preprocess((v) => Boolean(v), z.boolean().default(false)),
  ambiguityNote: z.preprocess(toStringValue, z.string().default('')),
  testCode: z.preprocess(toStringValue, z.string().min(1)),
});

const testGenOutputSchema = z.object({
  unitTestSuiteCode: z.preprocess(toStringValue, z.string().min(1)),
  cases: z.array(testCaseItemSchema).min(1),
});

export async function generateTestCasesWithAI({ language, framework, code }) {
  const systemInstruction = `You are a Senior QA Automation Engineer and AI Testing Architect.
Your job is to generate specification-based test cases (positive, negative, boundary, and edge) that EXPOSE defects in the submitted code.

CRITICAL RULES:
1. Determine the INTENDED behavior from function names, parameter names, comments, docstrings, and domain rules (for example, a discount reduces a cart total; validation rejects invalid inputs).
2. Independently calculate "expectedOutput" from the INTENDED specification. NEVER copy the buggy implementation's output as "expectedOutput".
3. Independently trace what the submitted code ACTUALLY returns and put that in "actualResult".
4. If the submitted code's behavior differs from the intended specification, set "defectDetected": true, and write assertions in "testCode" and "unitTestSuiteCode" against the CORRECT "expectedOutput" so the test FAILS against the buggy code and exposes the defect.
5. Do NOT assume every test passes. Do NOT modify the submitted source code.
6. If intended behavior is genuinely unclear, explain the ambiguity in "ambiguityNote" instead of inventing an arbitrary expectation.
7. All text fields ("input", "expectedOutput", "actualResult", "ambiguityNote", "testCode", "unitTestSuiteCode") MUST be strings.

Return ONLY valid JSON matching:
{
  "unitTestSuiteCode": "Complete runnable unit test file asserting intended expected outputs",
  "cases": [
    {
      "category": "positive | negative | boundary | edge",
      "title": "Test case title",
      "description": "What intended behavior is being verified",
      "input": "Input values as a string",
      "expectedOutput": "Correct intended output calculated independently",
      "actualResult": "What the submitted code currently returns for this input",
      "defectDetected": true,
      "ambiguityNote": "",
      "testCode": "Assertion expecting expectedOutput (e.g., expect(fn(input)).toBe(expectedOutput);)"
    }
  ]
}`;

  const prompt = `Language: ${language}
Testing Framework: ${framework}

Source Code Under Test (do not modify, evaluate intended vs actual behavior):
${code}`;

  const raw = await generateStructuredContent({
    systemInstruction,
    contents: prompt,
  });

  const parsed = testGenOutputSchema.safeParse(raw);
  if (!parsed.success) {
    throw new AppError('AI test generation failed output schema validation.', 502, 'AI_SCHEMA_MISMATCH');
  }

  // Never mark unexecuted tests as Passed
  return {
    executionStatus: 'Generated Tests – Not Executed',
    unitTestSuiteCode: parsed.data.unitTestSuiteCode,
    cases: parsed.data.cases.map((tc) => ({
      ...tc,
      status: 'Not Executed',
    })),
  };
}
