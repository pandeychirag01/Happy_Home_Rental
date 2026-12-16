import { z } from 'zod';

export const adminResetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Temporary password must be at least 8 characters.')
});

export const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'inactive'])
});
