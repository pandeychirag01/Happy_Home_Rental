import { z } from 'zod';

export const upsertDealSchema = z
  .object({
    id: z.string().trim().optional(),
    client_id: z.string().trim().min(1, 'Select a client lead.'),
    property_code: z.string().trim().optional().default(''),
    owner_name: z.string().trim().optional().default(''),
    monthly_rent: z.union([z.number(), z.string(), z.null()]).optional(),
    brokerage_amount: z.union([z.number(), z.string(), z.null()]).optional(),
    status: z.string().trim().optional().default('Closed')
  })
  .passthrough();
