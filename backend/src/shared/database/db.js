// import pg from 'pg';
// import bcrypt from 'bcryptjs';
// import { AsyncLocalStorage } from 'async_hooks';
// import { env } from '../../config/env.js';
// import {
//   DEFAULT_WORKFLOW_TASKS,
//   DEFAULT_CUSTOM_DROPDOWNS
// } from './seedDefaults.js';

// export function normalizePgConnectionString(rawUrl) {
//   if (!rawUrl) return '';
//   const trimmed = rawUrl.trim();
//   const match = trimmed.match(/^(postgres(?:ql)?:\/\/)([^:]+):(.+)@([^@]+)$/);
//   if (!match) return trimmed;
//   const [, protocol, user, rawPassword, hostAndDb] = match;
//   let decodedPass = rawPassword;
//   try {
//     decodedPass = decodeURIComponent(rawPassword);
//   } catch {
//     // Keep raw password if it contains an unencoded literal '%'
//   }
//   const encodedPass = encodeURIComponent(decodedPass);
//   return `${protocol}${user}:${encodedPass}@${hostAndDb}`;
// }

// export const PG_CONNECTION_STRING = normalizePgConnectionString(env.DATABASE_URL);
// const databaseUserContext = new AsyncLocalStorage();

// export const pgPool = new pg.Pool({
//   connectionString: PG_CONNECTION_STRING,
//   ssl: env.PG_SSL ? { rejectUnauthorized: env.PG_SSL_REJECT_UNAUTHORIZED } : false,
//   max: 15,
//   idleTimeoutMillis: 30000,
//   connectionTimeoutMillis: 10000
// });

// pgPool.on('error', err => {
//   console.warn('[PostgreSQL Pool Error]:', err.message);
// });

// export async function query(text, params = []) {
//   const user = databaseUserContext.getStore() || {};
//   const client = await pgPool.connect();
//   try {
//     await client.query('BEGIN');
//     await setDatabaseUserContext(client, user);
//     const result = await client.query(text, params);
//     await client.query('COMMIT');
//     return result;
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// }

// async function setDatabaseUserContext(client, user) {
//   await client.query('SET LOCAL ROLE happy_home_app_runtime');
//   await client.query(
//     `SELECT set_config('app.user_id', $1, TRUE), set_config('app.user_role', $2, TRUE)`,
//     [user.id || '', user.role || '']
//   );
// }

// export function withDatabaseUserContext(user, next) {
//   databaseUserContext.run(user || {}, next);
// }

// /**
//  * Runs a callback inside an atomic PostgreSQL transaction.
//  */
// export async function withTransaction(fn) {
//   const client = await pgPool.connect();
//   try {
//     await client.query('BEGIN');
//     const user = databaseUserContext.getStore() || {};
//     await setDatabaseUserContext(client, user);
//     const result = await fn(client);
//     await client.query('COMMIT');
//     return result;
//   } catch (err) {
//     await client.query('ROLLBACK');
//     throw err;
//   } finally {
//     client.release();
//   }
// }

// let isPgConnected = false;

// export function getPgStatus() {
//   return {
//     connected: isPgConnected,
//     engine: 'PostgreSQL (pg Pool)'
//   };
// }

// export async function initPostgresDb() {
//   const client = await pgPool.connect();
//   try {
//     await client.query(`
//       CREATE TABLE IF NOT EXISTS public.app_users (
//         id TEXT PRIMARY KEY,
//         email TEXT UNIQUE NOT NULL,
//         password_hash TEXT NOT NULL,
//         full_name TEXT NOT NULL,
//         role TEXT NOT NULL DEFAULT 'staff',
//         phone TEXT,
//         status TEXT NOT NULL DEFAULT 'active',
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_staff_requests (
//         id TEXT PRIMARY KEY,
//         full_name TEXT NOT NULL,
//         email TEXT NOT NULL,
//         phone TEXT,
//         reason TEXT,
//         status TEXT NOT NULL DEFAULT 'Pending',
//         admin_notes TEXT,
//         reviewed_by TEXT,
//         reviewed_at TIMESTAMPTZ,
//         data JSONB,
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_properties (
//         id TEXT PRIMARY KEY,
//         property_code TEXT,
//         status TEXT,
//         property_type TEXT,
//         bhk TEXT,
//         locality TEXT,
//         location TEXT,
//         monthly_rent NUMERIC,
//         deposit NUMERIC,
//         data JSONB NOT NULL,
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_property_owners (
//         property_id TEXT PRIMARY KEY,
//         owner_name TEXT,
//         owner_contact TEXT,
//         owner_alternate_phone TEXT,
//         internal_notes TEXT,
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_clients (
//         id TEXT PRIMARY KEY,
//         owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         name TEXT NOT NULL,
//         phone TEXT,
//         category TEXT,
//         budget_max NUMERIC,
//         bhk_required TEXT,
//         status TEXT,
//         data JSONB NOT NULL,
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_site_visits (
//         id TEXT PRIMARY KEY,
//         owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         client_name TEXT,
//         property_code TEXT,
//         visit_date TEXT,
//         status TEXT,
//         data JSONB NOT NULL,
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_deals (
//         id TEXT PRIMARY KEY,
//         client_id TEXT REFERENCES public.pg_clients(id) ON DELETE RESTRICT,
//         assigned_staff_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         created_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         confirmed_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         property_code TEXT,
//         client_name TEXT,
//         owner_name TEXT,
//         monthly_rent NUMERIC,
//         brokerage_amount NUMERIC,
//         status TEXT,
//         data JSONB NOT NULL,
//         created_at TIMESTAMPTZ DEFAULT NOW(),
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_locations (
//         id TEXT PRIMARY KEY,
//         name TEXT UNIQUE NOT NULL,
//         active BOOLEAN NOT NULL DEFAULT TRUE,
//         created_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_location_requests (
//         id TEXT PRIMARY KEY,
//         name TEXT NOT NULL,
//         requested_by TEXT,
//         status TEXT NOT NULL DEFAULT 'pending',
//         created_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_agents (
//         id TEXT PRIMARY KEY,
//         name TEXT NOT NULL,
//         phone TEXT,
//         agency TEXT,
//         commission_terms TEXT,
//         notes TEXT,
//         created_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_staff_members (
//         id TEXT PRIMARY KEY,
//         name TEXT NOT NULL,
//         phone TEXT,
//         role TEXT,
//         user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         target_amount NUMERIC,
//         created_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_share_history (
//         id TEXT PRIMARY KEY,
//         owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
//         client_name TEXT,
//         client_phone TEXT,
//         property_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
//         staff_agent TEXT,
//         channel TEXT DEFAULT 'WhatsApp',
//         status TEXT DEFAULT 'Prepared',
//         shared_at TIMESTAMPTZ DEFAULT NOW()
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_workflow_tasks (
//         id TEXT PRIMARY KEY,
//         time TEXT NOT NULL,
//         title TEXT NOT NULL,
//         done BOOLEAN NOT NULL DEFAULT FALSE,
//         sort_order INT NOT NULL DEFAULT 0
//       );

//       CREATE TABLE IF NOT EXISTS public.pg_custom_dropdowns (
//         category_key TEXT PRIMARY KEY,
//         items JSONB NOT NULL,
//         updated_at TIMESTAMPTZ DEFAULT NOW()
//       );
//     `);

//     await client.query(`
//       ALTER TABLE public.pg_clients ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
//       ALTER TABLE public.pg_site_visits ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
//       ALTER TABLE public.pg_share_history ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
//       ALTER TABLE public.pg_deals
//         ADD COLUMN IF NOT EXISTS client_id TEXT REFERENCES public.pg_clients(id) ON DELETE RESTRICT;
//       ALTER TABLE public.pg_deals
//         ADD COLUMN IF NOT EXISTS assigned_staff_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
//       ALTER TABLE public.pg_deals
//         ADD COLUMN IF NOT EXISTS created_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
//       ALTER TABLE public.pg_deals
//         ADD COLUMN IF NOT EXISTS confirmed_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
//       ALTER TABLE public.pg_staff_members
//         ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
//       ALTER TABLE public.pg_staff_members ADD COLUMN IF NOT EXISTS target_amount NUMERIC;
//       ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS admin_notes TEXT;
//       ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
//       ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
//       ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS data JSONB;
//       ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
//       ALTER TABLE public.pg_properties ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
//       ALTER TABLE public.pg_clients ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
//       ALTER TABLE public.pg_site_visits ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
//       ALTER TABLE public.pg_deals ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
//     `);

//     await client.query(`
//       WITH client_owner_matches AS (
//         SELECT
//           c.id AS client_id,
//           MIN(u.id) AS user_id
//         FROM public.pg_clients c
//         JOIN public.app_users u
//           ON LOWER(BTRIM(u.full_name)) = LOWER(BTRIM(COALESCE(
//             NULLIF(BTRIM(c.data->>'staff_name'), ''),
//             NULLIF(BTRIM(c.data->>'assigned_to'), ''),
//             NULLIF(BTRIM(c.data->>'created_by'), ''),
//             ''
//           )))
//          AND u.role = 'staff'
//         WHERE c.owner_user_id IS NULL
//         GROUP BY c.id
//         HAVING COUNT(DISTINCT u.id) = 1
//       )
//       UPDATE public.pg_clients c
//       SET owner_user_id = matches.user_id
//       FROM client_owner_matches matches
//       WHERE c.id = matches.client_id;

//       WITH staff_user_matches AS (
//         SELECT
//           s.id AS staff_id,
//           MIN(u.id) AS user_id
//         FROM public.pg_staff_members s
//         JOIN public.app_users u
//           ON LOWER(BTRIM(u.full_name)) = LOWER(BTRIM(s.name))
//          AND u.role = 'staff'
//         WHERE s.user_id IS NULL
//         GROUP BY s.id
//         HAVING COUNT(DISTINCT u.id) = 1
//       ),
//       unique_staff_matches AS (
//         SELECT user_id
//         FROM staff_user_matches
//         GROUP BY user_id
//         HAVING COUNT(*) = 1
//       )
//       UPDATE public.pg_staff_members s
//       SET user_id = matches.user_id
//       FROM staff_user_matches matches
//       JOIN unique_staff_matches unique_matches ON unique_matches.user_id = matches.user_id
//       WHERE s.id = matches.staff_id;

//       WITH unique_client_names AS (
//         SELECT LOWER(BTRIM(name)) AS client_name, MIN(id) AS client_id
//         FROM public.pg_clients
//         GROUP BY LOWER(BTRIM(name))
//         HAVING COUNT(*) = 1
//       )
//       UPDATE public.pg_deals d
//       SET client_id = clients.client_id
//       FROM unique_client_names clients
//       WHERE d.client_id IS NULL
//         AND LOWER(BTRIM(d.client_name)) = clients.client_name;
//       UPDATE public.pg_deals d
//       SET assigned_staff_user_id = c.owner_user_id
//       FROM public.pg_clients c
//       WHERE d.client_id = c.id
//         AND d.assigned_staff_user_id IS NULL
//         AND c.owner_user_id IS NOT NULL;

//       CREATE INDEX IF NOT EXISTS pg_clients_owner_user_id_idx
//         ON public.pg_clients(owner_user_id);
//       CREATE INDEX IF NOT EXISTS pg_deals_client_id_idx
//         ON public.pg_deals(client_id);
//       CREATE INDEX IF NOT EXISTS pg_deals_assigned_staff_user_id_idx
//         ON public.pg_deals(assigned_staff_user_id);
//       CREATE INDEX IF NOT EXISTS pg_site_visits_owner_user_id_idx
//         ON public.pg_site_visits(owner_user_id);
//       CREATE INDEX IF NOT EXISTS pg_share_history_owner_user_id_idx
//         ON public.pg_share_history(owner_user_id);
//       CREATE UNIQUE INDEX IF NOT EXISTS pg_staff_members_user_id_unique_idx
//         ON public.pg_staff_members(user_id)
//         WHERE user_id IS NOT NULL;

//       ALTER TABLE public.pg_clients ENABLE ROW LEVEL SECURITY;
//       ALTER TABLE public.pg_clients FORCE ROW LEVEL SECURITY;
//       DROP POLICY IF EXISTS pg_clients_select_policy ON public.pg_clients;
//       DROP POLICY IF EXISTS pg_clients_insert_policy ON public.pg_clients;
//       DROP POLICY IF EXISTS pg_clients_update_policy ON public.pg_clients;
//       DROP POLICY IF EXISTS pg_clients_delete_policy ON public.pg_clients;
//       CREATE POLICY pg_clients_select_policy ON public.pg_clients
//         FOR SELECT USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );
//       CREATE POLICY pg_clients_insert_policy ON public.pg_clients
//         FOR INSERT WITH CHECK (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );
//       CREATE POLICY pg_clients_update_policy ON public.pg_clients
//         FOR UPDATE USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         ) WITH CHECK (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );
//       CREATE POLICY pg_clients_delete_policy ON public.pg_clients
//         FOR DELETE USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );

//       ALTER TABLE public.pg_deals ENABLE ROW LEVEL SECURITY;
//       ALTER TABLE public.pg_deals FORCE ROW LEVEL SECURITY;
//       DROP POLICY IF EXISTS pg_deals_select_policy ON public.pg_deals;
//       DROP POLICY IF EXISTS pg_deals_admin_write_policy ON public.pg_deals;
//       DROP POLICY IF EXISTS pg_deals_staff_insert_policy ON public.pg_deals;
//       CREATE POLICY pg_deals_select_policy ON public.pg_deals
//         FOR SELECT USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR EXISTS (
//             SELECT 1 FROM public.pg_clients c
//             WHERE c.id = pg_deals.client_id
//               AND c.owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//           )
//         );
//       CREATE POLICY pg_deals_admin_write_policy ON public.pg_deals
//         FOR ALL USING (current_setting('app.user_role', TRUE) = 'admin')
//           WITH CHECK (
//             current_setting('app.user_role', TRUE) = 'admin'
//             AND client_id IS NOT NULL
//           );
//       CREATE POLICY pg_deals_staff_insert_policy ON public.pg_deals
//         FOR INSERT WITH CHECK (
//           current_setting('app.user_role', TRUE) = 'staff'
//           AND created_by_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//           AND confirmed_by_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//           AND assigned_staff_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//           AND EXISTS (
//             SELECT 1 FROM public.pg_clients c
//             WHERE c.id = pg_deals.client_id
//               AND c.owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//               AND c.owner_user_id = pg_deals.assigned_staff_user_id
//           )
//         );

//       ALTER TABLE public.pg_locations ENABLE ROW LEVEL SECURITY;
//       ALTER TABLE public.pg_locations FORCE ROW LEVEL SECURITY;
//       DROP POLICY IF EXISTS pg_locations_select_policy ON public.pg_locations;
//       DROP POLICY IF EXISTS pg_locations_admin_write_policy ON public.pg_locations;
//       CREATE POLICY pg_locations_select_policy ON public.pg_locations
//         FOR SELECT USING (
//           NULLIF(current_setting('app.user_id', TRUE), '') IS NOT NULL
//           AND (active OR current_setting('app.user_role', TRUE) = 'admin')
//         );
//       CREATE POLICY pg_locations_admin_write_policy ON public.pg_locations
//         FOR ALL USING (current_setting('app.user_role', TRUE) = 'admin')
//         WITH CHECK (current_setting('app.user_role', TRUE) = 'admin');

//       UPDATE public.pg_site_visits v
//       SET owner_user_id = c.owner_user_id
//       FROM public.pg_clients c
//       WHERE v.owner_user_id IS NULL
//         AND v.data->>'client_id' = c.id
//         AND c.owner_user_id IS NOT NULL;
//       WITH share_owner_matches AS (
//         SELECT h.id AS share_id, MIN(u.id) AS user_id
//         FROM public.pg_share_history h
//         JOIN public.app_users u
//           ON LOWER(BTRIM(h.staff_agent)) = LOWER(BTRIM(u.full_name))
//          AND u.role = 'staff'
//         WHERE h.owner_user_id IS NULL
//         GROUP BY h.id
//         HAVING COUNT(DISTINCT u.id) = 1
//       )
//       UPDATE public.pg_share_history h
//       SET owner_user_id = matches.user_id
//       FROM share_owner_matches matches
//       WHERE h.id = matches.share_id;

//       ALTER TABLE public.pg_site_visits ENABLE ROW LEVEL SECURITY;
//       ALTER TABLE public.pg_site_visits FORCE ROW LEVEL SECURITY;
//       DROP POLICY IF EXISTS pg_site_visits_access_policy ON public.pg_site_visits;
//       CREATE POLICY pg_site_visits_access_policy ON public.pg_site_visits
//         FOR ALL USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         ) WITH CHECK (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );

//       ALTER TABLE public.pg_share_history ENABLE ROW LEVEL SECURITY;
//       ALTER TABLE public.pg_share_history FORCE ROW LEVEL SECURITY;
//       DROP POLICY IF EXISTS pg_share_history_access_policy ON public.pg_share_history;
//       CREATE POLICY pg_share_history_access_policy ON public.pg_share_history
//         FOR ALL USING (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         ) WITH CHECK (
//           current_setting('app.user_role', TRUE) = 'admin'
//           OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
//         );

//       DO $$
//       BEGIN
//         CREATE ROLE happy_home_app_runtime NOLOGIN NOBYPASSRLS;
//       EXCEPTION
//         WHEN duplicate_object THEN NULL;
//       END
//       $$;
//       ALTER ROLE happy_home_app_runtime NOLOGIN NOBYPASSRLS;
//       GRANT USAGE ON SCHEMA public TO happy_home_app_runtime;
//       GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO happy_home_app_runtime;
//       ALTER DEFAULT PRIVILEGES FOR ROLE CURRENT_USER IN SCHEMA public
//         GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO happy_home_app_runtime;
//       GRANT happy_home_app_runtime TO CURRENT_USER;

//       UPDATE public.pg_custom_dropdowns
//       SET items = items
//         || CASE WHEN items @> '["1 RK"]'::jsonb THEN '[]'::jsonb ELSE '["1 RK"]'::jsonb END
//         || CASE WHEN items @> '["Office"]'::jsonb THEN '[]'::jsonb ELSE '["Office"]'::jsonb END
//         || CASE WHEN items @> '["Shop"]'::jsonb THEN '[]'::jsonb ELSE '["Shop"]'::jsonb END
//         || CASE WHEN items @> '["Godown"]'::jsonb THEN '[]'::jsonb ELSE '["Godown"]'::jsonb END,
//         updated_at = NOW()
//       WHERE category_key IN ('propertyTypes', 'bhkOptions');
//     `);

//     await seedInitialDataIfEmpty(client);
//     isPgConnected = true;
//     console.log('PostgreSQL tables ready.');
//   } finally {
//     client.release();
//   }
// }

// async function seedInitialDataIfEmpty(client) {
//   const { rows: adminCount } = await client.query(
//     `SELECT COUNT(*)::int AS cnt FROM public.app_users WHERE role = 'admin'`
//   );
//   if (adminCount[0].cnt === 0) {
//     if (env.INITIAL_ADMIN_PASSWORD) {
//       const adminHash = await bcrypt.hash(env.INITIAL_ADMIN_PASSWORD, 12);
//       await client.query(
//         `INSERT INTO public.app_users (id, email, password_hash, full_name, role, phone, status)
//          VALUES ('usr-admin-001', 'admin@happyhomerental.in', $1, 'Agency Administrator', 'admin', '', 'active')
//          ON CONFLICT (email) DO NOTHING`,
//         [adminHash]
//       );
//     } else {
//       console.warn(
//         '[Seed Notice] No admin account exists in app_users and INITIAL_ADMIN_PASSWORD is not set.'
//       );
//     }
//   }

//   const { rows: taskCount } = await client.query(`SELECT COUNT(*)::int AS cnt FROM public.pg_workflow_tasks`);
//   if (taskCount[0].cnt === 0) {
//     for (const t of DEFAULT_WORKFLOW_TASKS) {
//       await client.query(
//         `INSERT INTO public.pg_workflow_tasks (id, time, title, done, sort_order)
//          VALUES ($1, $2, $3, $4, $5)
//          ON CONFLICT (id) DO NOTHING`,
//         [t.id, t.time, t.title, t.done, t.sort_order]
//       );
//     }
//   }

//   const { rows: ddCount } = await client.query(`SELECT COUNT(*)::int AS cnt FROM public.pg_custom_dropdowns`);
//   if (ddCount[0].cnt === 0) {
//     for (const [key, items] of Object.entries(DEFAULT_CUSTOM_DROPDOWNS)) {
//       await client.query(
//         `INSERT INTO public.pg_custom_dropdowns (category_key, items, updated_at)
//          VALUES ($1, $2::jsonb, NOW())
//          ON CONFLICT (category_key) DO NOTHING`,
//         [key, JSON.stringify(items)]
//       );
//     }
//   }
// }


import pg from 'pg';
import bcrypt from 'bcryptjs';
import { AsyncLocalStorage } from 'async_hooks';
import { env } from '../../config/env.js';
import {
  DEFAULT_WORKFLOW_TASKS,
  DEFAULT_CUSTOM_DROPDOWNS
} from './seedDefaults.js';

export function normalizePgConnectionString(rawUrl) {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/^(postgres(?:ql)?:\/\/)([^:]+):(.+)@([^@]+)$/);

  let fullUrl = trimmed;
  if (match) {
    const [, protocol, user, rawPassword, hostAndDb] = match;
    let decodedPass = rawPassword;
    try {
      decodedPass = decodeURIComponent(rawPassword);
    } catch {
      // Keep raw password if it contains an unencoded literal '%'
    }
    const encodedPass = encodeURIComponent(decodedPass);
    fullUrl = `${protocol}${user}:${encodedPass}@${hostAndDb}`;
  }

  // Strip sslmode from query params so pg does not override our explicit ssl object
  try {
    const parsed = new URL(fullUrl);
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch {
    return fullUrl;
  }
}

function resolvePgSslConfig(rawUrl) {
  const rawPgSsl = String(process.env.PG_SSL ?? '').trim().toLowerCase();
  if (rawPgSsl === 'false' || rawPgSsl === '0') {
    return false;
  }

  const isLocalDb = /@(localhost|127\.0\.0\.1)(:|\/|$)/i.test(rawUrl || '');
  const urlRequestsSsl = /[?&]sslmode=(require|verify-ca|verify-full|prefer)/i.test(rawUrl || '');
  const useSsl = Boolean(env.PG_SSL) || urlRequestsSsl || !isLocalDb;

  if (!useSsl) {
    return false;
  }

  // Default to rejectUnauthorized: false for cloud self-signed certs unless explicitly set to 'true'
  const rawRejectUnauthorized = String(process.env.PG_SSL_REJECT_UNAUTHORIZED ?? '')
    .trim()
    .toLowerCase();
  const rejectUnauthorized =
    rawRejectUnauthorized === 'true' || rawRejectUnauthorized === '1';

  return { rejectUnauthorized };
}

export const PG_CONNECTION_STRING = normalizePgConnectionString(env.DATABASE_URL);
const PG_SSL_CONFIG = resolvePgSslConfig(env.DATABASE_URL);
const databaseUserContext = new AsyncLocalStorage();

export const pgPool = new pg.Pool({
  connectionString: PG_CONNECTION_STRING,
  ssl: PG_SSL_CONFIG,
  max: 15,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pgPool.on('error', err => {
  console.warn('[PostgreSQL Pool Error]:', err.message);
});

export async function query(text, params = []) {
  const user = databaseUserContext.getStore() || {};
  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');
    await setDatabaseUserContext(client, user);
    const result = await client.query(text, params);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function setDatabaseUserContext(client, user) {
  await client.query('SET LOCAL ROLE happy_home_app_runtime');
  await client.query(
    `SELECT set_config('app.user_id', $1, TRUE), set_config('app.user_role', $2, TRUE)`,
    [user.id || '', user.role || '']
  );
}

export function withDatabaseUserContext(user, next) {
  databaseUserContext.run(user || {}, next);
}

/**
 * Runs a callback inside an atomic PostgreSQL transaction.
 */
export async function withTransaction(fn) {
  const client = await pgPool.connect();
  try {
    await client.query('BEGIN');
    const user = databaseUserContext.getStore() || {};
    await setDatabaseUserContext(client, user);
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

let isPgConnected = false;

export function getPgStatus() {
  return {
    connected: isPgConnected,
    engine: 'PostgreSQL (pg Pool)'
  };
}

export async function initPostgresDb() {
  const client = await pgPool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.app_users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'staff',
        phone TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_staff_requests (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        reason TEXT,
        status TEXT NOT NULL DEFAULT 'Pending',
        admin_notes TEXT,
        reviewed_by TEXT,
        reviewed_at TIMESTAMPTZ,
        data JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_properties (
        id TEXT PRIMARY KEY,
        property_code TEXT,
        status TEXT,
        property_type TEXT,
        bhk TEXT,
        locality TEXT,
        location TEXT,
        monthly_rent NUMERIC,
        deposit NUMERIC,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_property_owners (
        property_id TEXT PRIMARY KEY,
        owner_name TEXT,
        owner_contact TEXT,
        owner_alternate_phone TEXT,
        internal_notes TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_clients (
        id TEXT PRIMARY KEY,
        owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        phone TEXT,
        category TEXT,
        budget_max NUMERIC,
        bhk_required TEXT,
        status TEXT,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_site_visits (
        id TEXT PRIMARY KEY,
        owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        client_name TEXT,
        property_code TEXT,
        visit_date TEXT,
        status TEXT,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_deals (
        id TEXT PRIMARY KEY,
        client_id TEXT REFERENCES public.pg_clients(id) ON DELETE RESTRICT,
        assigned_staff_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        created_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        confirmed_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        property_code TEXT,
        client_name TEXT,
        owner_name TEXT,
        monthly_rent NUMERIC,
        brokerage_amount NUMERIC,
        status TEXT,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_locations (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_location_requests (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        requested_by TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_agents (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT,
        agency TEXT,
        commission_terms TEXT,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_staff_members (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT,
        role TEXT,
        user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        target_amount NUMERIC,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_share_history (
        id TEXT PRIMARY KEY,
        owner_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL,
        client_name TEXT,
        client_phone TEXT,
        property_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
        staff_agent TEXT,
        channel TEXT DEFAULT 'WhatsApp',
        status TEXT DEFAULT 'Prepared',
        shared_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS public.pg_workflow_tasks (
        id TEXT PRIMARY KEY,
        time TEXT NOT NULL,
        title TEXT NOT NULL,
        done BOOLEAN NOT NULL DEFAULT FALSE,
        sort_order INT NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS public.pg_custom_dropdowns (
        category_key TEXT PRIMARY KEY,
        items JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      ALTER TABLE public.pg_clients ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
      ALTER TABLE public.pg_site_visits ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
      ALTER TABLE public.pg_share_history ADD COLUMN IF NOT EXISTS owner_user_id TEXT;
      ALTER TABLE public.pg_deals
        ADD COLUMN IF NOT EXISTS client_id TEXT REFERENCES public.pg_clients(id) ON DELETE RESTRICT;
      ALTER TABLE public.pg_deals
        ADD COLUMN IF NOT EXISTS assigned_staff_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
      ALTER TABLE public.pg_deals
        ADD COLUMN IF NOT EXISTS created_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
      ALTER TABLE public.pg_deals
        ADD COLUMN IF NOT EXISTS confirmed_by_user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
      ALTER TABLE public.pg_staff_members
        ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES public.app_users(id) ON DELETE SET NULL;
      ALTER TABLE public.pg_staff_members ADD COLUMN IF NOT EXISTS target_amount NUMERIC;
      ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS admin_notes TEXT;
      ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
      ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
      ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS data JSONB;
      ALTER TABLE public.pg_staff_requests ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE public.pg_properties ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE public.pg_clients ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE public.pg_site_visits ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
      ALTER TABLE public.pg_deals ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
    `);

    await client.query(`
      WITH client_owner_matches AS (
        SELECT
          c.id AS client_id,
          MIN(u.id) AS user_id
        FROM public.pg_clients c
        JOIN public.app_users u
          ON LOWER(BTRIM(u.full_name)) = LOWER(BTRIM(COALESCE(
            NULLIF(BTRIM(c.data->>'staff_name'), ''),
            NULLIF(BTRIM(c.data->>'assigned_to'), ''),
            NULLIF(BTRIM(c.data->>'created_by'), ''),
            ''
          )))
         AND u.role = 'staff'
        WHERE c.owner_user_id IS NULL
        GROUP BY c.id
        HAVING COUNT(DISTINCT u.id) = 1
      )
      UPDATE public.pg_clients c
      SET owner_user_id = matches.user_id
      FROM client_owner_matches matches
      WHERE c.id = matches.client_id;

      WITH staff_user_matches AS (
        SELECT
          s.id AS staff_id,
          MIN(u.id) AS user_id
        FROM public.pg_staff_members s
        JOIN public.app_users u
          ON LOWER(BTRIM(u.full_name)) = LOWER(BTRIM(s.name))
         AND u.role = 'staff'
        WHERE s.user_id IS NULL
        GROUP BY s.id
        HAVING COUNT(DISTINCT u.id) = 1
      ),
      unique_staff_matches AS (
        SELECT user_id
        FROM staff_user_matches
        GROUP BY user_id
        HAVING COUNT(*) = 1
      )
      UPDATE public.pg_staff_members s
      SET user_id = matches.user_id
      FROM staff_user_matches matches
      JOIN unique_staff_matches unique_matches ON unique_matches.user_id = matches.user_id
      WHERE s.id = matches.staff_id;

      WITH unique_client_names AS (
        SELECT LOWER(BTRIM(name)) AS client_name, MIN(id) AS client_id
        FROM public.pg_clients
        GROUP BY LOWER(BTRIM(name))
        HAVING COUNT(*) = 1
      )
      UPDATE public.pg_deals d
      SET client_id = clients.client_id
      FROM unique_client_names clients
      WHERE d.client_id IS NULL
        AND LOWER(BTRIM(d.client_name)) = clients.client_name;
      UPDATE public.pg_deals d
      SET assigned_staff_user_id = c.owner_user_id
      FROM public.pg_clients c
      WHERE d.client_id = c.id
        AND d.assigned_staff_user_id IS NULL
        AND c.owner_user_id IS NOT NULL;

      CREATE INDEX IF NOT EXISTS pg_clients_owner_user_id_idx
        ON public.pg_clients(owner_user_id);
      CREATE INDEX IF NOT EXISTS pg_deals_client_id_idx
        ON public.pg_deals(client_id);
      CREATE INDEX IF NOT EXISTS pg_deals_assigned_staff_user_id_idx
        ON public.pg_deals(assigned_staff_user_id);
      CREATE INDEX IF NOT EXISTS pg_site_visits_owner_user_id_idx
        ON public.pg_site_visits(owner_user_id);
      CREATE INDEX IF NOT EXISTS pg_share_history_owner_user_id_idx
        ON public.pg_share_history(owner_user_id);
      CREATE UNIQUE INDEX IF NOT EXISTS pg_staff_members_user_id_unique_idx
        ON public.pg_staff_members(user_id)
        WHERE user_id IS NOT NULL;

      ALTER TABLE public.pg_clients ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pg_clients FORCE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS pg_clients_select_policy ON public.pg_clients;
      DROP POLICY IF EXISTS pg_clients_insert_policy ON public.pg_clients;
      DROP POLICY IF EXISTS pg_clients_update_policy ON public.pg_clients;
      DROP POLICY IF EXISTS pg_clients_delete_policy ON public.pg_clients;
      CREATE POLICY pg_clients_select_policy ON public.pg_clients
        FOR SELECT USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );
      CREATE POLICY pg_clients_insert_policy ON public.pg_clients
        FOR INSERT WITH CHECK (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );
      CREATE POLICY pg_clients_update_policy ON public.pg_clients
        FOR UPDATE USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        ) WITH CHECK (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );
      CREATE POLICY pg_clients_delete_policy ON public.pg_clients
        FOR DELETE USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );

      ALTER TABLE public.pg_deals ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pg_deals FORCE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS pg_deals_select_policy ON public.pg_deals;
      DROP POLICY IF EXISTS pg_deals_admin_write_policy ON public.pg_deals;
      DROP POLICY IF EXISTS pg_deals_staff_insert_policy ON public.pg_deals;
      CREATE POLICY pg_deals_select_policy ON public.pg_deals
        FOR SELECT USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR EXISTS (
            SELECT 1 FROM public.pg_clients c
            WHERE c.id = pg_deals.client_id
              AND c.owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
          )
        );
      CREATE POLICY pg_deals_admin_write_policy ON public.pg_deals
        FOR ALL USING (current_setting('app.user_role', TRUE) = 'admin')
          WITH CHECK (
            current_setting('app.user_role', TRUE) = 'admin'
            AND client_id IS NOT NULL
          );
      CREATE POLICY pg_deals_staff_insert_policy ON public.pg_deals
        FOR INSERT WITH CHECK (
          current_setting('app.user_role', TRUE) = 'staff'
          AND created_by_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
          AND confirmed_by_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
          AND assigned_staff_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
          AND EXISTS (
            SELECT 1 FROM public.pg_clients c
            WHERE c.id = pg_deals.client_id
              AND c.owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
              AND c.owner_user_id = pg_deals.assigned_staff_user_id
          )
        );

      ALTER TABLE public.pg_locations ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pg_locations FORCE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS pg_locations_select_policy ON public.pg_locations;
      DROP POLICY IF EXISTS pg_locations_admin_write_policy ON public.pg_locations;
      CREATE POLICY pg_locations_select_policy ON public.pg_locations
        FOR SELECT USING (
          NULLIF(current_setting('app.user_id', TRUE), '') IS NOT NULL
          AND (active OR current_setting('app.user_role', TRUE) = 'admin')
        );
      CREATE POLICY pg_locations_admin_write_policy ON public.pg_locations
        FOR ALL USING (current_setting('app.user_role', TRUE) = 'admin')
        WITH CHECK (current_setting('app.user_role', TRUE) = 'admin');

      UPDATE public.pg_site_visits v
      SET owner_user_id = c.owner_user_id
      FROM public.pg_clients c
      WHERE v.owner_user_id IS NULL
        AND v.data->>'client_id' = c.id
        AND c.owner_user_id IS NOT NULL;
      WITH share_owner_matches AS (
        SELECT h.id AS share_id, MIN(u.id) AS user_id
        FROM public.pg_share_history h
        JOIN public.app_users u
          ON LOWER(BTRIM(h.staff_agent)) = LOWER(BTRIM(u.full_name))
         AND u.role = 'staff'
        WHERE h.owner_user_id IS NULL
        GROUP BY h.id
        HAVING COUNT(DISTINCT u.id) = 1
      )
      UPDATE public.pg_share_history h
      SET owner_user_id = matches.user_id
      FROM share_owner_matches matches
      WHERE h.id = matches.share_id;

      ALTER TABLE public.pg_site_visits ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pg_site_visits FORCE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS pg_site_visits_access_policy ON public.pg_site_visits;
      CREATE POLICY pg_site_visits_access_policy ON public.pg_site_visits
        FOR ALL USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        ) WITH CHECK (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );

      ALTER TABLE public.pg_share_history ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pg_share_history FORCE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS pg_share_history_access_policy ON public.pg_share_history;
      CREATE POLICY pg_share_history_access_policy ON public.pg_share_history
        FOR ALL USING (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        ) WITH CHECK (
          current_setting('app.user_role', TRUE) = 'admin'
          OR owner_user_id = NULLIF(current_setting('app.user_id', TRUE), '')
        );

      DO $$
      BEGIN
        CREATE ROLE happy_home_app_runtime NOLOGIN NOBYPASSRLS;
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END
      $$;
      ALTER ROLE happy_home_app_runtime NOLOGIN NOBYPASSRLS;
      GRANT USAGE ON SCHEMA public TO happy_home_app_runtime;
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO happy_home_app_runtime;
      ALTER DEFAULT PRIVILEGES FOR ROLE CURRENT_USER IN SCHEMA public
        GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO happy_home_app_runtime;
      GRANT happy_home_app_runtime TO CURRENT_USER;

      UPDATE public.pg_custom_dropdowns
      SET items = items
        || CASE WHEN items @> '["1 RK"]'::jsonb THEN '[]'::jsonb ELSE '["1 RK"]'::jsonb END
        || CASE WHEN items @> '["Office"]'::jsonb THEN '[]'::jsonb ELSE '["Office"]'::jsonb END
        || CASE WHEN items @> '["Shop"]'::jsonb THEN '[]'::jsonb ELSE '["Shop"]'::jsonb END
        || CASE WHEN items @> '["Godown"]'::jsonb THEN '[]'::jsonb ELSE '["Godown"]'::jsonb END,
        updated_at = NOW()
      WHERE category_key IN ('propertyTypes', 'bhkOptions');
    `);

    await seedInitialDataIfEmpty(client);
    isPgConnected = true;
    console.log('PostgreSQL tables ready.');
  } finally {
    client.release();
  }
}

async function seedInitialDataIfEmpty(client) {
  const { rows: adminCount } = await client.query(
    `SELECT COUNT(*)::int AS cnt FROM public.app_users WHERE role = 'admin'`
  );
  if (adminCount[0].cnt === 0) {
    if (env.INITIAL_ADMIN_PASSWORD) {
      const adminHash = await bcrypt.hash(env.INITIAL_ADMIN_PASSWORD, 12);
      await client.query(
        `INSERT INTO public.app_users (id, email, password_hash, full_name, role, phone, status)
         VALUES ('usr-admin-001', 'admin@happyhomerental.in', $1, 'Agency Administrator', 'admin', '', 'active')
         ON CONFLICT (email) DO NOTHING`,
        [adminHash]
      );
    } else {
      console.warn(
        '[Seed Notice] No admin account exists in app_users and INITIAL_ADMIN_PASSWORD is not set.'
      );
    }
  }

  const { rows: taskCount } = await client.query(`SELECT COUNT(*)::int AS cnt FROM public.pg_workflow_tasks`);
  if (taskCount[0].cnt === 0) {
    for (const t of DEFAULT_WORKFLOW_TASKS) {
      await client.query(
        `INSERT INTO public.pg_workflow_tasks (id, time, title, done, sort_order)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [t.id, t.time, t.title, t.done, t.sort_order]
      );
    }
  }

  const { rows: ddCount } = await client.query(`SELECT COUNT(*)::int AS cnt FROM public.pg_custom_dropdowns`);
  if (ddCount[0].cnt === 0) {
    for (const [key, items] of Object.entries(DEFAULT_CUSTOM_DROPDOWNS)) {
      await client.query(
        `INSERT INTO public.pg_custom_dropdowns (category_key, items, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (category_key) DO NOTHING`,
        [key, JSON.stringify(items)]
      );
    }
  }
}