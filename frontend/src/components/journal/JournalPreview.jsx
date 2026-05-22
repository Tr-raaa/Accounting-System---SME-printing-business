import Card, { CardHeader } from '../ui/Card';
import { formatCurrency } from '../../utils/formatCurrency';
import Badge from '../ui/Badge';

export default function JournalPreview({ lines = [], remainingBalance }) {
  const debits = lines.filter((l) => l.entry_type === 'debit');
  const credits = lines.filter((l) => l.entry_type === 'credit');
  const totalDebit = debits.reduce((s, l) => s + Number(l.amount), 0);
  const totalCredit = credits.reduce((s, l) => s + Number(l.amount), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01;

  if (!lines.length) {
    return (
      <Card>
        <CardHeader title="Journal Preview" subtitle="Fill the form to see entries" />
        <p className="text-sm text-teal/60">No journal lines yet.</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Journal Preview"
        subtitle="Double-entry bookkeeping"
        action={
          <Badge variant={balanced ? 'success' : 'warning'}>
            {balanced ? 'Balanced' : 'Unbalanced'}
          </Badge>
        }
      />
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="success">Debit</Badge>
            <span className="text-xs text-teal">Cash, receivable, assets increase</span>
          </div>
          <ul className="space-y-2">
            {debits.map((line, i) => (
              <li
                key={`d-${line.account_code}-${i}`}
                className="flex justify-between text-sm py-2.5 px-3 rounded-xl bg-olive/5 border border-olive/15"
              >
                <span className="pr-2">
                  <span className="font-mono text-xs text-teal block">{line.account_code}</span>
                  <span className="text-primary">{line.account_name || line.account_code}</span>
                </span>
                <span className="font-semibold text-primary whitespace-nowrap">
                  {formatCurrency(line.amount)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-teal mt-2 text-right font-medium">
            Total Debit: {formatCurrency(totalDebit)}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="warning">Credit</Badge>
            <span className="text-xs text-teal">Revenue, liabilities increase</span>
          </div>
          <ul className="space-y-2">
            {credits.map((line, i) => (
              <li
                key={`c-${line.account_code}-${i}`}
                className="flex justify-between text-sm py-2.5 px-3 rounded-xl bg-rose/5 border border-rose/15"
              >
                <span className="pr-2">
                  <span className="font-mono text-xs text-teal block">{line.account_code}</span>
                  <span className="text-primary">{line.account_name || line.account_code}</span>
                </span>
                <span className="font-semibold text-primary whitespace-nowrap">
                  {formatCurrency(line.amount)}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-teal mt-2 text-right font-medium">
            Total Credit: {formatCurrency(totalCredit)}
          </p>
        </div>
      </div>
      {remainingBalance > 0 && (
        <div className="mt-4 p-3 rounded-xl bg-rose/10 border border-rose/20">
          <p className="text-sm text-primary">
            <strong>Receivable impact:</strong> Accounts receivable (104) increases by{' '}
            <strong>{formatCurrency(remainingBalance)}</strong> until paid under Receivables.
          </p>
        </div>
      )}
    </Card>
  );
}
