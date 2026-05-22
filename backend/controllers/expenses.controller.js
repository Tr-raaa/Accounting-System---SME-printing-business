import * as expenseService from '../services/expense.service.js';

export async function listCategories(_req, res) {
  res.json({
    success: true,
    data: expenseService.getExpenseCategories(),
  });
}

export async function list(req, res) {
  const data = await expenseService.listExpenses(Number(req.query.limit) || 30);
  res.json({ success: true, data });
}

export async function preview(req, res) {
  const preview = expenseService.buildExpenseJournal(req.body);
  res.json({ success: true, data: preview });
}

export async function create(req, res) {
  const data = await expenseService.createExpense(req.body);
  res.status(201).json({ success: true, data });
}
