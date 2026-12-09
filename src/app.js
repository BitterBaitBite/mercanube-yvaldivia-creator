import express from 'express';
import { readdirSync } from 'node:fs';
import { createDb } from './db.js';
import { logger } from './lib/logger.js';

export async function createApp({ db = createDb() } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  // Cada fichero de src/routes registra sus propias rutas
  const routesDir = new URL('./routes/', import.meta.url);
  for (const file of readdirSync(routesDir).filter((name) => name.endsWith('.js')).sort()) {
    const { default: register } = await import(new URL(file, routesDir));
    register(app, { db });
  }

  app.use((error, req, res, next) => {
    logger.error('Error no controlado', { path: req.path, error: error.message });
    res.status(error.status ?? 500).json({ error: 'Error interno' });
  });

  return app;
}
