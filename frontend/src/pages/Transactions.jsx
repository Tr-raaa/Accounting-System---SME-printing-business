import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import TransactionForm from '../components/transactions/TransactionForm';
import TransactionTable from '../components/transactions/TransactionTable';

export default function Transactions() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Record photocopy, print, and stationery sales. Journals are automatic — cash, bank, QRIS, or credit with 50% down payment."
      />

      <div className="mb-10">
        <TransactionForm onSuccess={() => setRefreshKey((k) => k + 1)} />
      </div>

      <TransactionTable refreshKey={refreshKey} />
    </div>
  );
}
