import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions
} from '../../shared/middleware/auth.middleware.js';
import {
  loginService,
  changeOwnPasswordService,
  sanitizeUser
} from './auth.service.js';

export async function loginHandler(req, res, next) {
  try {
    const result = await loginService(req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }

    res.cookie(AUTH_COOKIE_NAME, result.token, getAuthCookieOptions());
    res.json({
      success: true,
      user: result.user
    });
  } catch (err) {
    next(err);
  }
}

export function getMeHandler(req, res) {
  res.json({
    success: true,
    user: sanitizeUser(req.user)
  });
}

export function logoutHandler(_req, res) {
  const { maxAge, ...clearOpts } = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOpts);
  res.json({
    success: true,
    message: 'Signed out successfully.'
  });
}

export async function changePasswordHandler(req, res, next) {
  try {
    const result = await changeOwnPasswordService(req.user.id, req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}
