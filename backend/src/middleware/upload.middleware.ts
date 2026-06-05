import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, config } from '../config/index.js';
import { AppError } from './error.middleware.js';
import { getExtension } from '../utils/fs.util.js';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = getExtension(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

function isAllowedFile(file: Express.Multer.File): boolean {
  const ext = getExtension(file.originalname);
  const mimeOk = ALLOWED_MIME_TYPES.includes(
    file.mimetype as (typeof ALLOWED_MIME_TYPES)[number]
  );
  const extOk = ALLOWED_EXTENSIONS.includes(
    ext as (typeof ALLOWED_EXTENSIONS)[number]
  );
  return mimeOk || extOk;
}

export const upload = multer({
  storage,
  limits: {
    fileSize: config.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!isAllowedFile(file)) {
      cb(
        new AppError(
          400,
          `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`
        )
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadSingle = upload.single('file');
