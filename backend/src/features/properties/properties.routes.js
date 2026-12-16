import { Router } from 'express';
import {
  listPropertiesHandler,
  getPublicGalleryPropertyHandler,
  getPropertyByIdHandler,
  createOrUpdatePropertyHandler,
  updatePropertyStatusHandler,
  deletePropertyHandler
} from './properties.controller.js';
import { upsertPropertySchema, updatePropertyStatusSchema } from './properties.schema.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

// Public showcase route for ClientGalleryView (strictly strips owner/broker private contacts & notes)
router.get('/gallery/:code', getPublicGalleryPropertyHandler);

// Protected staff/admin routes
router.use(requireAuth);

router.get('/', listPropertiesHandler);
router.get('/:id', getPropertyByIdHandler);
router.post('/', validateBody(upsertPropertySchema), createOrUpdatePropertyHandler);
router.put('/:id', validateBody(upsertPropertySchema), createOrUpdatePropertyHandler);
router.patch('/:id/status', validateBody(updatePropertyStatusSchema), updatePropertyStatusHandler);
router.delete('/:id', deletePropertyHandler);

export default router;
