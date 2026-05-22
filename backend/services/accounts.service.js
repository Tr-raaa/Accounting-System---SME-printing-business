import pool from '../db/pool.js';

export async function listAccounts({ classification, account_group } = {}) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (classification) {
    conditions.push(`classification = $${idx++}`);
    params.push(classification);
  }
  if (account_group) {
    conditions.push(`account_group = $${idx++}`);
    params.push(account_group);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows } = await pool.query(
    `SELECT * FROM accounts ${where} ORDER BY code`,
    params
  );
  return rows;
}

export async function getAccountByCode(code) {
  const { rows } = await pool.query(`SELECT * FROM accounts WHERE code = $1`, [
    code,
  ]);
  if (rows.length === 0) {
    const err = new Error('Account not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}
