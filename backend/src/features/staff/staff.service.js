import crypto from 'crypto';
import { query } from '../../shared/database/db.js';

export async function listStaffMembers() {
  const { rows } = await query(
    `SELECT id, name, phone, role, user_id FROM public.pg_staff_members ORDER BY created_at ASC`
  );
  return rows;
}

export async function addStaffMember(staffData) {
  const trimmedName = staffData.name.trim();
  const id = staffData.id || `staff-${crypto.randomUUID()}`;
  const userId = staffData.user_id || null;
  if (userId) {
    const { rows: users } = await query(
      `SELECT id
       FROM public.app_users
       WHERE id = $1 AND role = 'staff' AND status = 'active'
       LIMIT 1`,
      [userId]
    );
    if (!users[0]) {
      return {
        success: false,
        status: 400,
        message: 'A staff profile can only be linked to an active staff account.'
      };
    }

    const { rows: linkedProfiles } = await query(
      `SELECT id FROM public.pg_staff_members WHERE user_id = $1 LIMIT 1`,
      [userId]
    );
    if (linkedProfiles[0]) {
      return {
        success: false,
        status: 409,
        message: 'This account is already linked to another staff profile.'
      };
    }
  }

  const { rows } = await query(
    `INSERT INTO public.pg_staff_members
       (id, name, phone, role, user_id, target_amount, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING id, name, phone, role, user_id, target_amount`,
    [
      id,
      trimmedName,
      (staffData.phone || '').trim(),
      (staffData.role || 'Property Consultant').trim(),
      userId,
      staffData.target_amount ?? null
    ]
  );

  return { success: true, data: rows[0] };
}

export async function editStaffMember(id, updated) {
  const { rows: found } = await query(
    `SELECT * FROM public.pg_staff_members WHERE id = $1 LIMIT 1`,
    [id]
  );
  if (!found[0]) {
    return { success: false, status: 404, message: 'Staff member not found.' };
  }

  const cur = found[0];
  const userId =
    Object.prototype.hasOwnProperty.call(updated, 'user_id')
      ? updated.user_id || null
      : cur.user_id;
  if (userId && userId !== cur.user_id) {
    const { rows: users } = await query(
      `SELECT id
       FROM public.app_users
       WHERE id = $1 AND role = 'staff' AND status = 'active'
       LIMIT 1`,
      [userId]
    );
    if (!users[0]) {
      return {
        success: false,
        status: 400,
        message: 'A staff profile can only be linked to an active staff account.'
      };
    }

    const { rows: linkedProfiles } = await query(
      `SELECT id
       FROM public.pg_staff_members
       WHERE user_id = $1 AND id <> $2
       LIMIT 1`,
      [userId, id]
    );
    if (linkedProfiles[0]) {
      return {
        success: false,
        status: 409,
        message: 'This account is already linked to another staff profile.'
      };
    }
  }

  const { rows } = await query(
    `UPDATE public.pg_staff_members
     SET name = $1, phone = $2, role = $3, user_id = $4, target_amount = $5
     WHERE id = $6
     RETURNING id, name, phone, role, user_id, target_amount`,
    [
      updated.name !== undefined ? updated.name : cur.name,
      updated.phone !== undefined ? updated.phone : cur.phone,
      updated.role !== undefined ? updated.role : cur.role,
      userId,
      updated.target_amount !== undefined ? updated.target_amount : cur.target_amount,
      id
    ]
  );

  return { success: true, data: rows[0] };
}

export async function deleteStaffMember(id) {
  const res = await query(`DELETE FROM public.pg_staff_members WHERE id = $1`, [id]);
  return { success: res.rowCount > 0 };
}
