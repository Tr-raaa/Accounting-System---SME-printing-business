import pool from '../db/pool.js';
import { prepareJournalLines } from './journal.service.js';
import { generateTransactionId } from '../utils/idGenerator.js';
import { formatDateISO } from '../utils/date.js';
import { roundAmount } from '../utils/roundAmount.js';

/**
 * Atomic write: one transaction header + journal lines.
 * Used by sales, purchases, expenses, AR payments (Phase 5–6).
 */
export async function createWithJournal(payload) {
  const {
    id,
    date,
    memo,
    type,
    partner_id = null,
    total_amount,
    remaining_balance = 0,
    lines,
    idPrefix = 'TX',
  } = payload;

  const journalLines = prepareJournalLines(lines);
  const txId = id || (await generateTransactionId(idPrefix));
  const txDate = formatDateISO(date);
  const total = roundAmount(total_amount);
  const remaining = roundAmount(remaining_balance ?? 0);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO transactions (id, date, memo, type, partner_id, total_amount, remaining_balance)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [txId, txDate, memo, type, partner_id, total, remaining]
    );

    for (const line of journalLines) {
      await client.query(
        `INSERT INTO journal_entries (transaction_id, account_code, entry_type, amount)
         VALUES ($1, $2, $3, $4)`,
        [txId, line.account_code, line.entry_type, roundAmount(line.amount)]
      );
    }

    await client.query('COMMIT');
    return getTransactionById(txId);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function listTransactions({ limit = 50, type, dateFrom, dateTo } = {}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (type) {
    conditions.push(`t.type = $${idx++}`);
    params.push(type);
  }
  if (dateFrom) {
    conditions.push(`t.date >= $${idx++}`);
    params.push(dateFrom);
  }
  if (dateTo) {
    conditions.push(`t.date <= $${idx++}`);
    params.push(dateTo);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit);

  const { rows } = await pool.query(
    `SELECT t.*, p.name AS partner_name
     FROM transactions t
     LEFT JOIN partners p ON p.id = t.partner_id
     ${where}
     ORDER BY t.date DESC, t.created_at DESC
     LIMIT $${idx}`,
    params
  );

  return rows;
}

export async function getTransactionById(id) {
  const txResult = await pool.query(
    `SELECT t.*, p.name AS partner_name
     FROM transactions t
     LEFT JOIN partners p ON p.id = t.partner_id
     WHERE t.id = $1`,
    [id]
  );

  if (txResult.rows.length === 0) {
    const err = new Error('Transaction not found');
    err.status = 404;
    throw err;
  }

  const journalResult = await pool.query(
    `SELECT je.*, a.name AS account_name, a.normal_balance
     FROM journal_entries je
     JOIN accounts a ON a.code = je.account_code
     WHERE je.transaction_id = $1
     ORDER BY je.entry_type DESC, je.account_code`,
    [id]
  );

  return {
    ...txResult.rows[0],
    journal_entries: journalResult.rows,
  };
}

export async function getRecentTransactions(limit = 10) {
  return listTransactions({ limit });
}
