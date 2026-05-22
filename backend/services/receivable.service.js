import pool from '../db/pool.js';
import { createWithJournal } from './transaction.service.js';
import { generateTransactionId } from '../utils/idGenerator.js';

export async function listReceivables() {
  const { rows } = await pool.query(
    `SELECT t.*, p.name AS partner_name
     FROM transactions t
     LEFT JOIN partners p ON p.id = t.partner_id
     WHERE t.remaining_balance > 0
     ORDER BY t.date DESC`
  );
  return rows;
}

export async function getReceivableDetail(transactionId) {
  const { rows } = await pool.query(
    `SELECT t.*, p.name AS partner_name
     FROM transactions t
     LEFT JOIN partners p ON p.id = t.partner_id
     WHERE t.id = $1 AND t.remaining_balance > 0`,
    [transactionId]
  );

  if (rows.length === 0) {
    const err = new Error('Receivable not found or already paid');
    err.status = 404;
    throw err;
  }

  const payments = await pool.query(
    `SELECT t.*
     FROM transactions t
     WHERE t.type = 'ar_payment'
       AND t.memo LIKE $1
     ORDER BY t.created_at`,
    [`%${transactionId}%`]
  );

  return { ...rows[0], payments: payments.rows };
}

/**
 * Record AR payment — full logic expanded in Phase 6.
 * Debit cash/bank, credit AR; reduce remaining_balance on original tx.
 */
export async function recordPayment({
  transaction_id,
  amount,
  payment_account = '101',
  memo,
}) {
  const payAmount = Math.round(Number(amount));
  if (payAmount <= 0) {
    const err = new Error('Payment amount must be positive');
    err.status = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const orig = await client.query(
      `SELECT * FROM transactions WHERE id = $1 FOR UPDATE`,
      [transaction_id]
    );
    if (orig.rows.length === 0) {
      const err = new Error('Original transaction not found');
      err.status = 404;
      throw err;
    }

    const original = orig.rows[0];
    const remaining = Number(original.remaining_balance);
    if (payAmount > remaining) {
      const err = new Error('Payment exceeds remaining balance');
      err.status = 400;
      throw err;
    }

    const newRemaining = remaining - payAmount;
    const paymentId = await generateTransactionId('ARP');

    await client.query(
      `INSERT INTO transactions (id, date, memo, type, partner_id, total_amount, remaining_balance)
       VALUES ($1, CURRENT_DATE, $2, 'ar_payment', $3, $4, 0)`,
      [
        paymentId,
        memo || `AR payment for ${transaction_id}`,
        original.partner_id,
        payAmount,
      ]
    );

    await client.query(
      `INSERT INTO journal_entries (transaction_id, account_code, entry_type, amount)
       VALUES ($1, $2, 'debit', $3), ($1, '104', 'credit', $3)`,
      [paymentId, payment_account, payAmount]
    );

    await client.query(
      `UPDATE transactions SET remaining_balance = $1 WHERE id = $2`,
      [newRemaining, transaction_id]
    );

    await client.query('COMMIT');

    return {
      payment_id: paymentId,
      original_transaction_id: transaction_id,
      amount_paid: payAmount,
      remaining_balance: newRemaining,
      fully_paid: newRemaining === 0,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
