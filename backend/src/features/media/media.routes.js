import os from 'os';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { Router } from 'express';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { uploadMediaHandler } from './media.controller.js';

const ALLOWED_MEDIA_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov']
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `hh-upload-${crypto.randomUUID()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100 MB max per file
  },
  fileFilter: (_req, file, cb) => {
    const allowedExts = ALLOWED_MEDIA_TYPES[file.mimetype];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!allowedExts || !allowedExts.includes(ext)) {
      const err = new Error(
        'Unsupported file type. Allowed formats: JPG, PNG, WEBP, MP4, WEBM, MOV.'
      );
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  }
});

const router = Router();

router.post('/upload', requireAuth, upload.single('file'), uploadMediaHandler);

export default router;
