import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import type { Logger } from 'pino';
import { loadConfig, type Config } from './config';
import { createLogger, requestLogger } from './logger';
import { errorHandler, notFound, sendProblem } from './problem';

export type AppOptions = Partial<Config> & { logger?: Logger };

export function createApp(options: AppOptions = {}) {
  const config = { ...loadConfig(), ...options };
  const logger = options.logger ?? createLogger(config.logLevel);

  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, methods: ['GET', 'POST'] }));
  app.use(requestLogger(logger));
  app.use(
    rateLimit({
      ...config.rateLimit,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      handler: (_req, res) =>
        sendProblem(res, 429, 'Too Many Requests', { detail: 'Rate limit exceeded.' }),
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
