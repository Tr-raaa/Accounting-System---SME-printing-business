import * as purchaseService from '../services/purchase.service.js';

export async function list(req, res) {
  const data = await purchaseService.listPurchases(
    Number(req.query.limit) || 30
  );
  res.json({ success: true, data });
}

export async function create(req, res) {
  const data = await purchaseService.createPurchase(req.body);
  res.status(201).json({ success: true, data });
}
