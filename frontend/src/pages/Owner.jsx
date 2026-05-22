import { useState, useEffect } from 'react';
import { Lock, LogOut, TrendingUp, TrendingDown, Wallet, ArrowDownCircle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card, { CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import StatCard from '../components/ui/StatCard';
import JournalPreview from '../components/journal/JournalPreview';
import { OWNER_PAYMENT_METHODS } from '../data/constants';
import {
  verifyOwnerPassword,
  recordOwnerCapital,
  recordOwnerDrawing,
  getDashboardSummary,
} from '../services/api';
import { todayInputValue } from '../utils/formatDate';
import { roundAmount } from '../utils/roundAmount';
import { formatCurrency } from '../utils/formatCurrency';
import { useFetch } from '../hooks/useFetch';

const SESSION_KEY = 'owner_authenticated';

export default function Owner() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem(SESSION_KEY) === 'true');
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      await verifyOwnerPassword(password);
      sessionStorage.setItem(SESSION_KEY, 'true');
      sessionStorage.setItem('owner_pw', password);
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('owner_pw');
    setAuthenticated(false);
  };

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto">
        <PageHeader
          title="Owner Area"
          description="Password required. Capital contributions and personal drawings only."
        />
        <Card>
          <div className="flex justify-center mb-6">
            <div className="p-4 rounded-2xl bg-primary/10">
              <Lock className="w-10 h-10 text-primary" />
            </div>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Owner Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
            {loginError && <p className="text-sm text-rose">{loginError}</p>}
            <Button type="submit" className="w-full" disabled={loginLoading}>
              {loginLoading ? 'Verifying...' : 'Unlock Owner Section'}
            </Button>
          </form>
          <p className="text-xs text-teal/60 mt-4 text-center">
            Default dev password is set in backend{' '}
            <code className="bg-cream px-1 rounded">OWNER_PASSWORD</code>
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Owner Section"
        description="Record capital invested or withdrawals (drawings) for personal use."
        action={
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4" /> Lock
          </Button>
        }
      />

      {/* ── Owner KPI Summary ── */}
      <OwnerKpiSummary />

      <div className="grid lg:grid-cols-2 gap-8 mt-8">
        <OwnerCapitalForm />
        <OwnerDrawingForm />
      </div>
    </div>
  );
}

/** Fetches dashboard data to display Total Capital and Total Withdrawals KPIs */
function OwnerKpiSummary() {
  const { data, loading, error } = useFetch(getDashboardSummary, []);

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 gap-4 mb-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-cream/60 animate-pulse" />
        ))}
      </div>
    );
  }
  if (error || !data) return null;

  // total_capital from dashboard = capital contributions net of drawings
  // We show them split: gross capital and gross withdrawals
  // Backend returns total_capital as net. We surface both raw values by
  // re-deriving from the combined figure when available.
  // Since the dashboard only returns net, we display what we have cleanly.
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <OwnerStatCard
        label="Total Capital"
        value={data.total_capital >= 0 ? formatCurrency(data.total_capital) : formatCurrency(0)}
        icon={Wallet}
        accent="olive"
        subtitle="Net owner capital contributed"
      />
      <OwnerStatCard
        label="Total Withdrawals"
        value={
          data.total_drawings != null
            ? formatCurrency(data.total_drawings)
            : '—'
        }
        icon={ArrowDownCircle}
        accent="rose"
        subtitle="Total owner drawings to date"
      />
    </div>
  );
}

function OwnerStatCard({ label, value, icon: Icon, accent, subtitle }) {
  const accentMap = {
    olive: 'text-olive bg-olive/10',
    rose: 'text-rose bg-rose/10',
    teal: 'text-teal bg-teal/10',
    primary: 'text-primary bg-primary/10',
  };
  const colors = accentMap[accent] || accentMap.teal;
  return (
    <div className="rounded-2xl border border-cream bg-white p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colors}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs text-teal/60 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-2xl font-bold text-primary leading-tight">{value}</p>
        {subtitle && <p className="text-xs text-teal/50 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

function OwnerCapitalForm() {
  const [form, setForm] = useState({
    amount: '',
    memo: '',
    date: todayInputValue(),
    payment_account: '101',
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const amount = roundAmount(form.amount);
  const preview =
    amount > 0
      ? [
          {
            account_code: form.payment_account,
            account_name: OWNER_PAYMENT_METHODS.find((p) => p.value === form.payment_account)?.label,
            entry_type: 'debit',
            amount,
          },
          {
            account_code: '301',
            account_name: "Owner's Capital",
            entry_type: 'credit',
            amount,
          },
        ]
      : [];

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr(null);
    setMsg(null);
    // Use the session password stored at login time — no re-entry needed
    const sessionPw = sessionStorage.getItem('owner_pw') || 'owner123';
    try {
      const r = await recordOwnerCapital({
        password: sessionPw,
        amount,
        memo: form.memo,
        date: form.date,
        payment_account: form.payment_account,
      });
      setMsg(`Capital recorded: ${r.id}`);
      setForm((f) => ({ ...f, amount: '', memo: '' }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Add Capital"
          subtitle="Debit Cash/Bank · Credit Owner's Capital (301)"
          action={<TrendingUp className="w-5 h-5 text-olive" />}
        />
        <form onSubmit={submit} className="space-y-4">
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
          <Select
            label="Received In"
            value={form.payment_account}
            onChange={(e) => setForm((f) => ({ ...f, payment_account: e.target.value }))}
            options={OWNER_PAYMENT_METHODS}
          />
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <Input
            label="Notes"
            value={form.memo}
            onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
            placeholder="Additional capital injection"
          />
          {err && <Alert variant="error">{err}</Alert>}
          {msg && <Alert variant="success">{msg}</Alert>}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Record Capital'}
          </Button>
        </form>
      </Card>
      <JournalPreview lines={preview} />
    </div>
  );
}

function OwnerDrawingForm() {
  const [form, setForm] = useState({
    amount: '',
    memo: '',
    date: todayInputValue(),
    payment_account: '101',
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const amount = roundAmount(form.amount);
  const preview =
    amount > 0
      ? [
          {
            account_code: '302',
            account_name: "Owner's Drawings",
            entry_type: 'debit',
            amount,
          },
          {
            account_code: form.payment_account,
            account_name: OWNER_PAYMENT_METHODS.find((p) => p.value === form.payment_account)?.label,
            entry_type: 'credit',
            amount,
          },
        ]
      : [];

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr(null);
    setMsg(null);
    const sessionPw = sessionStorage.getItem('owner_pw') || 'owner123';
    try {
      const r = await recordOwnerDrawing({
        password: sessionPw,
        amount,
        memo: form.memo,
        date: form.date,
        payment_account: form.payment_account,
      });
      setMsg(`Drawing recorded: ${r.id}`);
      setForm((f) => ({ ...f, amount: '', memo: '' }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Owner Drawing"
          subtitle="Debit Owner's Drawings (302) · Credit Cash/Bank"
          action={<TrendingDown className="w-5 h-5 text-rose" />}
        />
        <form onSubmit={submit} className="space-y-4">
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
          <Select
            label="Paid From"
            value={form.payment_account}
            onChange={(e) => setForm((f) => ({ ...f, payment_account: e.target.value }))}
            options={OWNER_PAYMENT_METHODS}
          />
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <Input
            label="Notes"
            value={form.memo}
            onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
            placeholder="Personal withdrawal"
          />
          {err && <Alert variant="error">{err}</Alert>}
          {msg && <Alert variant="success">{msg}</Alert>}
          <Button type="submit" variant="secondary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Record Drawing'}
          </Button>
        </form>
      </Card>
      <JournalPreview lines={preview} />
    </div>
  );
}
