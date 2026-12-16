import { z } from 'zod';

export const submitStaffRequestSchema = z
  .object({
    fullName: z.string().trim().optional(),
    full_name: z.string().trim().optional(),
    email: z.string().trim().email('Please enter a valid email address.'),
    phone: z.string().trim().min(6, 'Phone number is required.'),
    reason: z.string().trim().max(500).optional()
  })
  .refine(data => Boolean((data.fullName || data.full_name || '').trim()), {
    message: 'Full name is required.'
  });

export const approveStaffRequestSchema = z.object({
  adminNotes: z.string().trim().max(500).optional().default(''),
  tempPassword: z.string().trim().min(8, 'Initial password must be at least 8 characters.')
});

export const rejectStaffRequestSchema = z.object({
  adminNotes: z.string().trim().max(500).optional().default('')
});
