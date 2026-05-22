import * as generalJournalService from '../services/generalJournal.service.js';

export async function list(req, res) {
  const { date_from, date_to, limit } = req.query;
  const data = await generalJournalService.listGeneralJournals({
    date_from,
    date_to,
    limit: Number(limit) || 500,
  });
  res.json({ success: true, data });
}

export async function getOne(req, res) {
  const data = await generalJournalService.getGeneralJournal(req.params.id);
  res.json({ success: true, data });
}

export async function create(req, res) {
  const data = await generalJournalService.createGeneralJournal(req.body);
  res.status(201).json({ success: true, data });
}

export async function remove(req, res) {
  const data = await generalJournalService.deleteGeneralJournal(req.params.id);
  res.json({ success: true, data });
}
