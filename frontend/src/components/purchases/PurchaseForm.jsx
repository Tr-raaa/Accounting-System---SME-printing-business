import { useState, useMemo } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import Card, { CardHeader } from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import JournalPreview from '../journal/JournalPreview';
import { createPurchase } from '../../services/api';
import { todayInputValue } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { roundAmount } from '../../utils/roundAmount';

const INVENTORY_OPTIONS = [
  { value: '105', label: '105 — ATK/Stationery Inventory' },
  { value: '106', label: '106 — Supplies Inventory' },
];

/**
 * Hardcoded supplier / vendor list (Pratama Print approved vendors).
 * To add more, append to this array.
 */
export const SUPPLIER_LIST = [
  { value: 'PT Rejeki Jayka Utama', label: 'PT Rejeki Jayka Utama' },
  { value: 'PT Kanko Sukses Indonesia', label: 'PT Kanko Sukses Indonesia' },
  { value: 'PT Fiber-Castel Indonesia', label: 'PT Fiber-Castel Indonesia' },
  { value: 'PT Surya Mas Pulp & Kertas', label: 'PT Surya Mas Pulp & Kertas' },
  { value: 'PT Asaba Maksindo', label: 'PT Asaba Maksindo' },
  { value: 'PT Apson Indonesia', label: 'PT Apson Indonesia' },
  { value: 'PT Dataskrip Solusindo', label: 'PT Dataskrip Solusindo' },
  { value: 'PT Astragrafika Utama Tbk', label: 'PT Astragrafika Utama Tbk' },
  { value: 'PT Rino Mandiri Supplier', label: 'PT Rino Mandiri Supplier' },
  { value: 'Percetakan Luas Indonesia', label: 'Percetakan Luas Indonesia' },
];

const emptyLine = () => ({ name: '', quantity: 1, unit_price: '' });

export default function PurchaseForm({ onSuccess }) {
  const [form, setForm] = useState({
    vendor_name: '',
    inventory_account: '105',
    memo: '',
    date: todayInputValue(),
  });
  const [lines, setLines] = useState([emptyLine()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const total = useMemo(
    () =>
      roundAmount(
        lines.reduce(
          (s, l) => s + (Number(l.quantity) || 0) * (Number(l.unit_price) || 0),
          0
        )
      ),
    [lines]
  );

  const previewLines =
    total > 0
      ? [
          {
            account_code: form.inventory_account,
            account_name:
              INVENTORY_OPTIONS.find((o) => o.value === form.inventory_account)?.label,
            entry_type: 'debit',
            amount: total,
          },
          {
            account_code: '201',
            account_name: 'AP Supplier/Vendor',
            entry_type: 'credit',
            amount: total,
          },
        ]
      : [];

  const updateLine = (index, field, value) => {
    const v =
      field === 'unit_price' || field === 'quantity'
        ? value === ''
          ? ''
          : String(
              field === 'quantity'
                ? Math.max(1, roundAmount(value))
                : roundAmount(value)
            )
        : value;
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: v } : l)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const validLines = lines.filter(
        (l) => l.name.trim() && Number(l.quantity) > 0 && Number(l.unit_price) > 0
      );
      if (!form.vendor_name.trim()) throw new Error('Please select a supplier/vendor');
      if (!validLines.length) throw new Error('Add at least one purchase item');

      const result = await createPurchase({
        vendor_name: form.vendor_name.trim(),
        inventory_account: form.inventory_account,
        memo: form.memo,
        date: form.date,
        total_amount: total,
        items: validLines.map((l) => ({
          name: l.name.trim(),
          quantity: Number(l.quantity),
          unit_price: roundAmount(l.unit_price),
        })),
      });
      setSuccess(
        `Purchase ${result.id} recorded. Vendor payable: ${formatCurrency(total)}`
      );
      setLines([emptyLine()]);
      setForm((f) => ({ ...f, memo: '', vendor_name: '' }));
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const supplierOptions = [
    { value: '', label: '— Select supplier —' },
    ...SUPPLIER_LIST,
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader
          title="Inventory Purchase"
          subtitle="Debit inventory · Credit vendor AP (201)"
        />

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {/* Supplier dropdown */}
          <Select
            label="Supplier / Vendor"
            required
            value={form.vendor_name}
            onChange={(e) => setForm((f) => ({ ...f, vendor_name: e.target.value }))}
            options={supplierOptions}
            className="sm:col-span-2"
          />

          <Select
            label="Inventory Account"
            value={form.inventory_account}
            onChange={(e) =>
              setForm((f) => ({ ...f, inventory_account: e.target.value }))
            }
            options={INVENTORY_OPTIONS}
          />

          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />

          <Input
            label="Notes"
            className="sm:col-span-2"
            value={form.memo}
            onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
            placeholder="Monthly stationery order"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-primary">Items</h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLines((p) => [...p, emptyLine()])}
            >
              <Plus className="w-4 h-4" /> Add item
            </Button>
          </div>

          {/* Column headers */}
          <div className="hidden sm:grid grid-cols-12 gap-2 px-3 text-xs font-medium text-teal/60 uppercase tracking-wide">
            <div className="col-span-5">Item name</div>
            <div className="col-span-2 text-center">Qty</div>
            <div className="col-span-3 text-right">Unit price (IDR)</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          {lines.map((line, index) => {
            const subtotal = roundAmount(
              (Number(line.quantity) || 0) * (Number(line.unit_price) || 0)
            );
            return (
              <div
                key={index}
                className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl bg-cream/40"
              >
                <div className="col-span-12 sm:col-span-5">
                  <Input
                    label={index === 0 ? 'Item name' : undefined}
                    value={line.name}
                    onChange={(e) => updateLine(index, 'name', e.target.value)}
                    placeholder="e.g. A4 Paper Rim"
                  />
                </div>
                <div className="col-span-4 sm:col-span-2">
                  <Input
                    label={index === 0 ? 'Qty' : undefined}
                    type="number"
                    min="1"
                    step="1"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                  />
                </div>
                <div className="col-span-6 sm:col-span-3">
                  <Input
                    label={index === 0 ? 'Unit price' : undefined}
                    type="number"
                    min="0"
                    step="1"
                    value={line.unit_price}
                    onChange={(e) => updateLine(index, 'unit_price', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="col-span-1 sm:col-span-1 text-right text-sm font-semibold text-primary pr-1">
                  {subtotal > 0 ? formatCurrency(subtotal) : '—'}
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setLines((p) =>
                        p.length > 1 ? p.filter((_, i) => i !== index) : p
                      )
                    }
                    className="p-2 text-rose hover:bg-rose/10 rounded-lg"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-right font-bold text-primary mt-4">
          Total: {formatCurrency(total)}
        </p>
        {error && <p className="text-sm text-rose mt-2">{error}</p>}
        {success && <p className="text-sm text-olive mt-2">{success}</p>}

        <Button type="submit" className="mt-4" disabled={submitting || total <= 0}>
          <Save className="w-4 h-4" />
          {submitting ? 'Saving...' : 'Save Purchase'}
        </Button>
      </Card>

      <JournalPreview lines={previewLines} />
    </form>
  );
}
