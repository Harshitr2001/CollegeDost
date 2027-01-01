import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { handleError, handleNotFound } from './middleware/errors.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { collegeRoutes } from './routes/colleges.js';
import { postRoutes } from './routes/posts.js';
import { resourceRoutes } from './routes/resources.js';
import { userRoutes } from './routes/users.js';
import { localPublicDirectory } from './services/storage.js';

export const createApp = () => {
  const app = express();

  if (config.isProduction) app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.frontendUrl }));
  app.use(express.json({ limit: '100kb' }));

  if (config.storage.mode === 'local') {
    app.use('/uploads', express.static(localPublicDirectory));
  }

  app.use('/api/auth', authRoutes);
  app.use('/api/colleges', collegeRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/resources', resourceRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(handleNotFound);
  app.use(handleError);

  return app;
};
