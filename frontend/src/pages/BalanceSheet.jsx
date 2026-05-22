import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Loading from '../components/ui/Loading';
import { useFetch } from '../hooks/useFetch';
import { getBalanceSheet } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';

/**
 * Renders one section (Assets, Liabilities, or Equity).
 * Contra accounts (is_contra = true) are shown as deductions with a minus sign
 * and muted styling, matching standard balance sheet presentation.
 */
function Section({ title, items, total, extraLines }) {
  return (
    <div className="mb-6">
      <h4 className="text-sm font-semibold text-teal uppercase tracking-wide mb-3">{title}</h4>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.code} className={`flex justify-between text-sm py-1.5 ${item.is_contra ? 'text-teal/60 italic' : ''}`}>
            <span>
              <span className="font-mono text-teal/50 mr-2">{item.code}</span>
              {item.name}
              {item.is_contra && (
                <span className="ml-1 text-xs text-teal/40">(contra)</span>
              )}
            </span>
            <span className={`font-medium ${item.is_contra ? 'text-rose/70' : ''}`}>
              {item.is_contra ? `(${formatCurrency(item.display_balance)})` : formatCurrency(item.display_balance)}
            </span>
          </li>
        ))}

        {/* Extra lines injected after the account list (e.g. net profit in equity) */}
        {extraLines?.map((line) => (
          <li key={line.label} className={`flex justify-between text-sm py-1.5 ${line.className || ''}`}>
            <span className="font-medium">{line.label}</span>
            <span className={`font-medium ${line.valueClass || ''}`}>
              {line.negative
                ? `(${formatCurrency(Math.abs(line.value))})`
                : formatCurrency(line.value)}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-between font-semibold border-t border-cream pt-3 mt-2">
        <span>Total {title}</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  );
}

export default function BalanceSheet() {
  const { data, loading, error } = useFetch(getBalanceSheet, []);

  if (loading) return <Loading />;
  if (error) {
    return (
      <div>
        <PageHeader title="Balance Sheet" />
        <Card><p className="text-rose text-sm">{error}</p></Card>
      </div>
    );
  }

  // Net profit line injected into the Equity section
  const netProfitLine = {
    label:      data.net_profit >= 0 ? 'Current Period Net Profit' : 'Current Period Net Loss',
    value:      data.net_profit,
    negative:   data.net_profit < 0,
    valueClass: data.net_profit >= 0 ? 'text-olive' : 'text-rose',
    className:  'border-t border-dashed border-cream/60 mt-1 pt-1',
  };

  return (
    <div>
      <PageHeader
        title="Balance Sheet"
        description="Assets, liabilities, and owner's equity — all ledger balances."
        action={
          <Badge variant={data.balanced ? 'success' : 'warning'}>
            {data.balanced ? 'Balanced ✓' : 'Out of balance — needs review'}
          </Badge>
        }
      />

      {!data.balanced && (
        <div className="mb-4 p-3 rounded-xl bg-rose/5 border border-rose/20 text-sm text-rose">
          The balance sheet does not balance. Check for unposted journal entries or
          missing closing entries. Assets: {formatCurrency(data.total_assets)} vs
          Liabilities + Equity: {formatCurrency(data.total_liabilities_and_equity)}.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left column — Assets */}
        <Card>
          <CardHeader title="Assets" />
          <Section
            title="Assets"
            items={data.assets}
            total={data.total_assets}
          />
        </Card>

        {/* Right column — Liabilities + Equity */}
        <Card>
          <CardHeader title="Liabilities & Equity" />
          <Section
            title="Liabilities"
            items={data.liabilities}
            total={data.total_liabilities}
          />
          <Section
            title="Equity"
            items={data.equity}
            total={data.total_equity}
            extraLines={[netProfitLine]}
          />
          <div className="font-bold flex justify-between pt-4 border-t-2 border-primary/20 text-base">
            <span>Total Liabilities + Equity</span>
            <span>{formatCurrency(data.total_liabilities_and_equity)}</span>
          </div>
        </Card>
      </div>

      {/* Accounting equation check */}
      <div className={`mt-4 p-3 rounded-xl text-sm flex justify-between items-center
        ${data.balanced ? 'bg-olive/5 border border-olive/20 text-olive' : 'bg-rose/5 border border-rose/20 text-rose'}`}>
        <span className="font-medium">
          Assets ({formatCurrency(data.total_assets)}) ={' '}
          Liabilities ({formatCurrency(data.total_liabilities)}) +{' '}
          Equity ({formatCurrency(data.total_equity)})
        </span>
        <span className="font-bold">{data.balanced ? '✓ Balanced' : '✗ Difference: ' + formatCurrency(Math.abs(data.total_assets - data.total_liabilities_and_equity))}</span>
      </div>
    </div>
  );
}
