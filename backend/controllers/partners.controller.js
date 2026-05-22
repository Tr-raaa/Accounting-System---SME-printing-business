import * as partnersService from '../services/partners.service.js';

export async function list(req, res) {
  const data = await partnersService.listPartners({ type: req.query.type });
  res.json({ success: true, data });
}

export async function create(req, res) {
  const data = await partnersService.createPartner(req.body);
  res.status(201).json({ success: true, data });
}

export async function getById(req, res) {
  const data = await partnersService.getPartnerById(req.params.id);
  res.json({ success: true, data });
}
