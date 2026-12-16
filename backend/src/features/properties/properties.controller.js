import {
  listProperties,
  getPropertyByCodeOrId,
  upsertProperty,
  deletePropertyById
} from './properties.service.js';

export async function listPropertiesHandler(req, res, next) {
  try {
    const data = await listProperties({
      includePrivateOwner: true,
      filters: req.query || {}
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getPublicGalleryPropertyHandler(req, res, next) {
  try {
    const property = await getPropertyByCodeOrId(req.params.code, {
      includePrivateOwner: false
    });
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }
    res.json({ success: true, data: property });
  } catch (err) {
    next(err);
  }
}

export async function getPropertyByIdHandler(req, res, next) {
  try {
    const property = await getPropertyByCodeOrId(req.params.id, {
      includePrivateOwner: true
    });
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }
    res.json({ success: true, data: property });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdatePropertyHandler(req, res, next) {
  try {
    const payload = {
      ...req.body,
      id: req.params.id || req.body?.id
    };
    const saved = await upsertProperty(payload);
    res.json({
      success: true,
      data: saved,
      message: 'Property saved successfully.'
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePropertyStatusHandler(req, res, next) {
  try {
    const existing = await getPropertyByCodeOrId(req.params.id, { includePrivateOwner: true });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }
    const saved = await upsertProperty({ ...existing, status: req.body.status });
    res.json({
      success: true,
      data: saved,
      message: 'Property status updated.'
    });
  } catch (err) {
    next(err);
  }
}

export async function deletePropertyHandler(req, res, next) {
  try {
    const deleted = await deletePropertyById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Property not found.' });
    }
    res.json({ success: true, message: 'Property deleted.' });
  } catch (err) {
    next(err);
  }
}
