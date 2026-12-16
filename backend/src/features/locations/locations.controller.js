import {
  listLocations,
  addLocation,
  editLocation,
  deleteLocation,
  listLocationRequests,
  submitLocationRequest,
  approveLocationRequestById,
  rejectLocationRequestById
} from './locations.service.js';

export async function listLocationsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listLocations() });
  } catch (err) {
    next(err);
  }
}

export async function addLocationHandler(req, res, next) {
  try {
    const result = await addLocation(req.body.name);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function editLocationHandler(req, res, next) {
  try {
    const result = await editLocation(req.params.id, req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteLocationHandler(req, res, next) {
  try {
    const resDel = await deleteLocation(req.params.id);
    if (!resDel.success) {
      return res
        .status(resDel.status || 404)
        .json({ success: false, ...resDel, message: resDel.message || 'Location not found.' });
    }
    res.json({ success: true, message: 'Location deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function listLocationRequestsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listLocationRequests() });
  } catch (err) {
    next(err);
  }
}

export async function submitLocationRequestHandler(req, res, next) {
  try {
    const result = await submitLocationRequest({
      name: req.body.name,
      requested_by: req.user.full_name || 'Staff Member'
    });
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function approveLocationRequestHandler(req, res, next) {
  try {
    const result = await approveLocationRequestById(req.params.id);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function rejectLocationRequestHandler(req, res, next) {
  try {
    const result = await rejectLocationRequestById(req.params.id);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}
