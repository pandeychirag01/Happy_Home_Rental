import { z } from 'zod';

export const upsertPropertySchema = z
  .object({
    id: z.string().trim().optional(),
    property_code: z.string().trim().max(64).optional(),
    status: z.string().trim().min(1).default('Available for Rent'),
    property_type: z.string().trim().min(1).default('Flat / Apartment'),
    bhk: z.string().trim().optional().default(''),
    locality: z.string().trim().optional().default(''),
    location: z.string().trim().optional().default(''),
    monthly_rent: z.union([z.number(), z.string(), z.null()]).optional(),
    deposit: z.union([z.number(), z.string(), z.null()]).optional(),
    maintenance: z.union([z.number(), z.string(), z.null()]).optional()
  })
  .passthrough()
  .refine(data => Boolean((data.location || '').trim() || (data.locality || '').trim()), {
    message: 'Property locality or location is required.'
  });

export const updatePropertyStatusSchema = z.object({
  status: z.string().trim().min(1, 'Status is required.')
});
