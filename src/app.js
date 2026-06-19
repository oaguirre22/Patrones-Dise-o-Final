import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import webhookRouter from './routes/webhook.js';
import adminRouter   from './routes/admin.js';
import healthRouter  from './routes/health.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc:   ["'self'", 'cdn.jsdelivr.net', "'unsafe-inline'"],
        scriptSrc:  ["'self'", "'unsafe-inline'"],
        fontSrc:    ["'self'", 'cdn.jsdelivr.net'],
        imgSrc:     ["'self'", 'data:'],
      },
    },
  }));

  app.use(cookieParser(process.env.COOKIE_SECRET ?? 'dev-secret-change-me'));

  // Admin JSON endpoints necesitan express.json ANTES del router
  app.use('/api/admin', express.json());

  // Rutas
  app.use('/api', healthRouter);
  app.use('/api', webhookRouter);
  app.use('/api/admin', adminRouter);

  // Archivos estáticos del panel admin
  app.use(express.static(join(__dirname, '../public')));

  return app;
}

export default createApp();
