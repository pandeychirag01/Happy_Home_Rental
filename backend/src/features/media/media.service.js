import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';
import fs from 'fs/promises';
import { env } from '../../config/env.js';

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

function getConfiguredCloudinary() {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      'Media upload is not configured: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
    );
    err.status = 503;
    throw err;
  }

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
  });

  return cloudinary;
}

function sanitizeSegment(value, fallback) {
  const cleaned = String(value || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 64);
  return cleaned || fallback;
}

export async function uploadMediaToCloudinary(file, propertyId) {
  const client = getConfiguredCloudinary();
  const safePropertyId = sanitizeSegment(propertyId, 'general');
  const folder = `${env.CLOUDINARY_FOLDER}/${safePropertyId}`;
  const isVideo = (file.mimetype || '').startsWith('video/');

  try {
    const uploadOptions = {
      folder,
      resource_type: isVideo ? 'video' : 'image',
      public_id: crypto.randomUUID(),
      overwrite: false
    };

    const result = isVideo
      ? await client.uploader.upload(file.path, { ...uploadOptions, chunk_size: 6_000_000 })
      : await client.uploader.upload(file.path, uploadOptions);

    return {
      id: `media-${crypto.randomUUID()}`,
      public_id: result.public_id,
      resource_type: result.resource_type || (isVideo ? 'video' : 'image'),
      path: result.secure_url,
      name: file.originalname,
      type: isVideo ? 'video' : 'image',
      caption: file.originalname.replace(/\.[^/.]+$/, ''),
      size: result.bytes || file.size
    };
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

export async function deleteMediaFromCloudinary(mediaItems = []) {
  if (!isCloudinaryConfigured() || !Array.isArray(mediaItems) || mediaItems.length === 0) {
    return;
  }

  const client = getConfiguredCloudinary();
  const targets = mediaItems.filter(m => m && m.public_id);
  if (targets.length === 0) return;

  await Promise.allSettled(
    targets.map(item =>
      client.uploader.destroy(item.public_id, {
        resource_type: item.resource_type || (item.type === 'video' ? 'video' : 'image')
      })
    )
  );
}
