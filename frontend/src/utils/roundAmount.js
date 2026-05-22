/** Round to whole rupiah (no decimals or odd trailing digits). */
export function roundAmount(value) {
  const n = Number(value);
  if (Number.isNaN(n) || !Number.isFinite(n)) return 0;
  return Math.round(n);
}

export function parseRoundedInput(value) {
  if (value === '' || value === null || value === undefined) return '';
  return String(roundAmount(value));
}
