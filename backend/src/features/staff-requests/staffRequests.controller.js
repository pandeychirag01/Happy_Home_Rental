import {
  listStaffRequests,
  submitStaffRequest,
  approveStaffRequest,
  rejectStaffRequest
} from './staffRequests.service.js';

export async function listStaffRequestsHandler(_req, res, next) {
  try {
    const requests = await listStaffRequests();
    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
}

export async function submitStaffRequestHandler(req, res, next) {
  try {
    const result = await submitStaffRequest(req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function approveStaffRequestHandler(req, res, next) {
  try {
    const result = await approveStaffRequest(req.params.id, req.body, req.user);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function rejectStaffRequestHandler(req, res, next) {
  try {
    const result = await rejectStaffRequest(req.params.id, req.body, req.user);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}
