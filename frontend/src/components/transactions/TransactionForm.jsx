import { useState, useEffect, useCallback, useMemo } from 'react';
import { Save, RefreshCw, Plus, Trash2, FileText } from 'lucide-react';
import Card, { CardHeader } from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import JournalPreview from '../journal/JournalPreview';
import CashFlowSummary from './CashFlowSummary';
import { PAYMENT_METHODS, CREDIT_DP_PERCENT, PRODUCT_CATALOG } from '../../data/constants';
import { previewSale, createSale } from '../../services/api';
import { todayInputValue } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { roundAmount } from '../../utils/roundAmount';

const emptyLine = () => ({ product_id: '', quantity: 1 });

const initialForm = {
  customer_name: '',
  payment_method: 'cash',
  date: todayInputValue(),
  memo: '',
};

export default function TransactionForm({ onSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [lines, setLines] = useState([emptyLine()]);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const isCredit = form.payment_method === 'credit';

  const resolvedLines = useMemo(
    () =>
      lines.map((l) => {
        const product = PRODUCT_CATALOG.find((p) => p.value === l.product_id) || null;
        const qty = Math.max(0, Number(l.quantity) || 0);
        const unitPrice = product ? product.price : 0;
        const subtotal = roundAmount(qty * unitPrice);
        return { ...l, product, qty, unitPrice, subtotal };
      }),
    [lines]
  );

  const totalAmount = useMemo(
    () => roundAmount(resolvedLines.reduce((s, l) => s + l.subtotal, 0)),
    [resolvedLines]
  );

  const dominantSaleType = resolvedLines.find((l) => l.product)?.product?.sale_type || 'other';

  const downPayment =
    isCredit && totalAmount > 0
      ? roundAmount(totalAmount * (CREDIT_DP_PERCENT / 100))
      : 0;

  const loadPreview = useCallback(async () => {
    if (totalAmount <= 0) {
      setPreview(null);
      setPreviewError(null);
      return;
    }
    
    setPreviewLoading(true);
    setPreviewError(null);
    try {
      const data = await previewSale({
        sale_type: dominantSaleType,
        payment_method: form.payment_method,
        total_amount: totalAmount,
        down_payment: downPayment,
      });
      setPreview(data);
    } catch (err) {
      console.error('Preview error:', err);
      setPreviewError(err.message);
      setPreview(null);
    } finally {
      setPreviewLoading(false);
    }
  }, [dominantSaleType, form.payment_method, totalAmount, downPayment]);

  useEffect(() => {
    const t = setTimeout(loadPreview, 400);
    return () => clearTimeout(t);
  }, [loadPreview]);

  const update = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setSuccessMsg(null);
    setSubmitError(null);
  };

  const updateLine = (index, field, value) => {
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (field === 'quantity') {
          const v = value === '' ? 1 : Math.max(1, parseInt(value, 10) || 1);
          return { ...l, quantity: v };
        }
        return { ...l, [field]: value };
      })
    );
    setSuccessMsg(null);
    setSubmitError(null);
  };

  const addLine = () => setLines((p) => [...p, emptyLine()]);
  const removeLine = (index) =>
    setLines((p) => (p.length > 1 ? p.filter((_, i) => i !== index) : p));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (totalAmount <= 0) {
      setSubmitError('Total amount must be greater than 0');
      return;
    }
    
    if (!resolvedLines.some((l) => l.product && l.qty > 0)) {
      setSubmitError('Please select at least one product with a valid quantity.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSuccessMsg(null);

    const invoiceLines = resolvedLines
      .filter((l) => l.product && l.qty > 0)
      .map((l) => `${l.product.label} x${l.qty}`)
      .join(', ');

    const memoText =
      form.memo.trim() ||
      `Invoice: ${invoiceLines}`;

    try {
      const result = await createSale({
        sale_type: dominantSaleType,
        payment_method: form.payment_method,
        total_amount: totalAmount,
        date: form.date,
        memo: memoText,
        // Kirim string kosong aja, gak usah ribet
        customer_name: form.customer_name.trim() || 'Walk-in Customer',
        partner_id: null,
      });
      setSuccessMsg(`Transaction ${result.id} saved successfully.`);
      setForm({ ...initialForm, date: todayInputValue() });
      setLines([emptyLine()]);
      setPreview(null);
      onSuccess?.(result);
    } catch (err) {
      console.error('Submit error:', err);
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const productOptions = [
    { value: '', label: '— Select product —' },
    ...PRODUCT_CATALOG.map((p) => ({
      value: p.value,
      label: `${p.label} — ${formatCurrency(p.price)}`,
    })),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader
          title="Sales Transaction"
          subtitle="Enter transaction details"
        />

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <Input
            label="Customer Name (Optional)"
            value={form.customer_name}
            onChange={(e) => update('customer_name', e.target.value)}
            placeholder="Walk-in customer / leave empty"
            className="sm:col-span-2"
          />

          <Select
            label="Payment Method"
            value={form.payment_method}
            onChange={(e) => update('payment_method', e.target.value)}
            options={PAYMENT_METHODS}
          />

          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
          />

          {isCredit && totalAmount > 0 && (
            <div className="sm:col-span-2 p-3 rounded-xl bg-teal/5 border border-teal/20 text-sm">
              <p className="text-teal">
                <strong>50% down payment</strong> (fixed):{' '}
                {formatCurrency(downPayment)} → Cash (101)
              </p>
              <p className="text-teal mt-1">
                Remaining {formatCurrency(totalAmount - downPayment)} → Receivable
                (104). Revenue {formatCurrency(totalAmount)} (credit).
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-semibold text-primary flex items-center gap-2">
              <FileText className="w-4 h-4" /> Invoice Items
            </h4>
            <Button type="button" variant="outline" size="sm" onClick={addLine}>
              <Plus className="w-4 h-4" /> Add item
            </Button>
          </div>

          <div className="hidden sm:grid grid-cols-12 gap-2 px-3 text-xs font-medium text-teal/60 uppercase tracking-wide">
            <div className="col-span-6">Product / Service</div>
            <div className="col-span-2 text-center">Qty</div>
            <div className="col-span-2 text-right">Unit Price</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          {lines.map((line, index) => {
            const resolved = resolvedLines[index];
            return (
              <div
                key={index}
                className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl bg-cream/40 border border-cream"
              >
                <div className="col-span-12 sm:col-span-6">
                  <select
                    className="w-full text-sm rounded-xl border border-cream bg-white px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-teal/30"
                    value={line.product_id}
                    onChange={(e) => updateLine(index, 'product_id', e.target.value)}
                  >
                    {productOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="w-full text-sm rounded-xl border border-cream bg-white px-3 py-2 text-center text-primary focus:outline-none focus:ring-2 focus:ring-teal/30"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                  />
                </div>

                <div className="col-span-4 sm:col-span-2 text-right text-sm text-primary font-medium pr-1">
                  {resolved.product ? formatCurrency(resolved.unitPrice) : '—'}
                </div>

                <div className="col-span-3 sm:col-span-1 text-right text-sm font-bold text-primary">
                  {resolved.subtotal > 0 ? formatCurrency(resolved.subtotal) : '—'}
                </div>

                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeLine(index)}
                    className="p-1.5 text-rose hover:bg-rose/10 rounded-lg"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex justify-end items-center gap-4 px-3 pt-2 border-t border-cream">
            <span className="text-sm font-semibold text-primary">Total</span>
            <span className="text-lg font-bold text-primary">
              {totalAmount > 0 ? formatCurrency(totalAmount) : '—'}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <Input
            label="Description / Memo (optional)"
            value={form.memo}
            onChange={(e) => update('memo', e.target.value)}
            placeholder="Optional description"
          />
        </div>

        {submitError && <p className="mt-4 text-sm text-rose">{submitError}</p>}
        {successMsg && <p className="mt-4 text-sm text-olive font-medium">{successMsg}</p>}

        <div className="flex flex-wrap gap-3 mt-6">
          <Button type="submit" disabled={submitting || totalAmount <= 0}>
            <Save className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Save Transaction'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={loadPreview}
            disabled={previewLoading}
          >
            <RefreshCw className={`w-4 h-4 ${previewLoading ? 'animate-spin' : ''}`} />
            Refresh Preview
          </Button>
        </div>
      </Card>

      <div className="space-y-4">
        {previewLoading && (
          <p className="text-sm text-teal animate-pulse">Loading journal preview...</p>
        )}
        {previewError && <p className="text-sm text-rose">{previewError}</p>}
        {preview && !previewError && (
          <>
            <CashFlowSummary
              impacts={preview.impacts}
              remainingBalance={preview.remaining_balance}
              paymentMethod={form.payment_method}
            />
            <JournalPreview
              lines={preview.lines}
              remainingBalance={preview.remaining_balance}
            />
          </>
        )}
      </div>
    </form>
  );
}