import * as receivableService from '../services/receivable.service.js';

export async function list(_req, res) {
  const data = await receivableService.listReceivables();
  res.json({ success: true, data });
}

export async function getById(req, res) {
  const data = await receivableService.getReceivableDetail(req.params.id);
  res.json({ success: true, data });
}

export async function recordPayment(req, res) {
  const data = await receivableService.recordPayment({
    transaction_id: req.params.id,
    ...req.body,
  });
  res.status(201).json({ success: true, data });
}
