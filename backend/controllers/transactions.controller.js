import * as transactionService from '../services/transaction.service.js';
import * as saleService from '../services/sale.service.js';

export async function list(req, res) {
  const data = await transactionService.listTransactions({
    limit: Number(req.query.limit) || 50,
    type: req.query.type,
    dateFrom: req.query.date_from,
    dateTo: req.query.date_to,
  });
  res.json({ success: true, data });
}

export async function getById(req, res) {
  const data = await transactionService.getTransactionById(req.params.id);
  res.json({ success: true, data });
}

/** Preview journal lines before posting (Phase 5 UI) */
export async function previewSale(req, res) {
  const preview = await saleService.previewSale(req.body);
  res.json({ success: true, data: preview });
}

/** Post sale — full form in Phase 5 */
export async function createSale(req, res) {
  const data = await saleService.createSale(req.body);
  res.status(201).json({ success: true, data });
}

