import pool from '../db/pool.js';
import { computeBalance } from '../utils/accounting.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Fetch every account with its raw debit/credit totals and a signed balance.
 * balance = computeBalance(normal_balance, total_debit, total_credit)
 *   debit-normal  accounts: balance = totalDebit  - totalCredit  (positive = has value)
 *   credit-normal accounts: balance = totalCredit - totalDebit   (positive = has value)
 */
async function getAccountTotals() {
  const { rows } = await pool.query(
    `SELECT
       a.code,
       a.name,
       a.normal_balance,
       a.classification,
       a.account_group,
       COALESCE(SUM(CASE WHEN je.entry_type = 'debit'  THEN je.amount ELSE 0 END), 0) AS total_debit,
       COALESCE(SUM(CASE WHEN je.entry_type = 'credit' THEN je.amount ELSE 0 END), 0) AS total_credit
     FROM accounts a
     LEFT JOIN journal_entries je ON je.account_code = a.code
     GROUP BY a.code, a.name, a.normal_balance, a.classification, a.account_group
     ORDER BY a.code`
  );

  return rows.map((row) => ({
    ...row,
    total_debit:  Number(row.total_debit),
    total_credit: Number(row.total_credit),
    balance: computeBalance(row.normal_balance, row.total_debit, row.total_credit),
  }));
}

/**
 * Determine how an account contributes to its section total.
 *
 * Every classification has an "expected" normal balance:
 *   Asset / Expense             → debit-normal
 *   Liability / Equity / Revenue → credit-normal
 *
 * A regular account matches its classification's expected normal balance.
 * Its balance is already a positive number when it has value, so it adds +balance.
 *
 * A contra account has the OPPOSITE normal balance to its classification:
 *   108  Accumulated Depreciation  → credit-normal inside Asset   (contra-asset)
 *   302  Owner's Drawings          → debit-normal  inside Equity  (contra-equity)
 * These must be subtracted from their section total, so contribution = -balance.
 */
const EXPECTED_NORMAL = {
  Asset:     'debit',
  Expense:   'debit',
  Liability: 'credit',
  Equity:    'credit',
  Revenue:   'credit',
};

function sectionContribution(account) {
  const expected = EXPECTED_NORMAL[account.classification];
  const isContra = account.normal_balance !== expected;
  return isContra ? -account.balance : account.balance;
}

// ---------------------------------------------------------------------------
// Trial Balance
// ---------------------------------------------------------------------------

export async function getTrialBalance() {
  const accounts = await getAccountTotals();
  const active = accounts.filter((a) => a.total_debit > 0 || a.total_credit > 0);

  const lines = active.map((a) => {
    if (a.normal_balance === 'debit') {
      return {
        code: a.code,
        name: a.name,
        debit:  a.balance > 0 ? a.balance : 0,
        credit: a.balance < 0 ? Math.abs(a.balance) : 0,
      };
    }
    return {
      code: a.code,
      name: a.name,
      debit:  a.balance < 0 ? Math.abs(a.balance) : 0,
      credit: a.balance > 0 ? a.balance : 0,
    };
  });

  const sumDebit  = lines.reduce((s, l) => s + l.debit,  0);
  const sumCredit = lines.reduce((s, l) => s + l.credit, 0);

  return {
    lines,
    total_debit:  sumDebit,
    total_credit: sumCredit,
    balanced: Math.abs(sumDebit - sumCredit) < 0.01,
  };
}

// ---------------------------------------------------------------------------
// General Ledger
// ---------------------------------------------------------------------------

export async function getGeneralLedger(accountCode, { dateFrom, dateTo } = {}) {
  const conditions = ['je.account_code = $1'];
  const params = [accountCode];
  let idx = 2;

  if (dateFrom) { conditions.push(`t.date >= $${idx++}`); params.push(dateFrom); }
  if (dateTo)   { conditions.push(`t.date <= $${idx++}`); params.push(dateTo); }

  const accountResult = await pool.query(
    `SELECT * FROM accounts WHERE code = $1`,
    [accountCode]
  );
  if (accountResult.rows.length === 0) {
    const err = new Error('Account not found');
    err.status = 404;
    throw err;
  }
  const account = accountResult.rows[0];

  const { rows } = await pool.query(
    `SELECT t.date, t.id AS transaction_id, t.memo, t.type,
            je.entry_type, je.amount
     FROM journal_entries je
     JOIN transactions t ON t.id = je.transaction_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY t.date, t.created_at, je.id`,
    params
  );

  let running = 0;
  const entries = rows.map((row) => {
    const debit  = row.entry_type === 'debit'  ? Number(row.amount) : 0;
    const credit = row.entry_type === 'credit' ? Number(row.amount) : 0;
    running += account.normal_balance === 'debit'
      ? debit - credit
      : credit - debit;
    return { ...row, debit, credit, running_balance: running };
  });

  return { account, entries };
}

// ---------------------------------------------------------------------------
// Balance Sheet
// ---------------------------------------------------------------------------

export async function getBalanceSheet() {
  const accounts = await getAccountTotals();

  // Split by classification
  const assets      = accounts.filter((a) => a.classification === 'Asset');
  const liabilities = accounts.filter((a) => a.classification === 'Liability');
  const equity      = accounts.filter((a) => a.classification === 'Equity');

  // Annotate each account with its contra flag and signed display value
  const annotate = (list) =>
    list.map((a) => {
      const isContra = a.normal_balance !== EXPECTED_NORMAL[a.classification];
      return {
        ...a,
        is_contra: isContra,
        // display_balance: always a positive magnitude; UI uses is_contra for styling
        display_balance: a.balance,
        contribution: sectionContribution(a),
      };
    });

  const annotatedAssets      = annotate(assets);
  const annotatedLiabilities = annotate(liabilities);
  const annotatedEquity      = annotate(equity);

  // Section totals using signed contributions (contra accounts subtract)
  const totalAssets      = annotatedAssets.reduce((s, a) => s + a.contribution, 0);
  const totalLiabilities = annotatedLiabilities.reduce((s, a) => s + a.contribution, 0);

  // Current-period net profit: revenue credits minus expense debits
  // This is the P&L result that hasn't yet been closed to Retained Earnings (303).
  // It must be included in equity so that Assets = Liabilities + Equity holds.
  const profitResult = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN a.classification = 'Revenue' AND je.entry_type = 'credit' THEN je.amount
                        WHEN a.classification = 'Revenue' AND je.entry_type = 'debit'  THEN -je.amount
                        ELSE 0 END), 0) AS total_revenue,
       COALESCE(SUM(CASE WHEN a.classification = 'Expense' AND je.entry_type = 'debit'  THEN je.amount
                        WHEN a.classification = 'Expense' AND je.entry_type = 'credit' THEN -je.amount
                        ELSE 0 END), 0) AS total_expense
     FROM journal_entries je
     JOIN accounts a ON a.code = je.account_code`
  );
  const netProfit = Number(profitResult.rows[0].total_revenue) - Number(profitResult.rows[0].total_expense);

  const equityFromLedger = annotatedEquity.reduce((s, a) => s + a.contribution, 0);
  const totalEquity = equityFromLedger + netProfit;

  return {
    assets:      annotatedAssets,
    liabilities: annotatedLiabilities,
    equity:      annotatedEquity,
    net_profit:  netProfit,
    total_assets:                totalAssets,
    total_liabilities:           totalLiabilities,
    total_equity:                totalEquity,
    equity_from_ledger:          equityFromLedger,
    total_liabilities_and_equity: totalLiabilities + totalEquity,
    balanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
  };
}

// ---------------------------------------------------------------------------
// Income Statement
// ---------------------------------------------------------------------------

export async function getIncomeStatement({ dateFrom, dateTo } = {}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (dateFrom) { conditions.push(`t.date >= $${idx++}`); params.push(dateFrom); }
  if (dateTo)   { conditions.push(`t.date <= $${idx++}`); params.push(dateTo); }

  const periodQuery = await pool.query(
    `SELECT
       a.code,
       a.name,
       a.classification,
       a.normal_balance,
       COALESCE(SUM(CASE WHEN je.entry_type = 'debit'  THEN je.amount ELSE 0 END), 0) AS total_debit,
       COALESCE(SUM(CASE WHEN je.entry_type = 'credit' THEN je.amount ELSE 0 END), 0) AS total_credit
     FROM accounts a
     INNER JOIN journal_entries je ON je.account_code = a.code
     INNER JOIN transactions t ON t.id = je.transaction_id
     WHERE a.classification IN ('Revenue', 'Expense')
     ${conditions.length ? `AND ${conditions.join(' AND ')}` : ''}
     GROUP BY a.code, a.name, a.classification, a.normal_balance
     ORDER BY a.code`,
    params
  );

  const mapped = periodQuery.rows.map((row) => ({
    code:           row.code,
    name:           row.name,
    classification: row.classification,
    amount: computeBalance(row.normal_balance, row.total_debit, row.total_credit),
  }));

  const revenue  = mapped.filter((r) => r.classification === 'Revenue').reduce((s, r) => s + r.amount, 0);
  const expenses = mapped.filter((r) => r.classification === 'Expense').reduce((s, r) => s + r.amount, 0);

  return {
    revenue_lines:  mapped.filter((r) => r.classification === 'Revenue'),
    expense_lines:  mapped.filter((r) => r.classification === 'Expense'),
    total_revenue:  revenue,
    total_expenses: expenses,
    net_profit:     revenue - expenses,
    date_from:      dateFrom || null,
    date_to:        dateTo   || null,
  };
}
