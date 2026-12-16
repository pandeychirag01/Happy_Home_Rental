import { Router } from 'express';
import { z } from 'zod';
import { query, getPgStatus } from '../../shared/database/db.js';
import { listProperties } from '../properties/properties.service.js';
import { listClients } from '../clients/clients.service.js';
import { listVisits } from '../visits/visits.service.js';
import { listDeals } from '../deals/deals.service.js';
import { listLocations, listLocationRequests } from '../locations/locations.service.js';
import { listAgents } from '../agents/agents.service.js';
import { listStaffMembers } from '../staff/staff.service.js';
import { listShareHistory } from '../share-history/shareHistory.service.js';
import { listStaffRequests } from '../staff-requests/staffRequests.service.js';
import { requireAdmin, requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

const updateDropdownSchema = z.object({
  items: z.array(z.string().trim().min(1)).default([])
});

async function getCustomDropdownsMap() {
  const { rows } = await query(`SELECT category_key, items FROM public.pg_custom_dropdowns`);
  const map = {};
  for (const r of rows) {
    map[r.category_key] = r.items;
  }
  return map;
}

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'Happy Home Rental API',
    database: getPgStatus(),
    timestamp: new Date().toISOString()
  });
});

router.get('/bootstrap', requireAuth, async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';

    const [
      properties,
      localities,
      customDropdowns,
      clients,
      visits,
      deals,
      shareHistory,
      locationRequests,
      staffList,
      agents,
      staffAccountRequests,
      workflowTasksRes
    ] = await Promise.all([
      listProperties({ includePrivateOwner: true }),
      listLocations(),
      getCustomDropdownsMap(),
      listClients(),
      listVisits(),
      listDeals(),
      listShareHistory(),
      listLocationRequests(),
      listStaffMembers(),
      listAgents(),
      isAdmin ? listStaffRequests() : Promise.resolve([]),
      query(`SELECT id, time, title, done FROM public.pg_workflow_tasks ORDER BY sort_order ASC`)
    ]);

    res.json({
      success: true,
      data: {
        user: req.user,
        properties,
        clients,
        visits,
        deals,
        shareHistory,
        localities,
        locationRequests,
        staffList,
        agents,
        staffAccountRequests,
        customDropdowns,
        workflowTasks: workflowTasksRes.rows || []
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/dropdowns', requireAuth, async (_req, res, next) => {
  try {
    res.json({ success: true, data: await getCustomDropdownsMap() });
  } catch (err) {
    next(err);
  }
});

router.put(
  '/dropdowns/:categoryKey',
  requireAdmin,
  validateBody(updateDropdownSchema),
  async (req, res, next) => {
    try {
      const { categoryKey } = req.params;
      await query(
        `INSERT INTO public.pg_custom_dropdowns (category_key, items, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (category_key)
         DO UPDATE SET items = EXCLUDED.items, updated_at = NOW()`,
        [categoryKey, JSON.stringify(req.body.items)]
      );
      res.json({ success: true, data: await getCustomDropdownsMap() });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/backup', requireAdmin, async (_req, res, next) => {
  try {
    const [properties, clients, visits, deals, localities, agents, staffList] = await Promise.all([
      listProperties({ includePrivateOwner: true }),
      listClients(),
      listVisits(),
      listDeals(),
      listLocations(),
      listAgents(),
      listStaffMembers()
    ]);

    res.json({
      success: true,
      data: {
        properties,
        clients,
        visits,
        deals,
        localities,
        agents,
        staffList,
        exportedAt: new Date().toISOString(),
        system: 'Happy Home Rental'
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
