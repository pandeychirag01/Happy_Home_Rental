import { Router } from 'express';
import {
  listDealsHandler,
  getStaffPerformanceHandler,
  createOrUpdateDealHandler,
  deleteDealHandler
} from './deals.controller.js';
import { upsertDealSchema } from './deals.schema.js';
import { requireAdmin, requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listDealsHandler);
router.get('/staff-performance', getStaffPerformanceHandler);
router.post('/', validateBody(upsertDealSchema), createOrUpdateDealHandler);
router.put('/:id', requireAdmin, validateBody(upsertDealSchema), createOrUpdateDealHandler);
router.delete('/:id', requireAdmin, deleteDealHandler);

export default router;
