import { useState, useEffect, useCallback } from 'react';
import { Save } from 'lucide-react';
import Card, { CardHeader } from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import JournalPreview from '../journal/JournalPreview';
import { EXPENSE_CATEGORIES, EXPENSE_PAYMENT_METHODS } from '../../data/constants';
import { createExpense, previewExpense } from '../../services/api';
import { todayInputValue } from '../../utils/formatDate';
import { roundAmount } from '../../utils/roundAmount';

const EXPENSE_LABELS = {
  salary: '503 — Salaries',
  rent: '506 — Rent',
  electricity: '504 — Electricity',
  internet: '505 — Internet',
  repair: '502 — Machine Service',
  bank_fee: '508 — Bank Fees',
  misc: '509 — Miscellaneous',
};

export default function ExpenseForm({ onSuccess }) {
  const [form, setForm] = useState({
    category: 'electricity',
    amount: '',
    payment_account: '101',
    memo: '',
    date: todayInputValue(),
  });
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const amountNum = roundAmount(form.amount);

  const loadPreview = useCallback(async () => {
    if (amountNum <= 0) {
      setPreview(null);
      return;
    }
    try {
      const data = await previewExpense({
        category: form.category,
        amount: amountNum,
        payment_account: form.payment_account,
      });
      setPreview({
        lines: data.lines.map((l) => ({
          ...l,
          account_name:
            l.entry_type === 'debit'
              ? EXPENSE_LABELS[form.category]
              : EXPENSE_PAYMENT_METHODS.find((p) => p.value === l.account_code)?.label,
        })),
      });
    } catch {
      setPreview(null);
    }
  }, [form.category, form.payment_account, amountNum]);

  useEffect(() => {
    const t = setTimeout(loadPreview, 350);
    return () => clearTimeout(t);
  }, [loadPreview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await createExpense({
        category: form.category,
        amount: amountNum,
        payment_account: form.payment_account,
        date: form.date,
        memo: form.memo.trim() || `Expense — ${form.category}`,
      });
      setSuccess(`Expense ${result.id} recorded.`);
      setForm((f) => ({ ...f, amount: '', memo: '' }));
      setPreview(null);
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader
          title="Record Expense"
          subtitle="Debit expense account · Credit cash or bank only"
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            label="Expense Type"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            options={EXPENSE_CATEGORIES}
          />
          <Select
            label="Payment Method"
            value={form.payment_account}
            onChange={(e) => setForm((f) => ({ ...f, payment_account: e.target.value }))}
            options={EXPENSE_PAYMENT_METHODS}
          />
          <Input
            label="Amount (IDR)"
            type="number"
            min="1"
            step="1"
            required
            value={form.amount}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                amount: e.target.value === '' ? '' : String(roundAmount(e.target.value)),
              }))
            }
          />
          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <Input
            label="Description"
            className="sm:col-span-2"
            value={form.memo}
            onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
            placeholder="May electricity bill"
          />
        </div>

        {error && <p className="text-sm text-rose mt-3">{error}</p>}
        {success && <p className="text-sm text-olive mt-3">{success}</p>}

        <Button type="submit" className="mt-4" disabled={submitting}>
          <Save className="w-4 h-4" />
          {submitting ? 'Saving...' : 'Save Expense'}
        </Button>
      </Card>

      {preview && <JournalPreview lines={preview.lines} />}
    </form>
  );
}
