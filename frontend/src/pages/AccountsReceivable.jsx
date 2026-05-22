import { useState } from 'react';
import { CreditCard, Eye } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Table from '../components/ui/Table';
import Loading from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ReceivablePaymentModal from '../components/receivables/ReceivablePaymentModal';
import { useFetch } from '../hooks/useFetch';
import { getReceivables, getReceivable } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatDateTime } from '../utils/formatDate';
export default function AccountsReceivable() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [payTarget, setPayTarget] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { data, loading, error } = useFetch(getReceivables, [refreshKey]);

  const totalOutstanding =
    data?.reduce((s, r) => s + Number(r.remaining_balance), 0) || 0;

  const openDetail = async (row) => {
    setDetailLoading(true);
    try {
      setDetail(await getReceivable(row.id));
    } catch (e) {
      setDetail({ error: e.message });
    } finally {
      setDetailLoading(false);
    }
  };

  const columns = [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'id', label: 'ID', className: 'font-mono text-xs' },
    { key: 'partner_name', label: 'Customer' },
    { key: 'memo', label: 'Description', className: 'max-w-xs truncate' },
    {
      key: 'total_amount',
      label: 'Total',
      className: 'text-right',
      render: (r) => formatCurrency(r.total_amount),
    },
    {
      key: 'remaining_balance',
      label: 'Outstanding',
      className: 'text-right',
      render: (r) => (
        <span className="font-semibold text-rose">
          {formatCurrency(r.remaining_balance)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <div className="flex gap-1 justify-end">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); openDetail(r); }}
            className="p-2 rounded-lg hover:bg-cream text-teal"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setPayTarget(r); }}
            className="p-2 rounded-lg hover:bg-olive/10 text-olive"
          >
            <CreditCard className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Accounts Receivable"
        description="Outstanding balances, payment history, and mark as paid."
      />

      <Card className="mb-8">
        <p className="text-xs uppercase text-teal font-medium">Total outstanding</p>
        <p className="text-2xl font-bold text-rose mt-1">
          {formatCurrency(totalOutstanding)}
        </p>
        <p className="text-sm text-teal mt-2">
          Credit sales use a fixed 50% down payment; the remainder is recorded here.
        </p>
      </Card>

      <Card>
        <CardHeader title="Receivable list" subtitle={`${data?.length || 0} open items`} />
        {loading && <Loading />}
        {error && <p className="text-rose text-sm">{error}</p>}
        {!loading && !error && data?.length > 0 && (
          <Table columns={columns} data={data} keyField="id" />
        )}
        {!loading && !error && !data?.length && (
          <EmptyState title="No outstanding receivables" message="All customers are paid in full." />
        )}
      </Card>

      <ReceivablePaymentModal
        receivable={payTarget}
        onClose={() => setPayTarget(null)}
        onPaid={() => setRefreshKey((k) => k + 1)}
      />

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Receivable detail" size="lg">
        {detailLoading && <Loading />}
        {detail?.error && <p className="text-rose text-sm">{detail.error}</p>}
        {detail && !detail.error && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-2">
              <dt className="text-teal">ID</dt>
              <dd className="font-mono">{detail.id}</dd>
              <dt className="text-teal">Customer</dt>
              <dd>{detail.partner_name}</dd>
              <dt className="text-teal">Total</dt>
              <dd>{formatCurrency(detail.total_amount)}</dd>
              <dt className="text-teal">Outstanding</dt>
              <dd className="text-rose font-bold">{formatCurrency(detail.remaining_balance)}</dd>
            </dl>
            <div>
              <h4 className="font-semibold text-primary mb-2">Payment history</h4>
              {detail.payments?.length ? (
                <ul className="space-y-2">
                  {detail.payments.map((p) => (
                    <li key={p.id} className="flex justify-between p-2 rounded-lg bg-cream/50">
                      <span>{p.id} · {formatDateTime(p.created_at)}</span>
                      <span className="font-medium">{formatCurrency(p.total_amount)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-teal/60">No payments yet.</p>
              )}
            </div>
            {Number(detail.remaining_balance) > 0 && (
              <Button onClick={() => { setPayTarget(detail); setDetail(null); }}>
                <CreditCard className="w-4 h-4" /> Record payment
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
