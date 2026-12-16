import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../../shared/database/db.js';

export async function listStaffRequests() {
  const { rows } = await query(
    `SELECT id, full_name, email, phone, reason, status, admin_notes, reviewed_by, reviewed_at, created_at, updated_at
     FROM public.pg_staff_requests
     ORDER BY created_at DESC NULLS LAST`
  );
  return rows;
}

export async function submitStaffRequest({ fullName, full_name, email, phone, reason }) {
  const cleanName = (fullName || full_name || '').trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = phone.trim();
  const cleanReason = (reason || '').trim();

  const { rows: existingUser } = await query(
    `SELECT id, role, status
     FROM public.app_users
     WHERE LOWER(email) = $1
     LIMIT 1`,
    [cleanEmail]
  );
  if (existingUser[0]?.status === 'deleted') {
    return {
      success: false,
      status: 409,
      message: 'This staff account was permanently deleted and cannot be requested again.'
    };
  }
  if (existingUser[0]?.status === 'active') {
    return {
      success: false,
      status: 409,
      message: 'An active account already exists with this email address. Please sign in directly.'
    };
  }

  const { rows: existingPending } = await query(
    `SELECT id FROM public.pg_staff_requests WHERE LOWER(email) = $1 AND LOWER(status) = 'pending' LIMIT 1`,
    [cleanEmail]
  );
  if (existingPending.length > 0) {
    return {
      success: false,
      status: 409,
      message: 'A staff account request for this email address is already pending Admin approval.'
    };
  }

  const id = `req-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const reqObj = {
    id,
    full_name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    reason: cleanReason || 'Staff account registration request',
    status: 'Pending',
    admin_notes: null,
    reviewed_by: null,
    reviewed_at: null,
    created_at: now,
    updated_at: now
  };

  const { rows } = await query(
    `INSERT INTO public.pg_staff_requests
       (id, full_name, email, phone, reason, status, admin_notes, reviewed_by, reviewed_at, data, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'Pending', NULL, NULL, NULL, $6::jsonb, NOW(), NOW())
     RETURNING id, full_name, email, phone, reason, status, admin_notes, reviewed_by, reviewed_at, created_at, updated_at`,
    [id, cleanName, cleanEmail, cleanPhone, reqObj.reason, JSON.stringify(reqObj)]
  );

  return {
    success: true,
    request: rows[0],
    message:
      'Your staff account request has been submitted. You can log in after the administrator approves and activates your account.'
  };
}

export async function approveStaffRequest(requestId, { adminNotes = '', tempPassword }, adminUser) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT * FROM public.pg_staff_requests WHERE id = $1 LIMIT 1`,
      [requestId]
    );
    const reqItem = found[0];
    if (!reqItem) {
      return { success: false, status: 404, message: 'Staff account request not found.' };
    }
    if (reqItem.status !== 'Pending') {
      return { success: false, status: 400, message: `Request is already ${reqItem.status}.` };
    }

    const { rows: existingUsers } = await client.query(
      `SELECT id, role, status
       FROM public.app_users
       WHERE LOWER(email) = LOWER($1)
       FOR UPDATE`,
      [reqItem.email]
    );
    if (existingUsers[0]?.status === 'deleted') {
      return {
        success: false,
        status: 409,
        message: 'A permanently deleted staff account cannot be reactivated.'
      };
    }
    if (existingUsers[0]?.role === 'admin') {
      return {
        success: false,
        status: 409,
        message: 'Administrator accounts cannot be changed through staff account requests.'
      };
    }

    const notes = adminNotes || 'Approved by Admin';
    const reviewer = adminUser.id;

    const { rows: updatedRows } = await client.query(
      `UPDATE public.pg_staff_requests
       SET status = 'Approved',
           admin_notes = $1,
           reviewed_by = $2,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, full_name, email, phone, reason, status, admin_notes, reviewed_by, reviewed_at, created_at, updated_at`,
      [notes, reviewer, requestId]
    );

    const passwordHash = await bcrypt.hash(tempPassword, 12);
    const newUserId = `usr-${crypto.randomUUID()}`;

    const { rows: createdUsers } = await client.query(
      `INSERT INTO public.app_users (id, email, password_hash, full_name, role, phone, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'staff', $5, 'active', NOW(), NOW())
       ON CONFLICT (email)
       DO UPDATE SET
         status = 'active',
         full_name = EXCLUDED.full_name,
         phone = EXCLUDED.phone,
         password_hash = EXCLUDED.password_hash,
         updated_at = NOW()
       RETURNING id`,
      [newUserId, reqItem.email.toLowerCase(), passwordHash, reqItem.full_name, reqItem.phone || '']
    );

    const userId = createdUsers[0]?.id || existingUsers[0]?.id || newUserId;
    const { rows: existingStaff } = await client.query(
      `SELECT id, user_id
       FROM public.pg_staff_members
       WHERE LOWER(BTRIM(name)) = LOWER(BTRIM($1))
       ORDER BY created_at ASC
       FOR UPDATE`,
      [reqItem.full_name]
    );
    if (existingStaff.length === 0) {
      await client.query(
        `INSERT INTO public.pg_staff_members (id, name, phone, role, user_id, created_at)
         VALUES ($1, $2, $3, 'Property Consultant', $4, NOW())`,
        [`staff-${crypto.randomUUID()}`, reqItem.full_name, reqItem.phone || '', userId]
      );
    } else if (existingStaff.length === 1 && !existingStaff[0].user_id) {
      await client.query(
        `UPDATE public.pg_staff_members SET user_id = $1 WHERE id = $2`,
        [userId, existingStaff[0].id]
      );
    }

    return {
      success: true,
      request: updatedRows[0],
      message: `Staff account for ${reqItem.email} approved and activated!`
    };
  });
}

export async function rejectStaffRequest(requestId, { adminNotes = '' }, adminUser) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT * FROM public.pg_staff_requests WHERE id = $1 LIMIT 1`,
      [requestId]
    );
    const reqItem = found[0];
    if (!reqItem) {
      return { success: false, status: 404, message: 'Staff account request not found.' };
    }

    const notes = adminNotes || 'Rejected by Admin';
    const { rows: updatedRows } = await client.query(
      `UPDATE public.pg_staff_requests
       SET status = 'Rejected',
           admin_notes = $1,
           reviewed_by = $2,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, full_name, email, phone, reason, status, admin_notes, reviewed_by, reviewed_at, created_at, updated_at`,
      [notes, adminUser.id, requestId]
    );

    await client.query(
      `UPDATE public.app_users
       SET status = 'rejected', updated_at = NOW()
       WHERE LOWER(email) = LOWER($1)
         AND role <> 'admin'
         AND status <> 'deleted'`,
      [reqItem.email]
    );

    return {
      success: true,
      request: updatedRows[0],
      message: 'Request marked as Rejected.'
    };
  });
}
