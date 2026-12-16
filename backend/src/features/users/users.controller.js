import {
  listUsersService,
  adminResetUserPasswordService,
  updateUserStatusService,
  deleteUserAccountService
} from './users.service.js';

export async function listUsersHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listUsersService() });
  } catch (err) {
    next(err);
  }
}

export async function adminResetPasswordHandler(req, res, next) {
  try {
    const result = await adminResetUserPasswordService(req.params.id, req.body.newPassword);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatusHandler(req, res, next) {
  try {
    const result = await updateUserStatusService(req.params.id, req.body.status, req.user.id);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteUserAccountHandler(req, res, next) {
  try {
    const result = await deleteUserAccountService(req.params.id);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}
