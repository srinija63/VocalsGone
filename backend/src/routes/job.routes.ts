import { Router } from 'express';
import path from 'node:path';
import { config } from '../config/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { jobService } from '../services/job.service.js';
import type { JobStatusResponse } from '../types/index.js';

export const jobRouter = Router();

function mediaUrl(jobId: string, filename: string): string {
  const path = `/media/${jobId}/${filename}`;
  const base = config.publicBaseUrl.replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}

jobRouter.get('/:jobId', (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = jobService.get(jobId);

    if (!job) {
      throw new AppError(404, 'Job not found');
    }

    if (job.status === 'failed') {
      const response: JobStatusResponse = {
        status: 'failed',
        error: job.error ?? 'Processing failed',
      };
      res.json(response);
      return;
    }

    if (job.status === 'completed' && job.vocalsPath && job.instrumentalPath) {
      const response: JobStatusResponse = {
        status: 'completed',
        vocalsUrl: mediaUrl(jobId, 'vocals.wav'),
        instrumentalUrl: mediaUrl(jobId, 'instrumental.wav'),
      };
      res.json(response);
      return;
    }

    const response: JobStatusResponse = {
      status: job.status === 'pending' ? 'pending' : 'processing',
    };
    res.json(response);
  } catch (err) {
    next(err);
  }
});

jobRouter.get('/:jobId/files/:filename', (req, res, next) => {
  try {
    const { jobId, filename } = req.params;
    if (!['vocals.wav', 'instrumental.wav'].includes(filename)) {
      throw new AppError(400, 'Invalid filename');
    }
    const filePath = path.join(config.outputDir, jobId, filename);
    res.sendFile(filePath, (err) => {
      if (err) next(new AppError(404, 'File not found'));
    });
  } catch (err) {
    next(err);
  }
});
