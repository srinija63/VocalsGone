import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { config } from './config/index.js';
import { errorHandler } from './middleware/error.middleware.js';
import { exportRouter } from './routes/export.routes.js';
import { jobRouter } from './routes/job.routes.js';
import { uploadRouter } from './routes/upload.routes.js';
import { ensureDir } from './utils/fs.util.js';
import { logger } from './utils/logger.js';

async function bootstrap(): Promise<void> {
  await ensureDir(config.uploadDir);
  await ensureDir(config.outputDir);
  await ensureDir(config.tempDir);

  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/upload', uploadRouter);
  app.use('/api/jobs', jobRouter);
  app.use('/api/export', exportRouter);

  app.use(
    '/media',
    express.static(config.outputDir, {
      setHeaders: (res) => {
        res.set('Accept-Ranges', 'bytes');
      },
    })
  );

  app.use(errorHandler);

  app.listen(config.port, config.host, () => {
    logger.info(`Server listening on http://${config.host}:${config.port}`);
    logger.info(`Media served from ${path.resolve(config.outputDir)}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', { err });
  process.exit(1);
});
