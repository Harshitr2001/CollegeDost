import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);
adminRoutes.get('/reports', admin.listReports);
adminRoutes.delete('/reports/:id', admin.dismissReport);
adminRoutes.get('/users', admin.searchUsers);
adminRoutes.delete('/users/:id', admin.deleteUser);
