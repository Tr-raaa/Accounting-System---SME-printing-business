import { useState, useCallback, useRef } from 'react';
import {
  PlusCircle, Trash2, BookMarked, AlertCircle, CheckCircle2,
  Info, BookOpen, FilePen, ChevronDown, ChevronUp, Search,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Loading from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { useAccounts } from '../hooks/useAccounts';
import { useFetch } from '../hooks/useFetch';
import { getGeneralJournals, createGeneralJournal, deleteGeneralJournal } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

// ─── helpers ──────────────────────────────────────────────────────────────────

const EMPTY_LINE = () => ({
  id: crypto.randomUUID(),
  account_code: '',
  entry_type: 'debit',
  amount: '',
});

function sumType(lines, type) {
  return lines.reduce(
    (s, l) => (l.entry_type === type ? s + (parseFloat(l.amount) || 0) : s),
    0
  );
}

function roundMoney(v) {
  return Math.round(Number(v) * 100) / 100;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function firstOfMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

// Colour badge per transaction type group
function typeBadgeVariant(type = '') {
  if (type.startsWith('sale_')) return 'success';
  if (type.startsWith('purchase_')) return 'warning';
  if (type.startsWith('expense_')) return 'error';
  if (type === 'ar_payment') return 'info';
  if (type.startsWith('owner_')) return 'default';
  if (type === 'general_journal') return 'info';
  return 'default';
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────

function TabBar({ active, onChange }) {
  const tabs = [
    { id: 'book', label: 'Journal Book', icon: BookOpen },
    { id: 'new',  label: 'New Entry',    icon: FilePen  },
  ];
  return (
    <div className="flex gap-1 bg-primary/5 rounded-xl p-1 w-fit">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200
            ${active === id
              ? 'bg-white text-primary shadow-sm'
              : 'text-teal/70 hover:text-primary'
            }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── New Entry form ───────────────────────────────────────────────────────────

function LineRow({ line, accountOptions, onChange, onRemove, canRemove }) {
  return (
    <div className="grid grid-cols-12 gap-2 items-center">
      <div className="col-span-5">
        <Select
          placeholder="Select account…"
          value={line.account_code}
          onChange={(e) => onChange({ ...line, account_code: e.target.value })}
          options={accountOptions}
        />
      </div>
      <div className="col-span-3">
        <Select
          value={line.entry_type}
          onChange={(e) => onChange({ ...line, entry_type: e.target.value })}
          options={[
            { value: 'debit',  label: 'Debit'  },
            { value: 'credit', label: 'Credit' },
          ]}
        />
      </div>
      <div className="col-span-3">
        <Input
          type="number"
          min="0"
          step="1"
          placeholder="0"
          value={line.amount}
          onChange={(e) => onChange({ ...line, amount: e.target.value })}
        />
      </div>
      <div className="col-span-1 flex justify-center">
        <button
          type="button"
          disabled={!canRemove}
          onClick={onRemove}
          className="p-1.5 rounded-lg text-rose/60 hover:text-rose hover:bg-rose/10
            disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          title="Remove line"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function NewEntryForm({ accounts, onSuccess }) {
  const [date, setDate]         = useState(todayStr);
  const [memo, setMemo]         = useState('');
  const [lines, setLines]       = useState([EMPTY_LINE(), EMPTY_LINE()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState(null);
  const [success, setSuccess]   = useState(null);

  const accountOptions =
    accounts?.map((a) => ({ value: a.code, label: `${a.code} — ${a.name}` })) ?? [];

  const totalDebit  = sumType(lines, 'debit');
  const totalCredit = sumType(lines, 'credit');
  const isBalanced  =
    roundMoney(totalDebit) === roundMoney(totalCredit) && totalDebit > 0;
  const difference  = roundMoney(Math.abs(totalDebit - totalCredit));

  function updateLine(id, updated) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...updated, id } : l)));
  }
  function removeLine(id) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }
  function addLine() {
    setLines((prev) => [...prev, EMPTY_LINE()]);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);

    if (!memo.trim()) {
      setError('Please enter a memo / description for this entry.');
      return;
    }

    const validLines = lines.filter(
      (l) => l.account_code && l.entry_type && parseFloat(l.amount) > 0
    );

    if (validLines.length < 2) {
      setError('At least two lines with a valid account, type, and amount are required.');
      return;
    }

    if (!isBalanced) {
      setError(`Journal is not balanced. Difference: ${formatCurrency(difference)}`);
      return;
    }

    setSubmitting(true);
    try {
      await createGeneralJournal({
        date,
        memo,
        lines: validLines.map(({ account_code, entry_type, amount }) => ({
          account_code,
          entry_type,
          amount: parseFloat(amount),
        })),
      });
      setSuccess('Journal entry saved successfully.');
      setMemo('');
      setLines([EMPTY_LINE(), EMPTY_LINE()]);
      setDate(todayStr());
      onSuccess(date); // pass the entry date so book can focus on it
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="New Journal Entry"
        subtitle="Every entry must be balanced: total debits = total credits."
      />

      <div className="space-y-5">
        {/* Info */}
        <div className="flex items-start gap-3 rounded-xl bg-olive/10 border border-olive/20 px-4 py-3 text-sm text-primary">
          <Info className="w-4 h-4 mt-0.5 text-olive flex-shrink-0" />
          <span>
            Use this for <strong>adjusting entries</strong> — depreciation, accruals, deferrals,
            or any account correction outside of sales, purchases, and expenses.
          </span>
        </div>

        {/* Date & Memo */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            label="Memo / Description"
            type="text"
            placeholder="e.g. Depreciation adjustment May 2026"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </div>

        {/* Column headers */}
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-teal/60 uppercase tracking-wider px-0.5">
          <div className="col-span-5">Account</div>
          <div className="col-span-3">Debit / Credit</div>
          <div className="col-span-3">Amount (Rp)</div>
          <div className="col-span-1" />
        </div>

        {/* Lines */}
        <div className="space-y-2">
          {lines.map((line) => (
            <LineRow
              key={line.id}
              line={line}
              accountOptions={accountOptions}
              onChange={(updated) => updateLine(line.id, updated)}
              onRemove={() => removeLine(line.id)}
              canRemove={lines.length > 2}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={addLine}
          className="flex items-center gap-1.5 text-sm text-olive hover:text-primary font-medium transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Add line
        </button>

        {/* Balance bar */}
        <div
          className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium border transition-colors ${
            totalDebit === 0 && totalCredit === 0
              ? 'bg-cream/50 border-primary/10 text-teal/60'
              : isBalanced
              ? 'bg-olive/10 border-olive/25 text-primary'
              : 'bg-rose/10 border-rose/25 text-primary'
          }`}
        >
          <div className="flex items-center gap-2">
            {totalDebit === 0 && totalCredit === 0 ? (
              <Info className="w-4 h-4" />
            ) : isBalanced ? (
              <CheckCircle2 className="w-4 h-4 text-olive" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose" />
            )}
            <span>
              Debit {formatCurrency(totalDebit)} · Credit {formatCurrency(totalCredit)}
            </span>
          </div>
          <div className="text-xs font-semibold">
            {isBalanced && <span className="text-olive">Balanced ✓</span>}
            {!isBalanced && totalDebit + totalCredit > 0 && (
              <span className="text-rose">Difference: {formatCurrency(difference)}</span>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose/10 border border-rose/20 px-4 py-3 text-sm text-primary">
            <AlertCircle className="w-4 h-4 mt-0.5 text-rose flex-shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 rounded-xl bg-olive/10 border border-olive/20 px-4 py-3 text-sm text-primary">
            <CheckCircle2 className="w-4 h-4 mt-0.5 text-olive flex-shrink-0" />
            {success}
          </div>
        )}

        <Button type="button" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Saving…' : 'Save Journal Entry'}
        </Button>
      </div>
    </Card>
  );
}

// ─── Journal Book ─────────────────────────────────────────────────────────────

function JournalBook({ triggerRefresh, jumpToDate }) {
  // Keep date state INSIDE JournalBook and never reset it from outside.
  // jumpToDate is used once when coming back from New Entry.
  const [dateFrom, setDateFrom] = useState(firstOfMonthStr);
  const [dateTo,   setDateTo]   = useState(todayStr);
  const [filterKey, setFilterKey] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const appliedRef = useRef(false);

  // When parent signals a new entry was saved, widen the date range to
  // include it and re-fetch — without destroying the user's current filter.
  const prevRefresh = useRef(triggerRefresh);
  if (triggerRefresh !== prevRefresh.current) {
    prevRefresh.current = triggerRefresh;
    if (jumpToDate) {
      // Expand dateTo if the saved entry is after current dateTo
      if (jumpToDate > dateTo) setDateTo(jumpToDate);
      // Expand dateFrom if the saved entry is before current dateFrom
      if (jumpToDate < dateFrom) setDateFrom(jumpToDate);
    }
    setFilterKey((k) => k + 1);
  }

  const { data, loading, error, refetch } = useFetch(
    () => getGeneralJournals({ date_from: dateFrom, date_to: dateTo }),
    [filterKey]
  );

  function applyFilter() {
    setFilterKey((k) => k + 1);
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    if (!window.confirm('Delete this manual journal entry? This cannot be undone.\n\nNote: only manual adjustments (JU-…) can be deleted.')) return;
    setDeletingId(id);
    setDeleteError(null);
    try {
      await deleteGeneralJournal(id);
      refetch();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const grandTotalDebit = data
    ? data.reduce((s, e) => s + e.lines.filter((l) => l.entry_type === 'debit').reduce((a, l) => a + Number(l.amount), 0), 0)
    : 0;
  const grandTotalCredit = data
    ? data.reduce((s, e) => s + e.lines.filter((l) => l.entry_type === 'credit').reduce((a, l) => a + Number(l.amount), 0), 0)
    : 0;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <Input
            label="From"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-44"
          />
          <Input
            label="To"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-44"
          />
          <Button type="button" onClick={applyFilter} className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Show Journal
          </Button>
        </div>
      </Card>

      {deleteError && (
        <div className="flex items-center gap-2 rounded-xl bg-rose/10 border border-rose/20 px-4 py-3 text-sm text-primary">
          <AlertCircle className="w-4 h-4 text-rose flex-shrink-0" />
          {deleteError}
        </div>
      )}

      {loading && <Loading />}
      {error && <Card><p className="text-rose text-sm">{error}</p></Card>}

      {!loading && !error && data && data.length === 0 && (
        <Card>
          <EmptyState
            title="No entries for this period"
            message="Try a different date range, or create a new journal entry."
            icon={BookMarked}
          />
        </Card>
      )}

      {!loading && !error && data && data.length > 0 && (
        <Card>
          {/* Period heading */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-teal/60 uppercase tracking-wider">
                General Journal — All Transactions
              </p>
              <p className="text-sm font-medium text-primary mt-0.5">
                {formatDate(dateFrom)} — {formatDate(dateTo)}
                <span className="text-teal/50 ml-2 font-normal">
                  · {data.length} entr{data.length === 1 ? 'y' : 'ies'}
                </span>
              </p>
            </div>
          </div>

          {/* Table column headers */}
          <div className="grid grid-cols-12 gap-x-3 text-xs font-semibold text-teal/55 uppercase tracking-wider border-b-2 border-primary/10 pb-2 mb-0">
            <div className="col-span-2">Date</div>
            <div className="col-span-2">Ref</div>
            <div className="col-span-4">Description</div>
            <div className="col-span-2 text-right">Debit (Rp)</div>
            <div className="col-span-2 text-right">Credit (Rp)</div>
          </div>

          {/* Entry rows */}
          <div className="divide-y divide-primary/5">
            {data.map((entry) => {
              const isExpanded = expandedId === entry.id;
              const entryDebit = entry.lines
                .filter((l) => l.entry_type === 'debit')
                .reduce((s, l) => s + Number(l.amount), 0);
              const entryCredit = entry.lines
                .filter((l) => l.entry_type === 'credit')
                .reduce((s, l) => s + Number(l.amount), 0);
              const isManual = entry.type === 'general_journal';

              return (
                <div key={entry.id} className="group">
                  {/* Summary row */}
                  <div
                    className="grid grid-cols-12 gap-x-3 items-center py-3 cursor-pointer hover:bg-cream/60 rounded-lg px-1 -mx-1 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  >
                    <div className="col-span-2 text-sm text-primary font-medium whitespace-nowrap">
                      {formatDate(entry.date)}
                    </div>

                    <div className="col-span-2 min-w-0">
                      <span className="font-mono text-xs bg-primary/6 text-teal px-1.5 py-0.5 rounded break-all">
                        {entry.id}
                      </span>
                    </div>

                    <div className="col-span-4 min-w-0">
                      <p className="text-sm text-primary font-medium leading-snug truncate">
                        {entry.memo}
                      </p>
                      <p className="text-xs text-teal/50 mt-0.5 truncate">
                        {entry.type_label}
                        {entry.partner_name ? ` · ${entry.partner_name}` : ''}
                      </p>
                    </div>

                    <div className="col-span-2 text-right text-sm font-semibold text-primary tabular-nums">
                      {formatCurrency(entryDebit)}
                    </div>

                    <div className="col-span-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-sm font-semibold text-primary tabular-nums">
                          {formatCurrency(entryCredit)}
                        </span>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isManual && (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(entry.id, e)}
                              disabled={deletingId === entry.id}
                              className="p-1 rounded text-rose/50 hover:text-rose hover:bg-rose/10 disabled:opacity-30 transition-colors"
                              title="Delete adjustment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {isExpanded
                            ? <ChevronUp className="w-3.5 h-3.5 text-teal/40" />
                            : <ChevronDown className="w-3.5 h-3.5 text-teal/40" />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded accounting journal detail */}
                  {isExpanded && (
                    <div className="mx-1 mb-3 rounded-xl border border-primary/10 overflow-hidden bg-cream/40">
                      {/* Sub-header */}
                      <div className="flex items-center justify-between px-4 py-2 bg-primary/4 border-b border-primary/8">
                        <div className="flex items-center gap-2 text-xs text-teal/60">
                          <span className="font-mono">{entry.id}</span>
                          <span>·</span>
                          <span>{formatDate(entry.date)}</span>
                          {entry.partner_name && (
                            <>
                              <span>·</span>
                              <span>{entry.partner_name}</span>
                            </>
                          )}
                        </div>
                        <span className="text-xs font-medium text-teal/70 italic">
                          {entry.type_label}
                        </span>
                      </div>

                      {/* Column labels inside expanded */}
                      <div className="grid grid-cols-12 gap-x-3 text-xs font-semibold text-teal/50 uppercase tracking-wider px-4 py-2 bg-primary/2">
                        <div className="col-span-1">Code</div>
                        <div className="col-span-7">Account Name</div>
                        <div className="col-span-2 text-right">Debit</div>
                        <div className="col-span-2 text-right">Credit</div>
                      </div>

                      {/* Journal lines — classic accounting layout:
                          debit lines flush left, credit lines indented */}
                      <div className="divide-y divide-primary/5">
                        {entry.lines.map((line, i) => (
                          <div
                            key={i}
                            className="grid grid-cols-12 gap-x-3 items-center px-4 py-2.5 text-sm"
                          >
                            <div className="col-span-1 font-mono text-xs text-teal/60">
                              {line.account_code}
                            </div>
                            <div
                              className={`col-span-7 ${
                                line.entry_type === 'credit'
                                  ? 'pl-8 italic text-teal'
                                  : 'font-medium text-primary'
                              }`}
                            >
                              {line.account_name}
                            </div>
                            <div className="col-span-2 text-right font-semibold text-primary tabular-nums">
                              {line.entry_type === 'debit'
                                ? formatCurrency(line.amount)
                                : '—'}
                            </div>
                            <div className="col-span-2 text-right font-semibold text-primary tabular-nums">
                              {line.entry_type === 'credit'
                                ? formatCurrency(line.amount)
                                : '—'}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Entry sub-total */}
                      <div className="grid grid-cols-12 gap-x-3 px-4 py-2 border-t border-primary/10 bg-primary/3 text-xs font-bold">
                        <div className="col-span-8 text-teal/60 uppercase tracking-wide">
                          Entry Total
                        </div>
                        <div className="col-span-2 text-right text-primary tabular-nums">
                          {formatCurrency(entryDebit)}
                        </div>
                        <div className="col-span-2 text-right text-primary tabular-nums">
                          {formatCurrency(entryCredit)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Grand total footer */}
          <div className="mt-4 pt-3 border-t-2 border-primary/20 grid grid-cols-12 gap-x-3">
            <div className="col-span-8 flex items-center text-xs font-bold text-teal/60 uppercase tracking-wide">
              Grand Total ({data.length} entries)
            </div>
            <div className="col-span-2 text-right text-sm font-bold text-primary tabular-nums">
              {formatCurrency(grandTotalDebit)}
            </div>
            <div className="col-span-2 text-right text-sm font-bold text-primary tabular-nums">
              {formatCurrency(grandTotalCredit)}
            </div>
          </div>

          {roundMoney(grandTotalDebit) === roundMoney(grandTotalCredit) && (
            <div className="mt-2 text-right text-xs text-olive font-semibold flex items-center justify-end gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All entries balanced
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GeneralJournal() {
  const [tab, setTab] = useState('book');
  // triggerRefresh increments each time a new entry is saved
  const [triggerRefresh, setTriggerRefresh] = useState(0);
  // jumpToDate holds the date of the last saved entry so JournalBook
  // can widen its range if needed — without resetting anything else
  const [jumpToDate, setJumpToDate] = useState(null);

  const { data: accounts, loading: loadingAccounts } = useAccounts();

  const handleSaved = useCallback((entryDate) => {
    setJumpToDate(entryDate);
    setTriggerRefresh((n) => n + 1);
    // Switch to book tab after a short delay so the success message is visible
    setTimeout(() => setTab('book'), 800);
  }, []);

  return (
    <div>
      <PageHeader
        title="General Journal"
        description="Complete record of all journal entries — sales, purchases, expenses, and manual adjustments."
      />

      <div className="space-y-5">
        <TabBar active={tab} onChange={setTab} />

        {tab === 'new' && (
          loadingAccounts
            ? <Loading />
            : <NewEntryForm accounts={accounts} onSuccess={handleSaved} />
        )}

        {/* JournalBook is always mounted when tab === 'book' so its
            internal date state is never accidentally reset */}
        <div className={tab === 'book' ? '' : 'hidden'}>
          <JournalBook
            triggerRefresh={triggerRefresh}
            jumpToDate={jumpToDate}
          />
        </div>
      </div>
    </div>
  );
}
