import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../middleware/error.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import { jobService } from '../services/job.service.js';
import { processingService } from '../services/processing.service.js';
import type { UploadResponse } from '../types/index.js';

export const uploadRouter = Router();

uploadRouter.post('/', (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err) {
      next(err);
      return;
    }

    try {
      if (!req.file) {
        throw new AppError(400, 'No file uploaded. Please select an audio or video file.');
      }

      const jobId = uuidv4();
      jobService.create(jobId, req.file.originalname);

      const response: UploadResponse = { jobId };
      res.status(202).json(response);

      void processingService.processJob(jobId, req.file.path, req.file.originalname);
    } catch (error) {
      next(error);
    }
  });
});
