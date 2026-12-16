import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  listStaffRequestsHandler,
  submitStaffRequestHandler,
  approveStaffRequestHandler,
  rejectStaffRequestHandler
} from './staffRequests.controller.js';
import {
  submitStaffRequestSchema,
  approveStaffRequestSchema,
  rejectStaffRequestSchema
} from './staffRequests.schema.js';
import { requireAdmin } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

const requestSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many account requests submitted. Please try again later.'
  }
});

// Public route: Anyone can submit a staff account request
router.post('/', requestSubmitLimiter, validateBody(submitStaffRequestSchema), submitStaffRequestHandler);

// Admin-only routes: viewing, approving, and rejecting staff requests
router.get('/', requireAdmin, listStaffRequestsHandler);
router.post('/:id/approve', requireAdmin, validateBody(approveStaffRequestSchema), approveStaffRequestHandler);
router.post('/:id/reject', requireAdmin, validateBody(rejectStaffRequestSchema), rejectStaffRequestHandler);

export default router;
