import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Select from '../components/ui/Select';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Loading from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import Table from '../components/ui/Table';
import { useAccounts } from '../hooks/useAccounts';
import { useFetch } from '../hooks/useFetch';
import { getGeneralLedger } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

export default function GeneralLedger() {
  const { data: accounts, loading: loadingAccounts } = useAccounts();
  const [accountCode, setAccountCode] = useState('101');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterKey, setFilterKey] = useState(0);

  const { data, loading, error } = useFetch(
    () =>
      getGeneralLedger(accountCode, {
        ...(dateFrom ? { date_from: dateFrom } : {}),
        ...(dateTo ? { date_to: dateTo } : {}),
      }),
    [accountCode, filterKey]
  );

  const accountOptions = accounts?.map((a) => ({ value: a.code, label: `${a.code} — ${a.name}` })) || [];

  const columns = [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'transaction_id', label: 'ID', className: 'font-mono text-xs' },
    { key: 'memo', label: 'Description' },
    { key: 'debit', label: 'Debit', className: 'text-right', render: (r) => (r.debit ? formatCurrency(r.debit) : '—') },
    { key: 'credit', label: 'Credit', className: 'text-right', render: (r) => (r.credit ? formatCurrency(r.credit) : '—') },
    { key: 'running_balance', label: 'Balance', className: 'text-right font-semibold', render: (r) => formatCurrency(r.running_balance) },
  ];

  const endingBalance = data?.entries?.length ? data.entries[data.entries.length - 1].running_balance : 0;

  return (
    <div>
      <PageHeader title="General Ledger" description="Transaction history per account with running balance." />
      <Card className="mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <Select label="Account" value={accountCode} onChange={(e) => setAccountCode(e.target.value)} options={accountOptions} disabled={loadingAccounts} />
          <Input label="From date" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <Input label="To date" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          <Button type="button" onClick={() => setFilterKey((k) => k + 1)}>Apply filter</Button>
        </div>
      </Card>
      {loading && <Loading />}
      {error && <Card><p className="text-rose text-sm">{error}</p></Card>}
      {!loading && !error && data && (
        <Card>
          <CardHeader title={`${data.account.code} — ${data.account.name}`} subtitle={`Normal balance: ${data.account.normal_balance} · Ending: ${formatCurrency(endingBalance)}`} />
          {data.entries?.length ? <Table columns={columns} data={data.entries} keyField="transaction_id" /> : <EmptyState title="No entries for this filter" />}
        </Card>
      )}
    </div>
  );
}
