import crypto from 'crypto';
import { query } from '../../shared/database/db.js';
import { calculateMatchScore } from '../../shared/utils/matchmaking.js';
import { listProperties } from '../properties/properties.service.js';

export async function listClients() {
  const { rows } = await query(
    `SELECT c.data, c.owner_user_id, u.full_name AS owner_name
     FROM public.pg_clients c
     LEFT JOIN public.app_users u ON u.id = c.owner_user_id
     ORDER BY c.created_at DESC NULLS LAST`
  );
  return rows.map(r => ({ ...r.data, owner_user_id: r.owner_user_id, owner_name: r.owner_name }));
}

export async function getClientById(id) {
  const { rows } = await query(
    `SELECT c.data, c.owner_user_id, u.full_name AS owner_name
     FROM public.pg_clients c
     LEFT JOIN public.app_users u ON u.id = c.owner_user_id
     WHERE c.id = $1
     LIMIT 1`,
    [id]
  );
  return rows[0]
    ? { ...rows[0].data, owner_user_id: rows[0].owner_user_id, owner_name: rows[0].owner_name }
    : null;
}

export async function upsertClient(payload, user) {
  const now = new Date().toISOString();
  let existing = null;
  let existingOwnerUserId = null;
  let ownerName = null;
  if (payload.id) {
    const { rows } = await query(
      `SELECT c.data, c.owner_user_id, u.full_name AS owner_name
       FROM public.pg_clients c
       LEFT JOIN public.app_users u ON u.id = c.owner_user_id
       WHERE c.id = $1
       LIMIT 1`,
      [payload.id]
    );
    existing = rows[0]?.data || null;
    existingOwnerUserId = rows[0]?.owner_user_id || null;
    ownerName = rows[0]?.owner_name || null;
  }
  const id = existing ? payload.id : payload.id || `client-${crypto.randomUUID()}`;
  let ownerUserId = user.role === 'admin' ? null : user.id;
  if (existing) ownerUserId = existingOwnerUserId;

  if (user.role === 'admin' && Object.prototype.hasOwnProperty.call(payload, 'owner_user_id')) {
    ownerUserId = payload.owner_user_id || null;
    if (ownerUserId && ownerUserId !== existingOwnerUserId) {
      const { rows } = await query(
        `SELECT id, full_name
         FROM public.app_users
         WHERE id = $1 AND role = 'staff' AND status = 'active'
         LIMIT 1`,
        [ownerUserId]
      );
      if (!rows[0]) {
        const error = new Error('Clients can only be assigned to an active staff account.');
        error.status = 400;
        throw error;
      }
      ownerName = rows[0].full_name;
    }
  } else if (!existing && user.role !== 'admin') {
    ownerUserId = user.id;
    ownerName = user.full_name;
  }
  if (!ownerUserId) ownerName = null;

  const { owner_user_id: _ignoredOwnerUserId, owner_name: _ignoredOwnerName, ...clientPayload } =
    payload;

  const budgetMax =
    payload.budget_max !== null && payload.budget_max !== undefined && payload.budget_max !== ''
      ? Number(payload.budget_max)
      : null;

  const {
    owner_user_id: _existingOwnerUserId,
    owner_name: _existingOwnerName,
    ...existingClientData
  } = existing || {};
  const clientObj = {
    ...existingClientData,
    ...clientPayload,
    id,
    budget_max: Number.isFinite(budgetMax) ? budgetMax : null,
    status: payload.status || existing?.status || 'Active Lead',
    created_at: existing?.created_at || payload.created_at || now,
    updated_at: now
  };

  await query(
    `INSERT INTO public.pg_clients
       (id, owner_user_id, name, phone, category, budget_max, bhk_required, status, data, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, NOW())
     ON CONFLICT (id)
     DO UPDATE SET
       owner_user_id = EXCLUDED.owner_user_id,
       name = EXCLUDED.name,
       phone = EXCLUDED.phone,
       category = EXCLUDED.category,
       budget_max = EXCLUDED.budget_max,
       bhk_required = EXCLUDED.bhk_required,
       status = EXCLUDED.status,
       data = EXCLUDED.data,
       updated_at = NOW()`,
    [
      id,
      ownerUserId,
      clientObj.name || '',
      clientObj.phone || '',
      clientObj.category || '',
      clientObj.budget_max,
      clientObj.bhk_required || '',
      clientObj.status || 'Active Lead',
      JSON.stringify(clientObj),
      clientObj.created_at
    ]
  );

  return { ...clientObj, owner_user_id: ownerUserId, owner_name: ownerName };
}

export async function deleteClientById(id) {
  try {
    const res = await query(`DELETE FROM public.pg_clients WHERE id = $1`, [id]);
    return res.rowCount > 0;
  } catch (err) {
    if (err.code === '23503') {
      const error = new Error('This client is linked to a closed deal and cannot be deleted.');
      error.status = 409;
      throw error;
    }
    throw err;
  }
}

export async function getClientMatches(clientId) {
  const client = await getClientById(clientId);
  if (!client) return null;

  const properties = await listProperties({ includePrivateOwner: true });
  return properties
    .map(property => ({
      property,
      ...calculateMatchScore(client, property)
    }))
    .sort((a, b) => b.score - a.score);
}
