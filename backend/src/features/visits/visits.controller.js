import { listVisits, upsertVisit, deleteVisitById } from './visits.service.js';

export async function listVisitsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listVisits() });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateVisitHandler(req, res, next) {
  try {
    const payload = {
      ...req.body,
      id: req.params.id || req.body?.id
    };
    const saved = await upsertVisit(payload, req.user);
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
}

export async function deleteVisitHandler(req, res, next) {
  try {
    const deleted = await deleteVisitById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Site visit not found.' });
    }
    res.json({ success: true, message: 'Site visit deleted.' });
  } catch (err) {
    next(err);
  }
}
