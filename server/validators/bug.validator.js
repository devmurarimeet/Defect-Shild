import { z } from 'zod';
import { BUG_SEVERITIES, BUG_STATUSES } from '../models/Bug.js';

export const createBugSchema = z.object({
  project: z.string().trim().min(1, 'Project ID is required'),
  title: z.string().trim().min(3, 'Bug title must be at least 3 characters').max(160),
  description: z.string().trim().max(4000).optional().default(''),
  errorMessage: z.string().trim().max(4000).optional().default(''),
  stackTrace: z.string().max(15000).optional().default(''),
  codeSnippet: z.string().max(20000).optional().default(''),
  language: z.string().trim().max(40).optional().default('JavaScript'),
  severity: z.enum(BUG_SEVERITIES).optional().default('Medium'),
  status: z.enum(BUG_STATUSES).optional().default('Open'),
  aiAnalysis: z.string().trim().nullable().optional(),
});

export const updateBugSchema = createBugSchema.partial();
