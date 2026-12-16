import {
  listAgents,
  addAgentService,
  editAgentService,
  deleteAgentService
} from './agents.service.js';

export async function listAgentsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listAgents() });
  } catch (err) {
    next(err);
  }
}

export async function addAgentHandler(req, res, next) {
  try {
    const result = await addAgentService(req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function editAgentHandler(req, res, next) {
  try {
    const result = await editAgentService(req.params.id, req.body);
    if (!result.success) {
      return res.status(result.status || 400).json(result);
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteAgentHandler(req, res, next) {
  try {
    const result = await deleteAgentService(req.params.id);
    if (!result.success) {
      return res.status(404).json({ success: false, message: 'Agent not found.' });
    }
    res.json({ success: true, message: 'Agent deleted.' });
  } catch (err) {
    next(err);
  }
}
