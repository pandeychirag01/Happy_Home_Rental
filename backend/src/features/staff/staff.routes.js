import { Router } from 'express';
import {
  listStaffHandler,
  addStaffHandler,
  editStaffHandler,
  deleteStaffHandler
} from './staff.controller.js';
import { upsertStaffSchema } from './staff.schema.js';
import { requireAdmin, requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listStaffHandler);
router.post('/', requireAdmin, validateBody(upsertStaffSchema), addStaffHandler);
router.put('/:id', requireAdmin, validateBody(upsertStaffSchema.partial()), editStaffHandler);
router.delete('/:id', requireAdmin, deleteStaffHandler);

export default router;
