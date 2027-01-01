import { Router } from 'express';
import * as users from '../controllers/users.js';
import { requireAuth } from '../middleware/auth.js';

export const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get('/', users.searchUsers);
userRoutes.get('/:id', users.getProfile);
userRoutes.route('/:id/follow').put(users.follow).delete(users.unfollow);
userRoutes.route('/:id/block').put(users.block).delete(users.unblock);
