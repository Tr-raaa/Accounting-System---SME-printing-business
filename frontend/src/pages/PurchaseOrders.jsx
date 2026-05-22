import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import PurchaseForm from '../components/purchases/PurchaseForm';
import TransactionListCard from '../components/shared/TransactionListCard';
import { useFetch } from '../hooks/useFetch';
import { getPurchases } from '../services/api';

export default function PurchaseOrders() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { data, loading, error } = useFetch(() => getPurchases({ limit: 25 }), [refreshKey]);

  return (
    <div>
      <PageHeader
        title="Purchases"
        description="Buy ATK/supplies — inventory increases, vendor payable (201) is recorded."
      />
      <div className="mb-10">
        <PurchaseForm onSuccess={() => setRefreshKey((k) => k + 1)} />
      </div>
      <TransactionListCard
        title="Purchase history"
        subtitle="Debit 105/106 · Credit 201"
        data={data}
        loading={loading}
        error={error}
        showAp
      />
    </div>
  );
}
