import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { sensitiveLimit } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import * as schemas from '../utils/schemas.js';

export const authRoutes = Router();

authRoutes.get('/me', requireAuth, auth.getAccount);

authRoutes.use(sensitiveLimit);
authRoutes.post('/signup', validateBody(schemas.signupSchema), auth.signup);
authRoutes.post(
  '/verify-email',
  validateBody(schemas.tokenSchema),
  auth.verifyEmail
);
authRoutes.post('/login', validateBody(schemas.loginSchema), auth.login);
authRoutes.post(
  '/forgot-password',
  validateBody(schemas.emailSchema),
  auth.forgotPassword
);
authRoutes.post(
  '/reset-password',
  validateBody(schemas.resetPasswordSchema),
  auth.resetPassword
);
