import { z } from 'zod';

export const upsertAgentSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(1, 'Agent name is required.').max(120),
  phone: z.string().trim().max(40).optional().default(''),
  agency: z.string().trim().max(150).optional().default(''),
  commission_terms: z.string().trim().max(250).optional().default(''),
  notes: z.string().trim().max(1000).optional().default('')
});
