import { z } from 'zod';

export const analyzeBugSchema = z.object({
  projectId: z.string().trim().nullable().optional(),
  language: z.string().trim().min(1, 'Language is required').max(40),
  errorTitle: z.string().trim().min(2, 'Error title is required').max(200),
  errorMessage: z.string().trim().min(2, 'Error message is required').max(6000),
  stackTrace: z.string().max(15000).optional().default(''),
  sourceCode: z.string().max(25000).optional().default(''),
  expectedBehavior: z.string().max(2000).optional().default(''),
  actualBehavior: z.string().max(2000).optional().default(''),
});

export const fixCodeSchema = z.object({
  projectId: z.string().trim().nullable().optional(),
  language: z.string().trim().min(1, 'Language is required').max(40),
  code: z.string().min(5, 'Source code is required').max(30000),
  errorContext: z.string().max(4000).optional().default(''),
});

export const reviewCodeSchema = z.object({
  projectId: z.string().trim().nullable().optional(),
  language: z.string().trim().min(1, 'Language is required').max(40),
  code: z.string().min(5, 'Source code is required').max(30000),
});

export const generateTestsSchema = z.object({
  projectId: z.string().trim().nullable().optional(),
  bugId: z.string().trim().nullable().optional(),
  language: z.string().trim().min(1, 'Language is required').max(40),
  framework: z.string().trim().min(1).max(40).optional().default('Vitest / Jest'),
  code: z.string().min(5, 'Source code is required').max(30000),
});

export const createConversationSchema = z.object({
  title: z.string().trim().min(2).max(140).optional().default('Debugging Session'),
  projectId: z.string().trim().nullable().optional(),
  bugId: z.string().trim().nullable().optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(8000),
});
