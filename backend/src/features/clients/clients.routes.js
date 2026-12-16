import { Router } from 'express';
import {
  listClientsHandler,
  getClientByIdHandler,
  getClientMatchesHandler,
  createOrUpdateClientHandler,
  deleteClientHandler
} from './clients.controller.js';
import { upsertClientSchema } from './clients.schema.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listClientsHandler);
router.get('/:id', getClientByIdHandler);
router.get('/:id/matches', getClientMatchesHandler);
router.post('/', validateBody(upsertClientSchema), createOrUpdateClientHandler);
router.put('/:id', validateBody(upsertClientSchema), createOrUpdateClientHandler);
router.delete('/:id', deleteClientHandler);

export default router;
