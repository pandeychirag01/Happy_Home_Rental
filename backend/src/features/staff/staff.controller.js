import {
  listStaffMembers,
  addStaffMember,
  editStaffMember,
  deleteStaffMember
} from './staff.service.js';

export async function listStaffHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listStaffMembers() });
  } catch (err) {
    next(err);
  }
}

export async function addStaffHandler(req, res, next) {
  try {
    const result = await addStaffMember(req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function editStaffHandler(req, res, next) {
  try {
    const result = await editStaffMember(req.params.id, req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteStaffHandler(req, res, next) {
  try {
    const result = await deleteStaffMember(req.params.id);
    if (!result.success) {
      return res.status(404).json({ success: false, message: 'Staff member not found.' });
    }
    res.json({ success: true, message: 'Staff member removed.' });
  } catch (err) {
    next(err);
  }
}
