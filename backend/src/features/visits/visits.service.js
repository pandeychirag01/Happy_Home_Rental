import crypto from 'crypto';
import { query } from '../../shared/database/db.js';

export async function listVisits() {
  const { rows } = await query(
    `SELECT v.data
     FROM public.pg_site_visits v
     WHERE NULLIF(v.data->>'client_id', '') IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.pg_clients c
          WHERE c.id = v.data->>'client_id'
        )
     ORDER BY v.created_at DESC NULLS LAST`
  );
  return rows.map(r => r.data);
}

export async function upsertVisit(payload, user) {
  const now = new Date().toISOString();
  let existing = null;
  let existingOwnerUserId = null;
  if (payload.id) {
    const { rows } = await query(
      `SELECT data, owner_user_id FROM public.pg_site_visits WHERE id = $1 LIMIT 1`,
      [payload.id]
    );
    existing = rows[0]?.data || null;
    existingOwnerUserId = rows[0]?.owner_user_id || null;
  }

  if (user.role !== 'admin') {
    const linkedClientIds = [existing?.client_id, payload.client_id].filter(Boolean);
    for (const clientId of new Set(linkedClientIds)) {
      const { rows } = await query(
        `SELECT id FROM public.pg_clients WHERE id = $1 LIMIT 1`,
        [clientId]
      );
      if (!rows[0]) {
        const error = new Error('Client not found.');
        error.status = 404;
        throw error;
      }
    }
  }

  const ownerUserId = existingOwnerUserId || user.id;
  const id = existing ? payload.id : payload.id || `visit-${crypto.randomUUID()}`;

  const visitObj = {
    ...(existing || {}),
    ...payload,
    id,
    status: payload.status || existing?.status || 'Scheduled',
    created_at: existing?.created_at || payload.created_at || now,
    updated_at: now
  };

  await query(
    `INSERT INTO public.pg_site_visits
       (id, owner_user_id, client_name, property_code, visit_date, status, data, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, NOW())
     ON CONFLICT (id)
     DO UPDATE SET
       client_name = EXCLUDED.client_name,
       property_code = EXCLUDED.property_code,
       visit_date = EXCLUDED.visit_date,
       status = EXCLUDED.status,
       data = EXCLUDED.data,
       updated_at = NOW()`,
    [
      id,
      ownerUserId,
      visitObj.client_name || '',
      visitObj.property_code || '',
      visitObj.visit_date || '',
      visitObj.status || 'Scheduled',
      JSON.stringify(visitObj),
      visitObj.created_at
    ]
  );

  return visitObj;
}

export async function deleteVisitById(id) {
  const res = await query(`DELETE FROM public.pg_site_visits WHERE id = $1`, [id]);
  return res.rowCount > 0;
}
