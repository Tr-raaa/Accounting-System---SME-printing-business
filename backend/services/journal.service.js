import { validateJournalLines } from '../utils/accounting.js';

/**
 * Normalizes journal line objects for database insert.
 * @param {Array<{ account_code: string, entry_type: 'debit'|'credit', amount: number }>} lines
 */
export function prepareJournalLines(lines) {
  validateJournalLines(lines);
  return lines.map((line) => ({
    account_code: String(line.account_code),
    entry_type: line.entry_type,
    amount: Number(line.amount),
  }));
}

export function validateBalance(lines) {
  return validateJournalLines(lines);
}
