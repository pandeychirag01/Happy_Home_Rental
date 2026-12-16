import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL environment variable is required.'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET environment variable is required and must be at least 16 characters.'),
  CORS_ORIGIN: z.string().optional(),
  RENDER_EXTERNAL_URL: z.string().optional(),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
  PG_SSL: z.enum(['true', 'false']).default('true'),
  PG_SSL_REJECT_UNAUTHORIZED: z.enum(['true', 'false']).default('true'),
  INITIAL_ADMIN_PASSWORD: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional(),
  CLOUDINARY_API_KEY: z.string().trim().optional(),
  CLOUDINARY_API_SECRET: z.string().trim().optional(),
  CLOUDINARY_FOLDER: z.string().trim().default('happy-home-rental')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(` - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  PORT: raw.PORT,
  NODE_ENV: raw.NODE_ENV,
  IS_PROD: raw.NODE_ENV === 'production',
  DATABASE_URL: raw.DATABASE_URL,
  JWT_SECRET: raw.JWT_SECRET,
  CORS_ORIGINS: (raw.CORS_ORIGIN || raw.RENDER_EXTERNAL_URL || 'http://localhost:3000').split(',')
    .map(o => o.trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, ''))
    .filter(Boolean),
  COOKIE_SAME_SITE: raw.COOKIE_SAME_SITE || (raw.NODE_ENV === 'production' ? 'none' : 'lax'),
  PG_SSL: raw.PG_SSL === 'true',
  PG_SSL_REJECT_UNAUTHORIZED: raw.PG_SSL_REJECT_UNAUTHORIZED === 'true',
  INITIAL_ADMIN_PASSWORD: raw.INITIAL_ADMIN_PASSWORD,
  CLOUDINARY_CLOUD_NAME: raw.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: raw.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: raw.CLOUDINARY_API_SECRET || '',
  CLOUDINARY_FOLDER: raw.CLOUDINARY_FOLDER || 'happy-home-rental'
};
