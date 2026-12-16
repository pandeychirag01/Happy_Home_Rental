import multer from 'multer';
import { env } from '../../config/env.js';

export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]:', err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 100 MB size limit.'
        : err.message;
    return res.status(400).json({ success: false, message });
  }

  const status = err.status || err.statusCode || 500;
  const isServerError = status >= 500;

  res.status(status).json({
    success: false,
    message:
      isServerError && env.IS_PROD
        ? 'Internal Server Error'
        : isServerError
          ? 'An internal server error occurred.'
          : err.message || 'Request failed.'
  });
}
