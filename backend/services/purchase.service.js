import { createWithJournal } from './transaction.service.js';
import { roundAmount } from '../utils/roundAmount.js';
import { findOrCreateVendor } from './partners.service.js';

export function buildPurchaseMemo(memo, items = []) {
  const base = memo?.trim() || 'Purchase';
  if (!items.length) return base;
  const detail = items
    .map(
      (i) =>
        `${i.name} x ${i.quantity} @ ${roundAmount(i.unit_price).toLocaleString('en-US')}`
    )
    .join(' | ');
  return `${base} — [${detail}]`;
}

export function calcPurchaseTotal(items) {
  return roundAmount(
    items.reduce(
      (sum, i) => sum + Number(i.quantity) * Number(i.unit_price),
      0
    )
  );
}

export async function createPurchase({
  memo,
  partner_id,
  vendor_name,
  inventory_account,
  total_amount,
  date,
  items,
}) {
  const validInventory = ['105', '106'];
  if (!validInventory.includes(inventory_account)) {
    const err = new Error('inventory_account must be 105 or 106');
    err.status = 400;
    throw err;
  }

  let vendorId = partner_id;
  if (!vendorId && vendor_name) {
    const vendor = await findOrCreateVendor(vendor_name);
    vendorId = vendor.id;
  }
  if (!vendorId) {
    const err = new Error('Vendor name is required');
    err.status = 400;
    throw err;
  }

  const computedTotal = items?.length ? calcPurchaseTotal(items) : roundAmount(total_amount);
  const total = roundAmount(total_amount) || computedTotal;

  if (total <= 0) {
    const err = new Error('Total amount must be positive');
    err.status = 400;
    throw err;
  }

  const fullMemo = buildPurchaseMemo(memo, items);

  return createWithJournal({
    idPrefix: 'PO',
    date,
    memo: fullMemo,
    type: inventory_account === '105' ? 'purchase_atk' : 'purchase_supplies',
    partner_id: vendorId,
    total_amount: total,
    remaining_balance: total,
    lines: [
      { account_code: inventory_account, entry_type: 'debit', amount: total },
      { account_code: '201', entry_type: 'credit', amount: total },
    ],
  });
}

export async function listPurchases(limit = 30) {
  const { listTransactions } = await import('./transaction.service.js');
  const rows = await listTransactions({ limit: 100 });
  return rows
    .filter((t) => ['purchase_atk', 'purchase_supplies'].includes(t.type))
    .slice(0, limit);
}
