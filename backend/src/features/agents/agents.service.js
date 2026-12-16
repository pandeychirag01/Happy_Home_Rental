import crypto from 'crypto';
import { query } from '../../shared/database/db.js';

export async function listAgents() {
  const { rows } = await query(
    `SELECT id, name, phone, agency, commission_terms, notes, created_at
     FROM public.pg_agents
     ORDER BY name ASC`
  );
  return rows;
}

export async function addAgentService(agentData) {
  const trimmedName = agentData.name.trim();
  const id = agentData.id || `agent-${crypto.randomUUID()}`;
  const { rows } = await query(
    `INSERT INTO public.pg_agents (id, name, phone, agency, commission_terms, notes, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING id, name, phone, agency, commission_terms, notes, created_at`,
    [
      id,
      trimmedName,
      (agentData.phone || '').trim(),
      (agentData.agency || '').trim(),
      (agentData.commission_terms || '').trim(),
      (agentData.notes || '').trim()
    ]
  );

  return { success: true, data: rows[0] };
}

export async function editAgentService(id, updated) {
  const { rows: found } = await query(
    `SELECT * FROM public.pg_agents WHERE id = $1 LIMIT 1`,
    [id]
  );
  if (!found[0]) {
    return { success: false, status: 404, message: 'Agent not found.' };
  }

  const cur = found[0];
  const { rows } = await query(
    `UPDATE public.pg_agents
     SET name = $1, phone = $2, agency = $3, commission_terms = $4, notes = $5
     WHERE id = $6
     RETURNING id, name, phone, agency, commission_terms, notes, created_at`,
    [
      updated.name !== undefined ? updated.name : cur.name,
      updated.phone !== undefined ? updated.phone : cur.phone,
      updated.agency !== undefined ? updated.agency : cur.agency,
      updated.commission_terms !== undefined ? updated.commission_terms : cur.commission_terms,
      updated.notes !== undefined ? updated.notes : cur.notes,
      id
    ]
  );

  return { success: true, data: rows[0] };
}

export async function deleteAgentService(id) {
  const res = await query(`DELETE FROM public.pg_agents WHERE id = $1`, [id]);
  return { success: res.rowCount > 0 };
}
