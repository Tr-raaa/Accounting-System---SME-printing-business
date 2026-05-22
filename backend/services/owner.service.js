import { createWithJournal } from './transaction.service.js';
import { roundAmount } from '../utils/roundAmount.js';

export function verifyOwnerPassword(password) {
  const expected = process.env.OWNER_PASSWORD || 'owner123';
  if (!password || password !== expected) {
    const err = new Error('Invalid owner password');
    err.status = 401;
    throw err;
  }
  return true;
}

/** Owner invests capital: Debit Cash/Bank, Credit Owner's Capital (301) */
export async function recordCapital({
  password,
  amount,
  memo,
  date,
  payment_account = '101',
}) {
  verifyOwnerPassword(password);

  const total = roundAmount(amount);
  if (total <= 0) {
    const err = new Error('Amount must be positive');
    err.status = 400;
    throw err;
  }

  if (!['101', '102'].includes(payment_account)) {
    const err = new Error('Payment account must be 101 or 102');
    err.status = 400;
    throw err;
  }

  return createWithJournal({
    idPrefix: 'CAP',
    date,
    memo: memo?.trim() || 'Owner capital contribution',
    type: 'owner_capital',
    partner_id: null,
    total_amount: total,
    remaining_balance: 0,
    lines: [
      { account_code: payment_account, entry_type: 'debit', amount: total },
      { account_code: '301', entry_type: 'credit', amount: total },
    ],
  });
}

/** Owner drawing: Debit Owner's Drawings (302), Credit Cash/Bank */
export async function recordDrawing({
  password,
  amount,
  memo,
  date,
  payment_account = '101',
}) {
  verifyOwnerPassword(password);

  const total = roundAmount(amount);
  if (total <= 0) {
    const err = new Error('Amount must be positive');
    err.status = 400;
    throw err;
  }

  if (!['101', '102'].includes(payment_account)) {
    const err = new Error('Payment account must be 101 or 102');
    err.status = 400;
    throw err;
  }

  return createWithJournal({
    idPrefix: 'DRW',
    date,
    memo: memo?.trim() || 'Owner drawing',
    type: 'owner_drawing',
    partner_id: null,
    total_amount: total,
    remaining_balance: 0,
    lines: [
      { account_code: '302', entry_type: 'debit', amount: total },
      { account_code: payment_account, entry_type: 'credit', amount: total },
    ],
  });
}
