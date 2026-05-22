import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { payReceivable } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { roundAmount } from '../../utils/roundAmount';

export default function ReceivablePaymentModal({ receivable, onClose, onPaid }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!receivable) return null;

  const remaining = roundAmount(receivable?.remaining_balance);

  const handlePay = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await payReceivable(receivable.id, {
        amount: remaining,
        payment_account: '101',
        memo: `Full payment for receivable ${receivable.id}`,
      });
      onPaid?.(result);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={!!receivable} onClose={onClose} title="Confirm Payment" size="sm">
      <div className="space-y-5">
        <div className="p-4 rounded-xl bg-cream/50 text-sm space-y-2">
          <p>
            <span className="text-teal">Customer:</span>{' '}
            <strong>{receivable.partner_name || '—'}</strong>
          </p>
          <p>
            <span className="text-teal">Transaction ID:</span>{' '}
            <span className="font-mono text-xs">{receivable.id}</span>
          </p>
          <p>
            <span className="text-teal">Outstanding:</span>{' '}
            <strong className="text-rose text-base">{formatCurrency(remaining)}</strong>
          </p>
        </div>

        <div className="p-3 rounded-lg bg-olive/5 border border-olive/20 text-xs text-teal">
          Journal: <strong>Debit</strong> Cash (101) · <strong>Credit</strong> Accounts Receivable (104)
          <br />
          The full outstanding amount will be marked as paid immediately.
        </div>

        {error && <p className="text-sm text-rose">{error}</p>}

        <div className="flex gap-3 pt-1">
          <Button onClick={handlePay} disabled={submitting} className="flex-1">
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Processing...' : `Pay ${formatCurrency(remaining)}`}
          </Button>
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
