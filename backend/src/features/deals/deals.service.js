import crypto from 'crypto';
import { query, withTransaction } from '../../shared/database/db.js';

export async function listDeals() {
  const { rows } = await query(
    `SELECT data, client_id, assigned_staff_user_id, created_by_user_id, confirmed_by_user_id
     FROM public.pg_deals
     ORDER BY created_at DESC NULLS LAST`
  );
  return rows.map(row => ({
    ...row.data,
    client_id: row.client_id,
    assigned_staff_user_id: row.assigned_staff_user_id,
    created_by_user_id: row.created_by_user_id,
    confirmed_by_user_id: row.confirmed_by_user_id
  }));
}

export async function upsertDeal(payload, user) {
  const now = new Date().toISOString();
  if (!['admin', 'staff'].includes(user.role)) {
    const error = new Error('Only staff and administrators can confirm deals.');
    error.status = 403;
    throw error;
  }

  return withTransaction(async client => {
    let confirmingName = user.full_name;
    if (user.role === 'staff') {
      const { rows } = await client.query(
        `SELECT name FROM public.pg_staff_members WHERE user_id = $1 LIMIT 1`,
        [user.id]
      );
      confirmingName = rows[0]?.name || user.full_name;
    }

    const { rows: clientRows } = await client.query(
      `SELECT c.data, c.owner_user_id, u.full_name AS owner_name
       FROM public.pg_clients c
       LEFT JOIN public.app_users u ON u.id = c.owner_user_id
       WHERE c.id = $1
       LIMIT 1
       FOR SHARE OF c`,
      [payload.client_id]
    );
    const selectedClient = clientRows[0];
    if (!selectedClient || (user.role === 'staff' && selectedClient.owner_user_id !== user.id)) {
      const error = new Error('Select a client lead assigned to your account.');
      error.status = 400;
      throw error;
    }

    let existing = null;
    if (payload.id) {
      const { rows } = await client.query(
        `SELECT data, created_by_user_id, confirmed_by_user_id
         FROM public.pg_deals
         WHERE id = $1
         LIMIT 1`,
        [payload.id]
      );
      existing = rows[0] || null;
    }

    const existingData = existing?.data || {};
    const clientData = selectedClient.data || {};
    const id = existing ? payload.id : payload.id || `deal-${crypto.randomUUID()}`;
    const requirements = {
      category: clientData.category || '',
      bhk_required: clientData.bhk_required || '',
      budget_max: clientData.budget_max ?? null,
      preferred_location: clientData.preferred_location || '',
      furnishing_preference: clientData.furnishing_preference || '',
      move_in_date: clientData.move_in_date || ''
    };
    const dealObj = {
      ...existingData,
      ...payload,
      id,
      client_id: payload.client_id,
      client_name: clientData.name || '',
      client_phone: clientData.phone || '',
      client_requirements: requirements,
      assigned_staff_user_id: selectedClient.owner_user_id,
      assigned_staff_name: selectedClient.owner_name || '',
      created_by_user_id: existing?.created_by_user_id || user.id,
      created_by_name: existingData.created_by_name || confirmingName,
      confirmed_by_user_id: existing?.confirmed_by_user_id || user.id,
      confirmed_by_name: existingData.confirmed_by_name || confirmingName,
      visit_by:
        user.role === 'staff' ? confirmingName : payload.visit_by || existingData.visit_by || '',
      line_up_by:
        user.role === 'staff' ? confirmingName : payload.line_up_by || existingData.line_up_by || '',
      deal_confirmed_by:
        user.role === 'staff'
          ? confirmingName
          : payload.deal_confirmed_by || existingData.deal_confirmed_by || user.full_name,
      deal_date:
        payload.deal_date ||
        existingData.deal_date ||
        new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      created_at: existingData.created_at || payload.created_at || now,
      updated_at: now
    };

    await client.query(
      `INSERT INTO public.pg_deals
         (id, client_id, assigned_staff_user_id, created_by_user_id, confirmed_by_user_id,
          property_code, client_name, owner_name, monthly_rent, brokerage_amount, status,
          data, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13, NOW())
       ON CONFLICT (id)
       DO UPDATE SET
         client_id = EXCLUDED.client_id,
         assigned_staff_user_id = EXCLUDED.assigned_staff_user_id,
         property_code = EXCLUDED.property_code,
         client_name = EXCLUDED.client_name,
         owner_name = EXCLUDED.owner_name,
         monthly_rent = EXCLUDED.monthly_rent,
         brokerage_amount = EXCLUDED.brokerage_amount,
         status = EXCLUDED.status,
         data = EXCLUDED.data,
         updated_at = NOW()`,
      [
        id,
        dealObj.client_id,
        dealObj.assigned_staff_user_id,
        dealObj.created_by_user_id,
        dealObj.confirmed_by_user_id,
        dealObj.property_code || '',
        dealObj.client_name,
        dealObj.owner_name || '',
        dealObj.monthly_rent ? Number(dealObj.monthly_rent) : null,
        dealObj.brokerage_amount ? Number(dealObj.brokerage_amount) : null,
        dealObj.status || 'Closed',
        JSON.stringify(dealObj),
        dealObj.created_at
      ]
    );

    return dealObj;
  });
}

export async function deleteDealById(id) {
  const res = await query(`DELETE FROM public.pg_deals WHERE id = $1`, [id]);
  return res.rowCount > 0;
}

export function buildStaffPerformanceReport(staffList, deals) {
  const staff = staffList.map(member => {
    const name = member.name.trim().toLowerCase();
    const visitedDeals = deals.filter(
      deal => (deal.visit_by || '').trim().toLowerCase() === name
    );
    const linedUpDeals = deals.filter(
      deal => (deal.line_up_by || '').trim().toLowerCase() === name
    );
    const confirmedDeals = deals.filter(
      deal => (deal.deal_confirmed_by || '').trim().toLowerCase() === name
    );
    const receivedDeals = confirmedDeals.filter(deal =>
      ['received', 'paid'].includes((deal.brokerage_status || '').toLowerCase())
    );
    const rawTargetAmount =
      member.target_amount === null || member.target_amount === undefined
        ? null
        : Number(member.target_amount);
    const targetAmount =
      Number.isFinite(rawTargetAmount) && rawTargetAmount > 0 ? rawTargetAmount : null;
    const achievedAmount = receivedDeals.reduce(
      (sum, deal) => sum + (Number(deal.brokerage_amount) || 0),
      0
    );

    return {
      id: member.id,
      name: member.name,
      role: member.role,
      userId: member.user_id,
      accountName: member.account_name,
      accountStatus: member.account_status,
      visitsCount: visitedDeals.length,
      lineUpCount: linedUpDeals.length,
      confirmedCount: confirmedDeals.length,
      targetAmount,
      achievedAmount,
      attainmentPercent:
        targetAmount > 0 ? Math.round((achievedAmount / targetAmount) * 100) : null
    };
  });

  const configuredStaff = staff.filter(member => member.targetAmount !== null);
  const agencyTargetAmount =
    configuredStaff.length === staff.length && staff.length > 0
      ? configuredStaff.reduce((sum, member) => sum + member.targetAmount, 0)
      : null;
  const agencyAchievedAmount = staff.reduce(
    (sum, member) => sum + member.achievedAmount,
    0
  );

  return {
    staff,
    agency: {
      targetAmount: agencyTargetAmount,
      achievedAmount: agencyAchievedAmount,
      attainmentPercent:
        agencyTargetAmount > 0
          ? Math.round((agencyAchievedAmount / agencyTargetAmount) * 100)
          : null,
      configuredTargetCount: configuredStaff.length,
      staffCount: staff.length
    }
  };
}

export async function getStaffPerformanceReport(user) {
  const { rows: staffList } = await query(
    `SELECT profile.id, profile.name, profile.role, profile.user_id, profile.target_amount,
            linked_user.full_name AS account_name, linked_user.status AS account_status
     FROM public.pg_staff_members profile
     LEFT JOIN public.app_users linked_user ON linked_user.id = profile.user_id
     WHERE $1 = 'admin' OR profile.user_id = $2
     ORDER BY profile.created_at ASC`,
    [user.role, user.id]
  );
  const { rows: dealRows } = await query(
    `SELECT data, created_at
     FROM public.pg_deals
     WHERE created_at >= date_trunc('month', NOW())
       AND created_at < date_trunc('month', NOW()) + INTERVAL '1 month'`
  );
  const deals = dealRows.map(row => ({ ...row.data, created_at: row.created_at }));
  return buildStaffPerformanceReport(staffList, deals);
}
