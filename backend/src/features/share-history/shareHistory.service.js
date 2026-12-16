import crypto from 'crypto';
import { query } from '../../shared/database/db.js';

export async function listShareHistory() {
  const { rows } = await query(
    `SELECT id, client_name, client_phone, property_ids, staff_agent, channel, status, shared_at
     FROM public.pg_share_history
     ORDER BY shared_at DESC NULLS LAST`
  );
  return rows;
}

export async function addShareHistoryEntry(payload, user) {
  const id = payload.id || `share-${crypto.randomUUID()}`;
  const clientName = payload.client_name || payload.clientName || 'Prospective Client';
  const clientPhone = payload.client_phone || payload.clientPhone || '';
  const propertyIds = Array.isArray(payload.property_ids || payload.propertyIds)
    ? payload.property_ids || payload.propertyIds
    : [];
  const staffAgent = user?.full_name || payload.staff_agent || 'Staff Agent';
  const channel = payload.channel || 'WhatsApp';
  const status = payload.status || 'Prepared';
  const sharedAt = payload.shared_at || new Date().toISOString();

  const { rows } = await query(
    `INSERT INTO public.pg_share_history
       (id, owner_user_id, client_name, client_phone, property_ids, staff_agent, channel, status, shared_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9)
     RETURNING id, client_name, client_phone, property_ids, staff_agent, channel, status, shared_at`,
    [id, user?.id || null, clientName, clientPhone, JSON.stringify(propertyIds), staffAgent, channel, status, sharedAt]
  );

  return rows[0];
}
