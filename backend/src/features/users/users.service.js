import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../../shared/database/db.js';

export async function listUsersService() {
  const { rows } = await query(
    `SELECT id, email, full_name, role, phone, status, created_at, updated_at
     FROM public.app_users
     WHERE COALESCE(status, 'active') <> 'deleted'
     ORDER BY role ASC, created_at ASC`
  );
  return rows;
}

export async function adminResetUserPasswordService(targetUserId, newPassword) {
  const { rows } = await query(
    `SELECT id, email, full_name, status
     FROM public.app_users
     WHERE id = $1 AND COALESCE(status, 'active') <> 'deleted'
     LIMIT 1`,
    [targetUserId]
  );
  if (!rows[0]) {
    return { success: false, status: 404, message: 'User account not found.' };
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await query(
    `UPDATE public.app_users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
    [passwordHash, targetUserId]
  );

  return {
    success: true,
    message: `Password reset successfully for ${rows[0].email}.`
  };
}

export async function updateUserStatusService(targetUserId, status, actingAdminId) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT id, role, status
       FROM public.app_users
       WHERE id = $1
       FOR UPDATE`,
      [targetUserId]
    );
    if (!found[0] || found[0].status === 'deleted') {
      return { success: false, status: 404, message: 'User account not found.' };
    }
    if (found[0].role !== 'staff' || targetUserId === actingAdminId) {
      return {
        success: false,
        status: 403,
        message: 'Only staff accounts can be deactivated or reactivated.'
      };
    }

    const { rows } = await client.query(
      `UPDATE public.app_users
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, email, full_name, role, phone, status, created_at, updated_at`,
      [status, targetUserId]
    );

    return {
      success: true,
      data: rows[0],
      message: `Account status updated to ${status}.`
    };
  });
}

export async function deleteUserAccountService(targetUserId) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT id, role, status
       FROM public.app_users
       WHERE id = $1
       FOR UPDATE`,
      [targetUserId]
    );
    if (!found[0] || found[0].status === 'deleted') {
      return { success: false, status: 404, message: 'Staff account not found.' };
    }
    if (found[0].role !== 'staff') {
      return {
        success: false,
        status: 403,
        message: 'Administrator accounts cannot be deleted.'
      };
    }

    await client.query(
      `UPDATE public.app_users
       SET status = 'deleted', updated_at = NOW()
       WHERE id = $1`,
      [targetUserId]
    );

    return {
      success: true,
      message: 'Staff account permanently deleted. Existing client and property records were preserved.'
    };
  });
}
