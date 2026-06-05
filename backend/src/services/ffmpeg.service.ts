import { spawn } from 'node:child_process';
import path from 'node:path';
import { logger } from '../utils/logger.js';

function runCommand(command: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';

    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on('error', (err) => {
      reject(new Error(`Failed to start ${command}: ${err.message}`));
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        logger.error(`${command} exited with code ${code}`, { stderr });
        reject(new Error(`${command} failed: ${stderr.slice(-500)}`));
      }
    });
  });
}

export const ffmpegService = {
  async extractAudioFromVideo(videoPath: string, outputPath: string): Promise<void> {
    logger.info('Extracting audio from video', { videoPath, outputPath });
    await runCommand('ffmpeg', [
      '-y',
      '-i',
      videoPath,
      '-vn',
      '-acodec',
      'pcm_s16le',
      '-ar',
      '44100',
      '-ac',
      '2',
      outputPath,
    ]);
  },

  async mixInstrumentalStems(
    drumsPath: string,
    bassPath: string,
    otherPath: string,
    outputPath: string
  ): Promise<void> {
    logger.info('Mixing instrumental stems', { outputPath });
    await runCommand('ffmpeg', [
      '-y',
      '-i',
      drumsPath,
      '-i',
      bassPath,
      '-i',
      otherPath,
      '-filter_complex',
      'amix=inputs=3:duration=longest:dropout_transition=0',
      outputPath,
    ]);
  },

  async exportCustomMix(
    vocalsPath: string,
    instrumentalPath: string,
    vocalsVolume: number,
    musicVolume: number,
    outputPath: string
  ): Promise<void> {
    const vVol = Math.max(0, Math.min(2, vocalsVolume));
    const mVol = Math.max(0, Math.min(2, musicVolume));

    logger.info('Exporting custom mix', { vocalsVolume: vVol, musicVolume: mVol });

    await runCommand('ffmpeg', [
      '-y',
      '-i',
      vocalsPath,
      '-i',
      instrumentalPath,
      '-filter_complex',
      `[0:a]volume=${vVol}[v];[1:a]volume=${mVol}[m];[v][m]amix=inputs=2:duration=longest:dropout_transition=0`,
      outputPath,
    ]);
  },

  isVideoExtension(ext: string): boolean {
    return ['.mp4', '.webm', '.mov', '.avi', '.mkv'].includes(ext);
  },

  toWavName(basePath: string): string {
    const dir = path.dirname(basePath);
    const name = path.basename(basePath, path.extname(basePath));
    return path.join(dir, `${name}.wav`);
  },
};
