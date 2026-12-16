import { listShareHistory, addShareHistoryEntry } from './shareHistory.service.js';

export async function listShareHistoryHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listShareHistory() });
  } catch (err) {
    next(err);
  }
}

export async function addShareHistoryHandler(req, res, next) {
  try {
    const saved = await addShareHistoryEntry(req.body || {}, req.user);
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
}
