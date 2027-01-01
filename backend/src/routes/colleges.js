import { Router } from 'express';
import * as colleges from '../controllers/colleges.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { collegeSchema } from '../utils/schemas.js';

export const collegeRoutes = Router();

// Open to visitors, because the signup form needs the list.
collegeRoutes.get('/', colleges.listColleges);
collegeRoutes.post(
  '/',
  requireAuth,
  requireAdmin,
  validateBody(collegeSchema),
  colleges.addCollege
);
