import { z } from 'zod';

export const upsertClientSchema = z
  .object({
    id: z.string().trim().optional(),
    name: z.string().trim().min(1, 'Client name is required.'),
    phone: z.string().trim().optional().default(''),
    email: z.string().trim().optional().default(''),
    category: z.string().trim().optional().default('Family'),
    budget_max: z.union([z.number(), z.string(), z.null()]).optional(),
    bhk_required: z.string().trim().optional().default(''),
    status: z.string().trim().optional().default('Active Lead')
  })
  .passthrough();
