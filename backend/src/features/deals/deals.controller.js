import {
  listDeals,
  upsertDeal,
  deleteDealById,
  getStaffPerformanceReport
} from './deals.service.js';

export async function listDealsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listDeals() });
  } catch (err) {
    next(err);
  }
}

export async function getStaffPerformanceHandler(req, res, next) {
  try {
    res.json({ success: true, data: await getStaffPerformanceReport(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateDealHandler(req, res, next) {
  try {
    const payload = {
      ...req.body,
      id: req.params.id || req.body?.id
    };
    const saved = await upsertDeal(payload, req.user);
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
}

export async function deleteDealHandler(req, res, next) {
  try {
    const deleted = await deleteDealById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Deal not found.' });
    }
    res.json({ success: true, message: 'Deal deleted.' });
  } catch (err) {
    next(err);
  }
}
