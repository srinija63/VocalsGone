import path from 'node:path';
import { config } from '../config/index.js';
import { ensureDir, removePath } from '../utils/fs.util.js';
import { logger } from '../utils/logger.js';
import { demucsService } from './demucs.service.js';
import { ffmpegService } from './ffmpeg.service.js';
import { jobService } from './job.service.js';

export const processingService = {
  async processJob(jobId: string, uploadedFilePath: string, originalFilename: string): Promise<void> {
    const jobOutputDir = path.join(config.outputDir, jobId);
    const jobTempDir = path.join(config.tempDir, jobId);

    try {
      jobService.updateStatus(jobId, 'processing');
      await ensureDir(jobOutputDir);
      await ensureDir(jobTempDir);

      const ext = path.extname(originalFilename).toLowerCase();
      let audioInputPath = uploadedFilePath;

      if (ffmpegService.isVideoExtension(ext)) {
        audioInputPath = path.join(jobTempDir, 'extracted.wav');
        await ffmpegService.extractAudioFromVideo(uploadedFilePath, audioInputPath);
      }

      const result = await demucsService.separate(audioInputPath, jobOutputDir);
      jobService.setCompleted(jobId, result.vocalsPath, result.instrumentalPath);
      logger.info('Job completed', { jobId });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown processing error';
      logger.error('Job failed', { jobId, message });
      jobService.setFailed(jobId, message);
    } finally {
      await removePath(jobTempDir);
      try {
        await removePath(uploadedFilePath);
      } catch {
        // uploaded file may already be removed
      }
    }
  },
};
