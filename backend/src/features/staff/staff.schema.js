import { z } from 'zod';

export const upsertStaffSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(1, 'Staff name is required.').max(120),
  phone: z.string().trim().max(40).optional().default(''),
  role: z.string().trim().max(80).optional().default('Property Consultant'),
  target_amount: z.number().min(1).nullable().optional(),
  user_id: z.string().trim().nullable().optional()
});
