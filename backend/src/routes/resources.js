import { Router } from 'express';
import * as resources from '../controllers/resources.js';
import { requireAuth } from '../middleware/auth.js';
import { acceptDocument } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { resourceSchema } from '../utils/schemas.js';

export const resourceRoutes = Router();

// Checks its own short-lived download token instead of the login.
resourceRoutes.get('/:id/file', resources.downloadFile);

resourceRoutes.use(requireAuth);
resourceRoutes.get('/', resources.listResources);
resourceRoutes.post(
  '/',
  acceptDocument,
  validateBody(resourceSchema),
  resources.addResource
);
resourceRoutes.post('/:id/download', resources.createDownload);
resourceRoutes.delete('/:id', resources.removeResource);
