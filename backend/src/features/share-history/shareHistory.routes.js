import { Router } from 'express';
import {
  listShareHistoryHandler,
  addShareHistoryHandler
} from './shareHistory.controller.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listShareHistoryHandler);
router.post('/', addShareHistoryHandler);

export default router;
