import * as reportService from '../services/report.service.js';

export async function generalLedger(req, res) {
  const data = await reportService.getGeneralLedger(req.params.code, {
    dateFrom: req.query.date_from,
    dateTo: req.query.date_to,
  });
  res.json({ success: true, data });
}

export async function trialBalance(_req, res) {
  const data = await reportService.getTrialBalance();
  res.json({ success: true, data });
}

export async function balanceSheet(_req, res) {
  const data = await reportService.getBalanceSheet();
  res.json({ success: true, data });
}

export async function incomeStatement(req, res) {
  const data = await reportService.getIncomeStatement({
    dateFrom: req.query.date_from,
    dateTo: req.query.date_to,
  });
  res.json({ success: true, data });
}
