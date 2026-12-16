import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import agentsRoutes from './features/agents/agents.routes.js';
import authRoutes from './features/auth/auth.routes.js';
import clientsRoutes from './features/clients/clients.routes.js';
import dealsRoutes from './features/deals/deals.routes.js';
import locationsRoutes from './features/locations/locations.routes.js';
import mediaRoutes from './features/media/media.routes.js';
import propertiesRoutes from './features/properties/properties.routes.js';
import settingsRoutes from './features/settings/settings.routes.js';
import shareHistoryRoutes from './features/share-history/shareHistory.routes.js';
import staffRequestsRoutes from './features/staff-requests/staffRequests.routes.js';
import staffRoutes from './features/staff/staff.routes.js';
import usersRoutes from './features/users/users.routes.js';
import visitsRoutes from './features/visits/visits.routes.js';
import workflowRoutes from './features/workflow/workflow.routes.js';
import { errorHandler } from './shared/middleware/error.middleware.js';
import { optionalAuth } from './shared/middleware/auth.middleware.js';
import { withDatabaseUserContext } from './shared/database/db.js';

const app = express();
const frontendBuildDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../frontend/dist'
);
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : origin;
      if (!normalizedOrigin || env.CORS_ORIGINS.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Blocked origin: ${origin} (allowed: ${env.CORS_ORIGINS.join(', ')})`);
      const err = new Error('Origin not allowed by CORS');
      err.status = 403;
      return callback(err);
    },
    credentials: true
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(optionalAuth);
app.use((req, _res, next) => {
  withDatabaseUserContext(req.user, next);
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/staff-requests', staffRequestsRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/visits', visitsRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/agents', agentsRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/share-history', shareHistoryRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/workflow', workflowRoutes);
app.use('/api', settingsRoutes);

if (env.IS_PROD) {
  app.use(express.static(frontendBuildDir));
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path === '/api' ||
      req.path.startsWith('/api/')
    ) {
      return next();
    }
    res.sendFile(path.join(frontendBuildDir, 'index.html'), err => {
      if (err) next(err);
    });
  });
}

app.use(errorHandler);

export default app;
