import pool from '../db/pool.js';
import { todayISO } from './date.js';

/**
 * Generates unique transaction IDs: PREFIX-YYYYMMDD-NNN
 * Example: SAL-20260520-001
 */
export async function generateTransactionId(prefix = 'TX') {
  const datePart = todayISO().replace(/-/g, '');
  const pattern = `${prefix}-${datePart}-%`;

  const { rows } = await pool.query(
    `SELECT id FROM transactions WHERE id LIKE $1 ORDER BY id DESC LIMIT 1`,
    [pattern]
  );

  let seq = 1;
  if (rows.length > 0) {
    const last = rows[0].id;
    const parts = last.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastSeq)) seq = lastSeq + 1;
  }

  return `${prefix}-${datePart}-${String(seq).padStart(3, '0')}`;
}
