import { Router } from 'express';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { ffmpegService } from '../services/ffmpeg.service.js';
import { jobService } from '../services/job.service.js';
import type { ExportRequest, ExportResponse } from '../types/index.js';
import { ensureDir } from '../utils/fs.util.js';

export const exportRouter = Router();

exportRouter.post('/', async (req, res, next) => {
  try {
    const body = req.body as ExportRequest;

    if (!body.jobId || typeof body.jobId !== 'string') {
      throw new AppError(400, 'jobId is required');
    }

    const vocalsVolume = Number(body.vocalsVolume);
    const musicVolume = Number(body.musicVolume);

    if (
      Number.isNaN(vocalsVolume) ||
      Number.isNaN(musicVolume) ||
      vocalsVolume < 0 ||
      vocalsVolume > 2 ||
      musicVolume < 0 ||
      musicVolume > 2
    ) {
      throw new AppError(400, 'Volume levels must be between 0 and 2');
    }

    const job = jobService.get(body.jobId);
    if (!job || job.status !== 'completed' || !job.vocalsPath || !job.instrumentalPath) {
      throw new AppError(404, 'Job not found or not ready for export');
    }

    const exportId = uuidv4();
    const exportDir = path.join(config.outputDir, body.jobId, 'exports');
    await ensureDir(exportDir);

    const outputPath = path.join(exportDir, `${exportId}.wav`);

    await ffmpegService.exportCustomMix(
      job.vocalsPath,
      job.instrumentalPath,
      vocalsVolume,
      musicVolume,
      outputPath
    );

    const base = config.publicBaseUrl.replace(/\/$/, '');
    const mediaPath = `/media/${body.jobId}/exports/${exportId}.wav`;
    const response: ExportResponse = {
      downloadUrl: base ? `${base}${mediaPath}` : mediaPath,
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});
