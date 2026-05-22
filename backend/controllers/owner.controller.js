import * as ownerService from '../services/owner.service.js';

export async function verify(req, res) {
  ownerService.verifyOwnerPassword(req.body.password);
  res.json({ success: true, message: 'Access granted' });
}

export async function addCapital(req, res) {
  const data = await ownerService.recordCapital(req.body);
  res.status(201).json({ success: true, data });
}

export async function addDrawing(req, res) {
  const data = await ownerService.recordDrawing(req.body);
  res.status(201).json({ success: true, data });
}
