import { TrendingUp, Receipt, PiggyBank } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';
import { getDashboardSummary } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import Card, { CardHeader } from '../components/ui/Card';
import Alert from '../components/ui/Alert';
import EmptyState from '../components/ui/EmptyState';
import { DashboardSkeleton } from '../components/ui/Skeleton';
import Table from '../components/ui/Table';
import RevenueExpenseChart from '../components/charts/RevenueExpenseChart';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import Badge from '../components/ui/Badge';

export default function Dashboard() {
  const { data, loading, error } = useFetch(getDashboardSummary, []);

  if (loading) return <DashboardSkeleton />;
  if (error) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <Alert variant="error" title="Failed to load dashboard">
          <p>{error}</p>
          <p className="text-teal text-xs mt-2">
            Ensure the backend is running on port 5000 and PostgreSQL is connected.
          </p>
        </Alert>
      </div>
    );
  }

  const columns = [
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'id', label: 'ID', className: 'font-mono text-xs' },
    { key: 'memo', label: 'Description' },
    {
      key: 'type',
      label: 'Type',
      render: (r) => <Badge variant="info">{r.type}</Badge>,
    },
    {
      key: 'total_amount',
      label: 'Amount',
      className: 'text-right',
      render: (r) => (
        <span className="font-semibold">{formatCurrency(r.total_amount)}</span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Financial overview — revenue, expenses, and profit."
      />

      {/* ── 3 KPI cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Revenue"
          value={formatCurrency(data.total_income)}
          icon={TrendingUp}
          accent="olive"
        />
        <StatCard
          label="Expenses"
          value={formatCurrency(data.total_expense)}
          icon={Receipt}
          accent="rose"
        />
        <StatCard
          label="Profit"
          value={formatCurrency(data.profit)}
          icon={PiggyBank}
          accent={data.profit >= 0 ? 'teal' : 'rose'}
        />
      </div>

      <Card className="mb-8">
        <CardHeader title="Revenue vs Expense" subtitle="Last 7 days" />
        <RevenueExpenseChart data={data.chart} />
      </Card>

      <Card>
        <CardHeader title="Recent Transactions" subtitle="Latest 8 entries" />
        {data.recent_transactions?.length ? (
          <Table
            columns={columns}
            data={data.recent_transactions}
            keyField="id"
          />
        ) : (
          <EmptyState title="No transactions yet" />
        )}
      </Card>
    </div>
  );
}
