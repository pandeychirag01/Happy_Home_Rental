import crypto from 'crypto';
import { query, withTransaction } from '../../shared/database/db.js';

export async function listLocations() {
  const { rows } = await query(
    `SELECT id, name, active FROM public.pg_locations ORDER BY name ASC`
  );
  return rows;
}

export async function addLocation(name, dbClient = null) {
  const executor = dbClient || { query };
  const trimmed = (name || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return { success: false, status: 400, message: 'Location name is required.' };

  const { rows: existing } = await executor.query(
    `SELECT id FROM public.pg_locations WHERE LOWER(name) = LOWER($1) LIMIT 1`,
    [trimmed]
  );
  if (existing.length > 0) {
    return {
      success: false,
      status: 409,
      message: `"${trimmed}" already exists in the location database.`
    };
  }

  const id = `loc-${crypto.randomUUID()}`;
  const { rows } = await executor.query(
    `INSERT INTO public.pg_locations (id, name, active, created_at)
     VALUES ($1, $2, TRUE, NOW())
     RETURNING id, name, active`,
    [id, trimmed]
  );

  return { success: true, data: rows[0] };
}

async function getLocationUsage(executor, name) {
  const [{ rows: propertyCount }, { rows: clientCount }] = await Promise.all([
    executor.query(
      `SELECT COUNT(*)::int AS count FROM public.pg_properties
       WHERE LOWER(COALESCE(NULLIF(locality, ''), data->>'locality', '')) = LOWER($1)
          OR POSITION(LOWER($1) IN LOWER(COALESCE(location, ''))) > 0`,
      [name]
    ),
    executor.query(
      `SELECT COUNT(*)::int AS count FROM public.pg_clients
       WHERE LOWER(COALESCE(data->>'locality', '')) = LOWER($1)
          OR data->'preferred_location' ? $1
          OR data->'preferred_locations' ? $1`,
      [name]
    )
  ]);
  return {
    linkedProperties: propertyCount[0].count,
    linkedClients: clientCount[0].count
  };
}

export async function editLocation(id, { name, active }) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT * FROM public.pg_locations WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (!found[0]) return { success: false, status: 404, message: 'Location not found.' };

    const nextName =
      name !== undefined ? String(name).trim().replace(/\s+/g, ' ') : found[0].name;
    if (!nextName) {
      return { success: false, status: 400, message: 'Location name is required.' };
    }
    const { rows: duplicate } = await client.query(
      `SELECT id FROM public.pg_locations
       WHERE LOWER(name) = LOWER($1) AND id <> $2 LIMIT 1`,
      [nextName, id]
    );
    if (duplicate.length > 0) {
      return { success: false, status: 409, message: `"${nextName}" already exists.` };
    }

    if (nextName !== found[0].name) {
      const { linkedProperties, linkedClients } = await getLocationUsage(client, found[0].name);
      if (linkedProperties || linkedClients) {
        return {
          success: false,
          status: 409,
          message: `This locality is linked to ${linkedProperties} properties and ${linkedClients} clients. Deactivate it instead of renaming it to preserve existing records.`
        };
      }
    }

    const nextActive = active !== undefined ? Boolean(active) : found[0].active;
    const { rows } = await client.query(
      `UPDATE public.pg_locations
       SET name = $1, active = $2
       WHERE id = $3
       RETURNING id, name, active`,
      [nextName, nextActive, id]
    );
    return { success: true, data: rows[0] };
  });
}

export async function deleteLocation(id) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT name FROM public.pg_locations WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (!found[0]) return { success: false, status: 404 };

    const localityName = found[0].name;
    const { linkedProperties, linkedClients } = await getLocationUsage(client, localityName);
    if (linkedProperties || linkedClients) {
      return {
        success: false,
        status: 409,
        linkedProperties,
        linkedClients,
        message: `This locality is linked to ${linkedProperties} propert${linkedProperties === 1 ? 'y' : 'ies'} and ${linkedClients} client record${linkedClients === 1 ? '' : 's'}. Deactivate it instead of deleting it.`
      };
    }

    const res = await client.query(`DELETE FROM public.pg_locations WHERE id = $1`, [id]);
    return { success: res.rowCount > 0 };
  });
}

export async function listLocationRequests() {
  const { rows } = await query(
    `SELECT id, name, requested_by, status, created_at
     FROM public.pg_location_requests
     ORDER BY created_at DESC NULLS LAST`
  );
  return rows;
}

export async function submitLocationRequest({ name, requested_by }) {
  const trimmed = (name || '').trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { success: false, status: 400, message: 'Please enter a valid location name.' };
  }

  const { rows: exists } = await query(
    `SELECT id FROM public.pg_locations WHERE LOWER(name) = LOWER($1) LIMIT 1`,
    [trimmed]
  );
  if (exists.length > 0) {
    return { success: false, status: 409, message: `Location "${trimmed}" already exists.` };
  }

  const { rows: pending } = await query(
    `SELECT id FROM public.pg_location_requests WHERE LOWER(name) = LOWER($1) AND status = 'pending' LIMIT 1`,
    [trimmed]
  );
  if (pending.length > 0) {
    return { success: false, status: 409, message: `A request for "${trimmed}" is already pending.` };
  }

  const id = `loc-req-${crypto.randomUUID()}`;
  const { rows } = await query(
    `INSERT INTO public.pg_location_requests (id, name, requested_by, status, created_at)
     VALUES ($1, $2, $3, 'pending', NOW())
     RETURNING id, name, requested_by, status, created_at`,
    [id, trimmed, requested_by || 'Staff Member']
  );

  return { success: true, data: rows[0] };
}

export async function approveLocationRequestById(requestId) {
  return withTransaction(async client => {
    const { rows: found } = await client.query(
      `SELECT * FROM public.pg_location_requests WHERE id = $1 LIMIT 1`,
      [requestId]
    );
    if (!found[0]) {
      return { success: false, status: 404, message: 'Location request not found.' };
    }

    const addRes = await addLocation(found[0].name, client);
    if (!addRes.success && addRes.status !== 409) {
      return addRes;
    }

    const { rows } = await client.query(
      `UPDATE public.pg_location_requests
       SET status = 'approved'
       WHERE id = $1
       RETURNING id, name, requested_by, status, created_at`,
      [requestId]
    );
    return { success: true, data: rows[0], location: addRes.data || null };
  });
}

export async function rejectLocationRequestById(requestId) {
  const { rows } = await query(
    `UPDATE public.pg_location_requests
     SET status = 'rejected'
     WHERE id = $1
     RETURNING id, name, requested_by, status, created_at`,
    [requestId]
  );
  if (!rows[0]) {
    return { success: false, status: 404, message: 'Location request not found.' };
  }
  return { success: true, data: rows[0] };
}
