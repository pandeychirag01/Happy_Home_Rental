import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  loginHandler,
  getMeHandler,
  logoutHandler,
  changePasswordHandler
} from './auth.controller.js';
import { loginSchema, changePasswordSchema } from './auth.schema.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes and try again.'
  }
});

router.post('/login', loginLimiter, validateBody(loginSchema), loginHandler);
router.get('/me', requireAuth, getMeHandler);
router.post('/logout', logoutHandler);
router.post('/change-password', requireAuth, validateBody(changePasswordSchema), changePasswordHandler);

export default router;
