/**
 * Running balance from journal totals using account normal balance.
 * Debit-normal: balance = debits - credits
 * Credit-normal: balance = credits - debits
 */
export function computeBalance(normalBalance, totalDebit, totalCredit) {
  const debit = Number(totalDebit) || 0;
  const credit = Number(totalCredit) || 0;
  if (normalBalance === 'debit') return debit - credit;
  return credit - debit;
}

export function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100;
}

export function validateJournalLines(lines) {
  if (!Array.isArray(lines) || lines.length < 2) {
    throw new Error('Journal must have at least two lines');
  }

  let totalDebit = 0;
  let totalCredit = 0;

  for (const line of lines) {
    const amount = roundMoney(line.amount);
    if (amount < 0) throw new Error('Journal amounts cannot be negative');
    if (!line.account_code) throw new Error('Each line requires account_code');
    if (!['debit', 'credit'].includes(line.entry_type)) {
      throw new Error('entry_type must be debit or credit');
    }
    if (line.entry_type === 'debit') totalDebit += amount;
    else totalCredit += amount;
  }

  if (roundMoney(totalDebit) !== roundMoney(totalCredit)) {
    throw new Error(
      `Journal not balanced: debit ${totalDebit} ≠ credit ${totalCredit}`
    );
  }

  return { totalDebit: roundMoney(totalDebit), totalCredit: roundMoney(totalCredit) };
}
