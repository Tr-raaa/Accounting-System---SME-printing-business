import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Loading from '../ui/Loading';
import JournalPreview from '../journal/JournalPreview';
import Badge from '../ui/Badge';
import { getTransaction } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export default function TransactionDetailModal({ transactionId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!transactionId) return;
    setLoading(true);
    getTransaction(transactionId)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [transactionId]);

  return (
    <Modal open={!!transactionId} onClose={onClose} title="Transaction detail" size="xl">
      {loading && <Loading message="Loading detail..." />}
      {error && <p className="text-rose text-sm">{error}</p>}
      {data && (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-teal/70">ID</dt><dd className="font-mono font-medium">{data.id}</dd></div>
            <div><dt className="text-teal/70">Date</dt><dd>{formatDate(data.date)}</dd></div>
            <div><dt className="text-teal/70">Type</dt><dd><Badge variant="info">{data.type}</Badge></dd></div>
            <div><dt className="text-teal/70">Amount</dt><dd className="font-semibold">{formatCurrency(data.total_amount)}</dd></div>
            {Number(data.remaining_balance) > 0 && (
              <div className="col-span-2">
                <dt className="text-teal/70">Outstanding receivable</dt>
                <dd className="text-rose font-semibold">{formatCurrency(data.remaining_balance)}</dd>
              </div>
            )}
            <div className="col-span-2"><dt className="text-teal/70">Memo</dt><dd>{data.memo}</dd></div>
          </dl>
          <JournalPreview
            lines={data.journal_entries?.map((je) => ({
              account_code: je.account_code,
              account_name: je.account_name,
              entry_type: je.entry_type,
              amount: je.amount,
            }))}
            remainingBalance={data.remaining_balance}
          />
        </div>
      )}
    </Modal>
  );
}
