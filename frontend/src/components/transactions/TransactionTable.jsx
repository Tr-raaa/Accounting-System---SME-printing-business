import { useState } from 'react';
import Card, { CardHeader } from '../ui/Card';
import Table from '../ui/Table';
import Loading from '../ui/Loading';
import EmptyState from '../ui/EmptyState';
import Badge from '../ui/Badge';
import Select from '../ui/Select';
import { useFetch } from '../../hooks/useFetch';
import { getTransactions } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import TransactionDetailModal from './TransactionDetailModal';

const TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'sale_atk', label: 'Stationery' },
  { value: 'sale_photocopy', label: 'Photocopy' },
  { value: 'sale_custom_print', label: 'Custom print' },
  { value: 'sale_credit', label: 'Credit sale' },
  { value: 'opening_balance', label: 'Opening balance' },
];

export default function TransactionTable({ refreshKey = 0 }) {
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const { data, loading, error } = useFetch(
    () => getTransactions({ limit: 30, ...(typeFilter ? { type: typeFilter } : {}) }),
    [typeFilter, refreshKey]
  );

  const columns = [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'id', label: 'ID', className: 'font-mono text-xs' },
    { key: 'memo', label: 'Description' },
    { key: 'type', label: 'Type', render: (r) => <Badge variant="info">{r.type}</Badge> },
    { key: 'partner_name', label: 'Partner', render: (r) => r.partner_name || '—' },
    {
      key: 'total_amount',
      label: 'Amount',
      className: 'text-right',
      render: (r) => <span className="font-semibold">{formatCurrency(r.total_amount)}</span>,
    },
    {
      key: 'remaining_balance',
      label: 'Receivable',
      className: 'text-right',
      render: (r) =>
        Number(r.remaining_balance) > 0 ? (
          <span className="text-rose font-medium">{formatCurrency(r.remaining_balance)}</span>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <>
      <Card>
        <CardHeader
          title="Transaction list"
          subtitle="Click a row for journal detail"
          action={
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={TYPE_FILTER_OPTIONS}
              className="w-48"
            />
          }
        />
        {loading && <Loading />}
        {error && <p className="text-rose text-sm">{error}</p>}
        {!loading && !error && data?.length > 0 && (
          <Table columns={columns} data={data} keyField="id" onRowClick={(row) => setSelectedId(row.id)} />
        )}
        {!loading && !error && !data?.length && <EmptyState title="No transactions yet" />}
      </Card>
      <TransactionDetailModal transactionId={selectedId} onClose={() => setSelectedId(null)} />
    </>
  );
}
