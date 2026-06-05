import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/index.js';
import { fileExists } from '../utils/fs.util.js';
import { logger } from '../utils/logger.js';
import { ffmpegService } from './ffmpeg.service.js';

export interface DemucsResult {
  vocalsPath: string;
  instrumentalPath: string;
  outputDir: string;
}

function runDemucs(inputPath: string, outputDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = ['-n', config.demucsModel, '-o', outputDir, inputPath];

    logger.info('Running Demucs', { args: ['demucs', ...args].join(' ') });

    const child = spawn('demucs', args, { stdio: ['ignore', 'pipe', 'pipe'] });

    child.stdout?.on('data', (chunk: Buffer) => {
      logger.info(`[demucs] ${chunk.toString().trim()}`);
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      logger.info(`[demucs] ${chunk.toString().trim()}`);
    });

    child.on('error', (err) => {
      reject(
        new Error(
          `Demucs not found or failed to start. Ensure Python and demucs are installed: ${err.message}`
        )
      );
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Demucs exited with code ${code}`));
      }
    });
  });
}

async function findStemFiles(
  demucsOutputRoot: string,
  modelName: string,
  trackName: string
): Promise<{ vocals: string; drums: string; bass: string; other: string }> {
  const baseDir = path.join(demucsOutputRoot, modelName, trackName);

  const vocals = path.join(baseDir, 'vocals.wav');
  const drums = path.join(baseDir, 'drums.wav');
  const bass = path.join(baseDir, 'bass.wav');
  const other = path.join(baseDir, 'other.wav');

  const paths = { vocals, drums, bass, other };
  for (const [stem, stemPath] of Object.entries(paths)) {
    if (!(await fileExists(stemPath))) {
      throw new Error(`Demucs output missing ${stem} at ${stemPath}`);
    }
  }

  return paths;
}

export const demucsService = {
  async separate(inputPath: string, jobOutputDir: string): Promise<DemucsResult> {
    await fs.mkdir(jobOutputDir, { recursive: true });

    const demucsOut = path.join(jobOutputDir, 'demucs_raw');
    await fs.mkdir(demucsOut, { recursive: true });

    await runDemucs(inputPath, demucsOut);

    const trackName = path.basename(inputPath, path.extname(inputPath));
    const stems = await findStemFiles(demucsOut, config.demucsModel, trackName);

    const vocalsPath = path.join(jobOutputDir, 'vocals.wav');
    const instrumentalPath = path.join(jobOutputDir, 'instrumental.wav');

    await fs.copyFile(stems.vocals, vocalsPath);

    await ffmpegService.mixInstrumentalStems(
      stems.drums,
      stems.bass,
      stems.other,
      instrumentalPath
    );

    return {
      vocalsPath,
      instrumentalPath,
      outputDir: jobOutputDir,
    };
  },
};
