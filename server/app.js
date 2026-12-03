// Express app factory. Kept separate from the listener so the tests can start
// the app on an ephemeral port with an in-memory database.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(here, '..', 'dist');

export function createApp(db) {
  const app = express();
  app.locals.db = db;

  app.use(cors());
  app.use(express.json({ limit: '200kb' }));

  app.use('/api', apiRoutes);

  // When the frontend has been built, serve it from the same origin so one
  // process runs the whole app.
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir));
    app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(distDir, 'index.html')));
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
