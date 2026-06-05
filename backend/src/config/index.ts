import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  host: process.env.HOST ?? '0.0.0.0',
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB ?? '100', 10),
  uploadDir: path.resolve(backendRoot, process.env.UPLOAD_DIR ?? 'uploads'),
  outputDir: path.resolve(backendRoot, process.env.OUTPUT_DIR ?? 'outputs'),
  tempDir: path.resolve(backendRoot, process.env.TEMP_DIR ?? 'temp'),
  demucsModel: process.env.DEMUCS_MODEL ?? 'htdemucs',
  publicBaseUrl: process.env.PUBLIC_BASE_URL ?? '',
};

export const ALLOWED_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/flac',
  'audio/ogg',
  'audio/aac',
  'audio/mp4',
  'audio/m4a',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
] as const;

export const ALLOWED_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.flac',
  '.ogg',
  '.aac',
  '.m4a',
  '.mp4',
  '.webm',
  '.mov',
  '.avi',
  '.mkv',
] as const;
