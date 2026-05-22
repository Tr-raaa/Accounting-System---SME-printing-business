import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import ExpenseForm from '../components/expenses/ExpenseForm';
import TransactionListCard from '../components/shared/TransactionListCard';
import { useFetch } from '../hooks/useFetch';
import { getExpenses } from '../services/api';

export default function Expenses() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { data, loading, error } = useFetch(() => getExpenses({ limit: 25 }), [refreshKey]);

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Salaries, rent, utilities, repairs, and more — paid from cash or bank only."
      />
      <div className="mb-10">
        <ExpenseForm onSuccess={() => setRefreshKey((k) => k + 1)} />
      </div>
      <TransactionListCard
        title="Expense history"
        subtitle="Debit expense 501–509 · Credit cash/bank"
        data={data}
        loading={loading}
        error={error}
      />
    </div>
  );
}
