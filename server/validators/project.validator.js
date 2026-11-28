import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(100),
  description: z.string().trim().max(1000).optional().default(''),
  language: z.string().trim().min(1, 'Programming language is required').max(40),
  repositoryUrl: z.string().trim().max(300).optional().default(''),
  status: z.enum(['active', 'archived']).optional().default('active'),
});

export const updateProjectSchema = createProjectSchema.partial();
