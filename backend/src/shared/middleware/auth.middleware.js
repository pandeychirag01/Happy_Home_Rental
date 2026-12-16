import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { query } from '../database/db.js';

export const AUTH_COOKIE_NAME = 'hh_token';
export const JWT_EXPIRES_IN = '7d';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getAuthCookieOptions() {
  const sameSite = env.COOKIE_SAME_SITE;
  return {
    httpOnly: true,
    sameSite,
    secure: env.IS_PROD || sameSite === 'none',
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS
  };
}

export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name
    },
    env.JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    return null;
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    if (req.user) return next();
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (token) {
      const decoded = verifyToken(token);
      if (decoded?.id) {
        const { rows } = await query(
          `SELECT id, email, full_name, role, phone, status
           FROM public.app_users
           WHERE id = $1 AND status = 'active'
           LIMIT 1`,
          [decoded.id]
        );
        if (rows[0]) {
          req.user = rows[0];
        }
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req, res, next) {
  optionalAuth(req, res, err => {
    if (err) return next(err);
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Valid session is required.'
      });
    }
    next();
  });
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, err => {
    if (err) return next(err);
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only Agency Administrators can perform this action.'
      });
    }
    next();
  });
}
