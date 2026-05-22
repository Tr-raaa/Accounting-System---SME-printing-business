import { createWithJournal } from './transaction.service.js';
import { roundAmount } from '../utils/roundAmount.js';

const EXPENSE_TYPES = {
  salary: { expense: '503', type: 'expense_salary' },
  rent: { expense: '506', type: 'expense_rent' },
  electricity: { expense: '504', type: 'expense_electricity' },
  internet: { expense: '505', type: 'expense_internet' },
  repair: { expense: '502', type: 'expense_repair' },
  bank_fee: { expense: '508', type: 'expense_bank_fee' },
  misc: { expense: '509', type: 'expense_misc' },
};

const ALLOWED_PAYMENT = ['101', '102'];

export async function createExpense({
  category,
  memo,
  amount,
  payment_account,
  date,
}) {
  const config = EXPENSE_TYPES[category];
  if (!config) {
    const err = new Error(`Invalid expense category: ${category}`);
    err.status = 400;
    throw err;
  }

  if (!ALLOWED_PAYMENT.includes(payment_account)) {
    const err = new Error('Payment must be Cash (101) or Bank (102) only');
    err.status = 400;
    throw err;
  }

  const total = roundAmount(amount);

  return createWithJournal({
    idPrefix: 'EXP',
    date,
    memo: memo?.trim() || `Expense — ${category}`,
    type: config.type,
    partner_id: null,
    total_amount: total,
    remaining_balance: 0,
    lines: [
      { account_code: config.expense, entry_type: 'debit', amount: total },
      { account_code: payment_account, entry_type: 'credit', amount: total },
    ],
  });
}

export function getExpenseCategories() {
  return Object.keys(EXPENSE_TYPES);
}

export function buildExpenseJournal({ category, amount, payment_account }) {
  const config = EXPENSE_TYPES[category];
  if (!config) throw new Error(`Invalid expense category: ${category}`);
  const total = roundAmount(amount);
  return {
    lines: [
      { account_code: config.expense, entry_type: 'debit', amount: total },
      { account_code: payment_account, entry_type: 'credit', amount: total },
    ],
  };
}

export async function listExpenses(limit = 30) {
  const { listTransactions } = await import('./transaction.service.js');
  const rows = await listTransactions({ limit: 100 });
  return rows.filter((t) => t.type?.startsWith('expense_')).slice(0, limit);
}
