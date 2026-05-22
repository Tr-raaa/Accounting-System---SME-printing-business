import pool from '../db/pool.js';
import { generateTransactionId } from '../utils/idGenerator.js';
import { validateJournalLines } from '../utils/accounting.js';

// Human-readable label for each transaction type
const TYPE_LABELS = {
  sale_atk:            'Sale — Stationery (ATK)',
  sale_photocopy:      'Sale — Photocopy & Print',
  sale_custom_print:   'Sale — Custom Printing',
  sale_other:          'Sale — Other Income',
  sale_credit:         'Sale — Credit (Receivable)',
  purchase_atk:        'Purchase — ATK / Stationery',
  purchase_supplies:   'Purchase — Supplies',
  expense_salary:      'Expense — Salaries',
  expense_rent:        'Expense — Rent',
  expense_electricity: 'Expense — Electricity',
  expense_internet:    'Expense — Internet',
  expense_repair:      'Expense — Machine Service',
  expense_bank_fee:    'Expense — Bank Fees',
  expense_misc:        'Expense — Miscellaneous',
  ar_payment:          'AR Payment',
  owner_capital:       'Owner Capital',
  owner_drawing:       'Owner Drawing',
  opening_balance:     'Opening Balance',
  general_journal:     'Journal Adjustment',
};

/**
 * List ALL transactions (every type) as a general journal,
 * with optional date range filter. Sorted by date ASC (oldest first)
 * so the journal reads chronologically.
 */
export async function listGeneralJournals({ date_from, date_to, limit = 1000 } = {}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (date_from) {
    conditions.push(`t.date >= $${idx++}`);
    params.push(date_from);
  }
  if (date_to) {
    conditions.push(`t.date <= $${idx++}`);
    params.push(date_to);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(limit);

  const { rows } = await pool.query(
    `SELECT
       t.id,
       t.date,
       t.memo,
       t.type,
       t.total_amount,
       t.created_at,
       p.name AS partner_name,
       json_agg(
         json_build_object(
           'account_code', je.account_code,
           'account_name', a.name,
           'entry_type',   je.entry_type,
           'amount',       je.amount
         ) ORDER BY je.entry_type DESC, je.id
       ) AS lines
     FROM transactions t
     JOIN journal_entries je ON je.transaction_id = t.id
     JOIN accounts a ON a.code = je.account_code
     LEFT JOIN partners p ON p.id = t.partner_id
     ${where}
     GROUP BY t.id, p.name
     ORDER BY t.date ASC, t.created_at ASC
     LIMIT $${idx}`,
    params
  );

  return rows.map((r) => ({
    ...r,
    type_label: TYPE_LABELS[r.type] || r.type,
  }));
}

/**
 * Get a single general journal entry by ID (any type).
 */
export async function getGeneralJournal(id) {
  const { rows } = await pool.query(
    `SELECT
       t.id,
       t.date,
       t.memo,
       t.type,
       t.total_amount,
       t.created_at,
       json_agg(
         json_build_object(
           'account_code', je.account_code,
           'account_name', a.name,
           'entry_type',   je.entry_type,
           'amount',       je.amount
         ) ORDER BY je.entry_type DESC, je.id
       ) AS lines
     FROM transactions t
     JOIN journal_entries je ON je.transaction_id = t.id
     JOIN accounts a ON a.code = je.account_code
     WHERE t.id = $1
     GROUP BY t.id`,
    [id]
  );
  if (!rows.length) {
    const err = new Error('Journal entry not found');
    err.status = 404;
    throw err;
  }
  return { ...rows[0], type_label: TYPE_LABELS[rows[0].type] || rows[0].type };
}

/**
 * Create a manual general journal adjustment entry.
 */
export async function createGeneralJournal({ date, memo, lines }) {
  const { totalDebit } = validateJournalLines(lines);

  const id = await generateTransactionId('JU');
  const entryDate = date || new Date().toISOString().slice(0, 10);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO transactions (id, date, memo, type, total_amount, remaining_balance)
       VALUES ($1, $2, $3, 'general_journal', $4, 0)`,
      [id, entryDate, memo.trim(), totalDebit]
    );

    for (const line of lines) {
      await client.query(
        `INSERT INTO journal_entries (transaction_id, account_code, entry_type, amount)
         VALUES ($1, $2, $3, $4)`,
        [id, String(line.account_code), line.entry_type, Number(line.amount)]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  return getGeneralJournal(id);
}

/**
 * Delete a manual general journal entry only (type = 'general_journal').
 * Other transaction types are protected from deletion here.
 */
export async function deleteGeneralJournal(id) {
  const { rowCount } = await pool.query(
    `DELETE FROM transactions WHERE id = $1 AND type = 'general_journal'`,
    [id]
  );
  if (!rowCount) {
    const err = new Error(
      'Entry not found or cannot be deleted (only manual journal adjustments can be deleted here)'
    );
    err.status = 404;
    throw err;
  }
  return { id, deleted: true };
}
