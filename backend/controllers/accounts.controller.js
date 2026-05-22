import * as accountsService from '../services/accounts.service.js';

export async function list(req, res) {
  const data = await accountsService.listAccounts({
    classification: req.query.classification,
    account_group: req.query.account_group,
  });
  res.json({ success: true, data });
}

export async function getByCode(req, res) {
  const data = await accountsService.getAccountByCode(req.params.code);
  res.json({ success: true, data });
}
