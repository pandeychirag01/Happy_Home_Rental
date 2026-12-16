import { Router } from 'express';
import {
  listVisitsHandler,
  createOrUpdateVisitHandler,
  deleteVisitHandler
} from './visits.controller.js';
import { upsertVisitSchema } from './visits.schema.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listVisitsHandler);
router.post('/', validateBody(upsertVisitSchema), createOrUpdateVisitHandler);
router.put('/:id', validateBody(upsertVisitSchema), createOrUpdateVisitHandler);
router.delete('/:id', deleteVisitHandler);

export default router;
