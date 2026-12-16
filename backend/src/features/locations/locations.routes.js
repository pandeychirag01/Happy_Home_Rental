import { Router } from 'express';
import {
  listLocationsHandler,
  addLocationHandler,
  editLocationHandler,
  deleteLocationHandler,
  listLocationRequestsHandler,
  submitLocationRequestHandler,
  approveLocationRequestHandler,
  rejectLocationRequestHandler
} from './locations.controller.js';
import { locationNameSchema, editLocationSchema } from './locations.schema.js';
import { requireAdmin, requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', listLocationsHandler);

// Staff can view and submit location requests; Admin approves/rejects
router.get('/requests', listLocationRequestsHandler);
router.post('/requests', validateBody(locationNameSchema), submitLocationRequestHandler);
router.post('/requests/:id/approve', requireAdmin, approveLocationRequestHandler);
router.post('/requests/:id/reject', requireAdmin, rejectLocationRequestHandler);

// Admin-only direct location management
router.post('/', requireAdmin, validateBody(locationNameSchema), addLocationHandler);
router.put('/:id', requireAdmin, validateBody(editLocationSchema), editLocationHandler);
router.delete('/:id', requireAdmin, deleteLocationHandler);

export default router;
