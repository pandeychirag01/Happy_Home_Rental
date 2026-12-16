import crypto from 'crypto';
import { query, withTransaction } from '../../shared/database/db.js';
import { deleteMediaFromCloudinary } from '../media/media.service.js';

function formatPropertyRow(row, includePrivateOwner = false) {
  if (!row) return null;
  const baseProp = row.data || {};

  if (!includePrivateOwner) {
    const {
      owner_name,
      owner_contact,
      owner_alternate_phone,
      internal_notes,
      owner_notes,
      agent_name,
      agent_phone,
      agent_agency,
      agent_notes,
      broker_name,
      broker_phone,
      broker_agency,
      broker_split_terms,
      brokerage_terms,
      broker_notes,
      referring_person,
      referring_person_name,
      referring_phone,
      referring_person_phone,
      reference_details,
      company_builder_name,
      company_contact_person,
      builder_contact_person,
      company_phone,
      company_notes,
      other_source_notes,
      display_owner_name,
      ...publicSafe
    } = baseProp;

    return {
      ...publicSafe,
      id: row.id,
      property_code: row.property_code || baseProp.property_code,
      owner_name: 'Verified Owner (Protected)',
      owner_contact: '',
      owner_alternate_phone: '',
      internal_notes: ''
    };
  }

  return {
    ...baseProp,
    id: row.id,
    property_code: row.property_code || baseProp.property_code,
    owner_name: row.owner_name || baseProp.display_owner_name || baseProp.owner_name || '',
    owner_contact: row.owner_contact || baseProp.owner_contact || '',
    owner_alternate_phone: row.owner_alternate_phone || baseProp.owner_alternate_phone || '',
    internal_notes: row.internal_notes || baseProp.internal_notes || ''
  };
}

export async function listProperties({ includePrivateOwner = false, filters = {} } = {}) {
  const { rows } = await query(
    `SELECT p.id, p.property_code, p.status, p.property_type, p.bhk, p.locality, p.location,
            p.monthly_rent, p.deposit, p.data, p.created_at, p.updated_at,
            o.owner_name, o.owner_contact, o.owner_alternate_phone, o.internal_notes
     FROM public.pg_properties p
     LEFT JOIN public.pg_property_owners o ON o.property_id = p.id
     ORDER BY p.created_at DESC NULLS LAST`
  );

  let list = rows.map(r => formatPropertyRow(r, includePrivateOwner));

  if (filters.status) {
    list = list.filter(p => p.status?.toLowerCase() === String(filters.status).toLowerCase());
  }
  if (filters.locality) {
    const locFilter = String(filters.locality).toLowerCase();
    list = list.filter(
      p =>
        (p.locality || '').toLowerCase() === locFilter ||
        (p.location || '').toLowerCase().includes(locFilter)
    );
  }
  if (filters.bhk) {
    list = list.filter(p => p.bhk === filters.bhk);
  }
  if (filters.propertyType) {
    list = list.filter(p => p.property_type === filters.propertyType);
  }

  return list;
}

export async function getPropertyByCodeOrId(codeOrId, { includePrivateOwner = false } = {}) {
  const target = (codeOrId || '').trim();
  if (!target) return null;

  const { rows } = await query(
    `SELECT p.id, p.property_code, p.status, p.property_type, p.bhk, p.locality, p.location,
            p.monthly_rent, p.deposit, p.data, p.created_at, p.updated_at,
            o.owner_name, o.owner_contact, o.owner_alternate_phone, o.internal_notes
     FROM public.pg_properties p
     LEFT JOIN public.pg_property_owners o ON o.property_id = p.id
     WHERE LOWER(p.id) = LOWER($1) OR LOWER(p.property_code) = LOWER($1)
     LIMIT 1`,
    [target]
  );

  if (!rows[0]) return null;
  return formatPropertyRow(rows[0], includePrivateOwner);
}

function toNullableNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function upsertProperty(payload) {
  const now = new Date().toISOString();

  const { id: savedId, removedMedia } = await withTransaction(async client => {
    let existingRow = null;
    if (payload.id) {
      const { rows } = await client.query(
        `SELECT p.*, o.owner_name, o.owner_contact, o.owner_alternate_phone, o.internal_notes
         FROM public.pg_properties p
         LEFT JOIN public.pg_property_owners o ON o.property_id = p.id
         WHERE p.id = $1 LIMIT 1`,
        [payload.id]
      );
      existingRow = rows[0] || null;
    }

    const isEdit = Boolean(existingRow);
    const id = isEdit ? payload.id : payload.id || `prop-${crypto.randomUUID()}`;

    const locCode = payload.locality
      ? payload.locality.replace(/[^a-zA-Z]/g, '').substring(0, 5).toUpperCase() || 'PROP'
      : 'PROP';
    const seq = crypto.randomInt(10, 100);
    const propertyCode =
      payload.property_code ||
      (isEdit ? existingRow.property_code : `PROP-${locCode}${seq}`);

    const {
      owner_name,
      owner_contact,
      owner_alternate_phone,
      internal_notes,
      ...propFields
    } = payload;

    const existingData = isEdit ? existingRow.data || {} : {};
    const propertyRecord = {
      ...existingData,
      ...propFields,
      id,
      property_code: propertyCode,
      display_owner_name:
        owner_name || payload.display_owner_name || existingData.display_owner_name || 'Owner',
      created_at: isEdit ? existingData.created_at || now : payload.created_at || now,
      updated_at: now
    };

    const previousMedia = Array.isArray(existingData.media) ? existingData.media : [];
    const nextMediaIds = new Set(
      (Array.isArray(propertyRecord.media) ? propertyRecord.media : [])
        .map(m => m?.public_id)
        .filter(Boolean)
    );
    const removed = previousMedia.filter(m => m?.public_id && !nextMediaIds.has(m.public_id));

    await client.query(
      `INSERT INTO public.pg_properties
         (id, property_code, status, property_type, bhk, locality, location, monthly_rent, deposit, data, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, NOW())
       ON CONFLICT (id)
       DO UPDATE SET
         property_code = EXCLUDED.property_code,
         status = EXCLUDED.status,
         property_type = EXCLUDED.property_type,
         bhk = EXCLUDED.bhk,
         locality = EXCLUDED.locality,
         location = EXCLUDED.location,
         monthly_rent = EXCLUDED.monthly_rent,
         deposit = EXCLUDED.deposit,
         data = EXCLUDED.data,
         updated_at = NOW()`,
      [
        id,
        propertyCode,
        propertyRecord.status || 'Available for Rent',
        propertyRecord.property_type || 'Flat / Apartment',
        propertyRecord.bhk || '',
        propertyRecord.locality || '',
        propertyRecord.location || '',
        toNullableNumber(propertyRecord.monthly_rent),
        toNullableNumber(propertyRecord.deposit),
        JSON.stringify(propertyRecord),
        propertyRecord.created_at
      ]
    );

    const effectiveOwnerName =
      owner_name !== undefined
        ? owner_name
        : existingRow?.owner_name || propertyRecord.display_owner_name || 'Owner';
    const effectiveOwnerContact =
      owner_contact !== undefined ? owner_contact : existingRow?.owner_contact || '';
    const effectiveAltPhone =
      owner_alternate_phone !== undefined
        ? owner_alternate_phone
        : existingRow?.owner_alternate_phone || '';
    const effectiveNotes =
      internal_notes !== undefined ? internal_notes : existingRow?.internal_notes || '';

    await client.query(
      `INSERT INTO public.pg_property_owners
         (property_id, owner_name, owner_contact, owner_alternate_phone, internal_notes, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (property_id)
       DO UPDATE SET
         owner_name = EXCLUDED.owner_name,
         owner_contact = EXCLUDED.owner_contact,
         owner_alternate_phone = EXCLUDED.owner_alternate_phone,
         internal_notes = EXCLUDED.internal_notes,
         updated_at = NOW()`,
      [id, effectiveOwnerName, effectiveOwnerContact, effectiveAltPhone, effectiveNotes]
    );

    return { id, removedMedia: removed };
  });

  if (removedMedia.length > 0) {
    await deleteMediaFromCloudinary(removedMedia);
  }

  return getPropertyByCodeOrId(savedId, { includePrivateOwner: true });
}

export async function deletePropertyById(id) {
  const { deleted, mediaToDelete } = await withTransaction(async client => {
    const { rows } = await client.query(
      `SELECT data FROM public.pg_properties WHERE id = $1 LIMIT 1`,
      [id]
    );
    const existingMedia = Array.isArray(rows[0]?.data?.media) ? rows[0].data.media : [];

    await client.query(`DELETE FROM public.pg_property_owners WHERE property_id = $1`, [id]);
    const res = await client.query(`DELETE FROM public.pg_properties WHERE id = $1`, [id]);
    return { deleted: res.rowCount > 0, mediaToDelete: existingMedia };
  });

  if (deleted && mediaToDelete.length > 0) {
    await deleteMediaFromCloudinary(mediaToDelete);
  }

  return deleted;
}
