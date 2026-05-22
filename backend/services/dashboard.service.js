import pool from '../db/pool.js';
import { roundAmount } from '../utils/roundAmount.js';
import * as transactionService from './transaction.service.js';

export async function getDashboardSummary() {
  const incomeResult = await pool.query(
    `SELECT COALESCE(SUM(je.amount), 0) AS total
     FROM journal_entries je
     WHERE je.entry_type = 'credit'
       AND je.account_code IN ('401', '402', '403', '404')`
  );

  const expenseResult = await pool.query(
    `SELECT COALESCE(SUM(je.amount), 0) AS total
     FROM journal_entries je
     WHERE je.entry_type = 'debit'
       AND je.account_code BETWEEN '501' AND '509'`
  );

  /**
   * Total Owner's Capital (account 301) and Total Drawings (account 302).
   * Returns both gross figures and net capital for the Owner KPI display.
   */
  const capitalResult = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN je.account_code = '301' AND je.entry_type = 'credit' THEN je.amount
                        WHEN je.account_code = '301' AND je.entry_type = 'debit'  THEN -je.amount
                        ELSE 0 END), 0) AS capital_credits,
       COALESCE(SUM(CASE WHEN je.account_code = '302' AND je.entry_type = 'debit'  THEN je.amount
                        WHEN je.account_code = '302' AND je.entry_type = 'credit' THEN -je.amount
                        ELSE 0 END), 0) AS drawings_debits
     FROM journal_entries je`
  );

  const chartResult = await pool.query(
    `SELECT t.date,
       COALESCE(SUM(CASE WHEN je.account_code IN ('401','402','403','404') AND je.entry_type = 'credit' THEN je.amount ELSE 0 END), 0) AS revenue,
       COALESCE(SUM(CASE WHEN je.account_code BETWEEN '501' AND '509' AND je.entry_type = 'debit' THEN je.amount ELSE 0 END), 0) AS expense
     FROM transactions t
     JOIN journal_entries je ON je.transaction_id = t.id
     WHERE t.date >= CURRENT_DATE - INTERVAL '7 days'
     GROUP BY t.date
     ORDER BY t.date`
  );

  const totalIncome = roundAmount(incomeResult.rows[0].total);
  const totalExpense = roundAmount(expenseResult.rows[0].total);
  const profit = roundAmount(totalIncome - totalExpense);

  const capitalRow = capitalResult.rows[0];
  const grossCapital = roundAmount(Number(capitalRow.capital_credits));
  const grossDrawings = roundAmount(Number(capitalRow.drawings_debits));
  const totalCapital = roundAmount(grossCapital - grossDrawings);

  const recentTransactions = await transactionService.getRecentTransactions(8);

  return {
    total_income: totalIncome,
    total_expense: totalExpense,
    profit,
    total_capital: totalCapital,
    total_drawings: grossDrawings,
    chart: chartResult.rows.map((r) => ({
      date: r.date,
      revenue: roundAmount(r.revenue),
      expense: roundAmount(r.expense),
    })),
    recent_transactions: recentTransactions,
  };
}
