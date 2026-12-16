import bcrypt from 'bcryptjs';
import { query } from '../../shared/database/db.js';
import { generateToken } from '../../shared/middleware/auth.middleware.js';

export function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

export async function loginService({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  const { rows } = await query(
    `SELECT * FROM public.app_users WHERE LOWER(email) = $1 LIMIT 1`,
    [cleanEmail]
  );
  const user = rows[0];

  if (!user) {
    return {
      success: false,
      status: 401,
      message: 'Incorrect email address or password.'
    };
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return {
      success: false,
      status: 401,
      message: 'Incorrect email address or password.'
    };
  }

  if (user.status && user.status !== 'active') {
    return {
      success: false,
      status: 403,
      message: `Account is ${user.status}. Please contact the Agency Administrator.`
    };
  }

  const token = generateToken(user);
  return {
    success: true,
    token,
    user: sanitizeUser(user)
  };
}

export async function changeOwnPasswordService(userId, { currentPassword, newPassword }) {
  const { rows } = await query(
    `SELECT id, password_hash FROM public.app_users WHERE id = $1 AND status = 'active' LIMIT 1`,
    [userId]
  );
  const user = rows[0];
  if (!user) {
    return { success: false, status: 404, message: 'User account not found.' };
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isMatch) {
    return { success: false, status: 401, message: 'Current password is incorrect.' };
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await query(
    `UPDATE public.app_users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
    [passwordHash, userId]
  );

  return {
    success: true,
    message: 'Password updated successfully.'
  };
}
