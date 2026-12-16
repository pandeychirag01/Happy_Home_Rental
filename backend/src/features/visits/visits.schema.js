import { z } from 'zod';

export const upsertVisitSchema = z
  .object({
    id: z.string().trim().optional(),
    property_id: z.string().trim().optional().default(''),
    property_code: z.string().trim().optional().default(''),
    client_name: z.string().trim().min(1, 'Client name is required.'),
    visit_date: z.string().trim().optional().default(''),
    status: z.string().trim().optional().default('Scheduled')
  })
  .passthrough();
