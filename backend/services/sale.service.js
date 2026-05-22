import pool from '../db/pool.js';
import { createWithJournal } from './transaction.service.js';
import { validateJournalLines, roundMoney } from '../utils/accounting.js';
import { roundAmount } from '../utils/roundAmount.js';

const REVENUE_MAP = {
  atk: '401',
  photocopy: '402',
  custom_print: '403',
  other: '404',
};

const PAYMENT_ACCOUNTS = {
  cash: '101',
  bank: '102',
  qris: '103',
};

const SALE_TYPES = {
  atk: 'sale_atk',
  photocopy: 'sale_photocopy',
  custom_print: 'sale_custom_print',
  other: 'sale_other',
};

const CREDIT_DP_RATIO = 0.5;

function resolveDownPayment(payment_method, total_amount, down_payment) {
  const total = roundAmount(total_amount);
  if (payment_method !== 'credit') return 0;
  return roundAmount(total * CREDIT_DP_RATIO);
}

export function buildSaleJournal({
  sale_type,
  payment_method,
  total_amount,
  down_payment,
}) {
  const revenueCode = REVENUE_MAP[sale_type];
  if (!revenueCode) {
    throw new Error('Invalid sale_type');
  }

  const total = roundAmount(total_amount);
  const dp =
    payment_method === 'credit'
      ? resolveDownPayment(payment_method, total, down_payment)
      : 0;

  const lines = [];

  if (payment_method === 'credit') {
    if (dp > 0) {
      lines.push({ account_code: '101', entry_type: 'debit', amount: dp });
    }
    const arAmount = total - dp;
    if (arAmount > 0) {
      lines.push({ account_code: '104', entry_type: 'debit', amount: arAmount });
    }
    lines.push({ account_code: revenueCode, entry_type: 'credit', amount: total });
  } else {
    const payCode = PAYMENT_ACCOUNTS[payment_method];
    if (!payCode) throw new Error('Invalid payment_method');
    lines.push({ account_code: payCode, entry_type: 'debit', amount: total });
    lines.push({ account_code: revenueCode, entry_type: 'credit', amount: total });
  }

  if (payment_method !== 'credit' && Number(down_payment) > 0) {
    throw new Error('Down payment only applies to credit sales');
  }

  validateJournalLines(lines);

  return {
    lines,
    remaining_balance: payment_method === 'credit' ? roundMoney(total - dp) : 0,
    down_payment: dp,
    down_payment_percent: payment_method === 'credit' ? 50 : 0,
  };
}

export async function enrichSalePreview(preview) {
  const codes = [...new Set(preview.lines.map((l) => l.account_code))];
  const { rows } = await pool.query(
    `SELECT code, name, classification FROM accounts WHERE code = ANY($1)`,
    [codes]
  );
  const accountMap = Object.fromEntries(rows.map((r) => [r.code, r]));

  const enrichedLines = preview.lines.map((line) => ({
    ...line,
    account_name: accountMap[line.account_code]?.name || line.account_code,
    classification: accountMap[line.account_code]?.classification,
  }));

  const sumByCode = (code, type) =>
    enrichedLines
      .filter((l) => l.account_code === code && l.entry_type === type)
      .reduce((s, l) => s + Number(l.amount), 0);

  const cashCodes = ['101', '102', '103'];
  const cash_in = cashCodes.reduce(
    (s, code) => s + sumByCode(code, 'debit') - sumByCode(code, 'credit'),
    0
  );

  const revenue_credit = enrichedLines
    .filter(
      (l) =>
        l.entry_type === 'credit' &&
        ['401', '402', '403', '404'].includes(l.account_code)
    )
    .reduce((s, l) => s + Number(l.amount), 0);

  return {
    ...preview,
    lines: enrichedLines,
    impacts: {
      cash_movement: roundMoney(cash_in),
      accounts_receivable: roundMoney(sumByCode('104', 'debit')),
      revenue_recognized: roundMoney(revenue_credit),
      liability_change: 0,
    },
  };
}

export async function previewSale(payload) {
  const built = buildSaleJournal(payload);
  return enrichSalePreview(built);
}

export async function createSale(payload) {
  const {
    sale_type,
    payment_method,
    total_amount,
    memo,
    partner_id,
    date,
  } = payload;

  if (!memo?.trim()) {
    const err = new Error('Memo is required');
    err.status = 400;
    throw err;
  }

  // ✅ VALIDASI CUSTOMER DIHAPUS - GA USAH RIBET!
  // Accounting ga butuh nama customer, yang penting debit/kredit nya bener.
  // if (payment_method === 'credit' && !partner_id) {
  //   const err = new Error('Customer is required for credit sales');
  //   err.status = 400;
  //   throw err;
  // }

  const total = roundAmount(total_amount);
  const dp = resolveDownPayment(payment_method, total);

  const { lines, remaining_balance } = buildSaleJournal({
    sale_type,
    payment_method,
    total_amount: total,
    down_payment: dp,
  });

  const type =
    payment_method === 'credit' ? 'sale_credit' : SALE_TYPES[sale_type];

  return createWithJournal({
    idPrefix: 'SAL',
    date,
    memo,
    type,
    partner_id: partner_id || null,
    total_amount: total,
    remaining_balance,
    lines,
  });
}