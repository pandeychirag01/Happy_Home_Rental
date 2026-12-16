import { Router } from 'express';
import {
  listUsersHandler,
  adminResetPasswordHandler,
  updateUserStatusHandler,
  deleteUserAccountHandler
} from './users.controller.js';
import { adminResetPasswordSchema, updateUserStatusSchema } from './users.schema.js';
import { requireAdmin } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAdmin);

router.get('/', listUsersHandler);
router.post('/:id/reset-password', validateBody(adminResetPasswordSchema), adminResetPasswordHandler);
router.patch('/:id/status', validateBody(updateUserStatusSchema), updateUserStatusHandler);
router.delete('/:id', deleteUserAccountHandler);

export default router;
