import {
  listClients,
  getClientById,
  upsertClient,
  deleteClientById,
  getClientMatches
} from './clients.service.js';

export async function listClientsHandler(_req, res, next) {
  try {
    res.json({ success: true, data: await listClients() });
  } catch (err) {
    next(err);
  }
}

export async function getClientByIdHandler(req, res, next) {
  try {
    const client = await getClientById(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    res.json({ success: true, data: client });
  } catch (err) {
    next(err);
  }
}

export async function getClientMatchesHandler(req, res, next) {
  try {
    const matches = await getClientMatches(req.params.id);
    if (!matches) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateClientHandler(req, res, next) {
  try {
    const clientId = req.params.id;
    if (clientId && !(await getClientById(clientId))) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    const payload = {
      ...req.body,
      id: clientId
    };
    const saved = await upsertClient(payload, req.user);
    res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
}

export async function deleteClientHandler(req, res, next) {
  try {
    const deleted = await deleteClientById(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Client not found.' });
    }
    res.json({ success: true, message: 'Client deleted.' });
  } catch (err) {
    next(err);
  }
}
