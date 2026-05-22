import { SALE_TYPES, PAYMENT_METHODS } from '../data/constants';

const ACCOUNT_NAMES = {
  '101': 'Cash',
  '102': 'Bank Account',
  '103': 'QRIS Balance',
  '104': 'Accounts Receivable',
  '401': 'ATK/Stationery Sales',
  '402': 'Photocopy & In-house Print Service',
  '403': 'Custom Printing Service',
  '404': 'Other Income',
};

export function getAccountLabel(code) {
  return ACCOUNT_NAMES[code] || code;
}

export function getSaleTypeLabel(value) {
  return SALE_TYPES.find((s) => s.value === value)?.label || value;
}

export function getPaymentLabel(value) {
  return PAYMENT_METHODS.find((p) => p.value === value)?.label || value;
}

export function buildClientPreview(form, accounts = []) {
  const revenueCode = SALE_TYPES.find((s) => s.value === form.sale_type)?.revenueCode;
  const payAccount = PAYMENT_METHODS.find((p) => p.value === form.payment_method)?.accountCode;
  if (!revenueCode || !payAccount) return null;

  const total = Number(form.total_amount) || 0;
  const dp = Number(form.down_payment) || 0;
  if (total <= 0) return null;

  const nameMap = Object.fromEntries(
    accounts.map((a) => [a.code, a.name])
  );
  const label = (code) => nameMap[code] || getAccountLabel(code);

  const lines = [];
  if (form.payment_method === 'credit') {
    if (dp > 0) {
      lines.push({
        account_code: '101',
        account_name: label('101'),
        entry_type: 'debit',
        amount: dp,
      });
    }
    const ar = total - dp;
    if (ar > 0) {
      lines.push({
        account_code: '104',
        account_name: label('104'),
        entry_type: 'debit',
        amount: ar,
      });
    }
    lines.push({
      account_code: revenueCode,
      account_name: label(revenueCode),
      entry_type: 'credit',
      amount: total,
    });
  } else {
    lines.push({
      account_code: payAccount,
      account_name: label(payAccount),
      entry_type: 'debit',
      amount: total,
    });
    lines.push({
      account_code: revenueCode,
      account_name: label(revenueCode),
      entry_type: 'credit',
      amount: total,
    });
  }

  return {
    lines,
    remaining_balance: form.payment_method === 'credit' ? total - dp : 0,
  };
}
