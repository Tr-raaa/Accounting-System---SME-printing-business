import Card, { CardHeader } from '../ui/Card';
import Table from '../ui/Table';
import Loading from '../ui/Loading';
import EmptyState from '../ui/EmptyState';
import Badge from '../ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function TransactionListCard({ title, subtitle, data, loading, error, showAp = false }) {
  const columns = [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'id', label: 'ID', className: 'font-mono text-xs' },
    { key: 'memo', label: 'Description', className: 'max-w-xs truncate' },
    { key: 'type', label: 'Type', render: (r) => <Badge variant="info">{r.type}</Badge> },
    { key: 'partner_name', label: 'Partner', render: (r) => r.partner_name || '—' },
    { key: 'total_amount', label: 'Amount', className: 'text-right font-semibold', render: (r) => formatCurrency(r.total_amount) },
  ];
  if (showAp) {
    columns.push({
      key: 'remaining_balance',
      label: 'Payable',
      className: 'text-right',
      render: (r) => (Number(r.remaining_balance) > 0 ? <span className="text-rose">{formatCurrency(r.remaining_balance)}</span> : '—'),
    });
  }

  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      {loading && <Loading />}
      {error && <p className="text-rose text-sm">{error}</p>}
      {!loading && !error && data?.length > 0 && <Table columns={columns} data={data} keyField="id" />}
      {!loading && !error && !data?.length && <EmptyState />}
    </Card>
  );
}
