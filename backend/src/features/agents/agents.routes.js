import { Router } from 'express';
import {
  listAgentsHandler,
  addAgentHandler,
  editAgentHandler,
  deleteAgentHandler
} from './agents.controller.js';
import { upsertAgentSchema } from './agents.schema.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAgentsHandler);
router.post('/', validateBody(upsertAgentSchema), addAgentHandler);
router.put('/:id', validateBody(upsertAgentSchema.partial()), editAgentHandler);
router.delete('/:id', deleteAgentHandler);

export default router;
