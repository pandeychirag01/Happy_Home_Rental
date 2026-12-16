import { z } from 'zod';

export const locationNameSchema = z.object({
  name: z.string().trim().min(1, 'Location name is required.').max(120)
});

export const editLocationSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  active: z.boolean().optional()
});
