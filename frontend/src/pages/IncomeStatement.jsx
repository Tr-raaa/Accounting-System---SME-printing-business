import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';
import { useFetch } from '../hooks/useFetch';
import { getIncomeStatement } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

function LineList({ lines }) {
  if (!lines?.length) return <p className="text-sm text-teal/60">No activity in this period.</p>;
  return (
    <ul className="space-y-2">
      {lines.map((line) => (
        <li key={line.code} className="flex justify-between text-sm py-1">
          <span><span className="font-mono text-teal/70 mr-2">{line.code}</span>{line.name}</span>
          <span className="font-medium">{formatCurrency(line.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function IncomeStatement() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterKey, setFilterKey] = useState(0);

  const { data, loading, error } = useFetch(
    () => getIncomeStatement({
      ...(dateFrom ? { date_from: dateFrom } : {}),
      ...(dateTo ? { date_to: dateTo } : {}),
    }),
    [filterKey]
  );

  if (loading) return <Loading />;
  if (error) {
    return (
      <div>
        <PageHeader title="Income Statement" />
        <Card><p className="text-rose text-sm">{error}</p></Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Income Statement" description="Revenue minus expenses equals net profit." />
      <Card className="mb-6 max-w-xl">
        <div className="grid sm:grid-cols-3 gap-4 items-end">
          <Input label="From" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <Input label="To" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          <Button type="button" onClick={() => setFilterKey((k) => k + 1)}>Calculate</Button>
        </div>
      </Card>
      <Card className="max-w-2xl">
        <CardHeader title="Income statement" />
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-olive mb-2">Revenue</h4>
          <LineList lines={data.revenue_lines} />
          <p className="flex justify-between font-semibold mt-3 pt-3 border-t">
            Total revenue <span>{formatCurrency(data.total_revenue)}</span>
          </p>
        </div>
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-rose mb-2">Expenses</h4>
          <LineList lines={data.expense_lines} />
          <p className="flex justify-between font-semibold mt-3 pt-3 border-t">
            Total expenses <span>{formatCurrency(data.total_expenses)}</span>
          </p>
        </div>
        <p className="flex justify-between text-lg font-bold bg-cream/50 rounded-xl p-4">
          Net profit
          <span className={data.net_profit >= 0 ? 'text-olive' : 'text-rose'}>{formatCurrency(data.net_profit)}</span>
        </p>
      </Card>
    </div>
  );
}
