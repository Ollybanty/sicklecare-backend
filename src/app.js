import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import docsRoutes from './routes/docsRoutes.js';

const app = express();

// Behind a host's proxy, this makes req.ip the user's real IP, so rate limits work per user
app.set('trust proxy', env.trustProxy);

// First, so even requests that fail later (e.g. bad JSON) are logged
app.use(logger);

app.use(helmet());

// Browsers: only the listed frontend addresses. Requests with no origin (Postman, mobile) are allowed.
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
      console.warn(`CORS blocked: ${origin} (add it to CORS_ORIGINS to allow it)`);
      return callback(null, false);
    },
  }),
);

// 1 MB leaves room for a large POST /sync. Everything else is far smaller.
app.use(express.json({ limit: '1mb' }));

app.use('/api/v1', routes);

// Swagger docs behind a login. Off unless DOCS_USERNAME and DOCS_PASSWORD are set.
if (env.docsUsername && env.docsPassword) app.use('/api/docs', docsRoutes);

// These two must stay last
app.use(notFound);
app.use(errorHandler);

export default app;
