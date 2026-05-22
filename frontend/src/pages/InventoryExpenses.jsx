import { useState } from 'react';
import PageHeader from '../components/ui/PageHeader';
import PurchaseForm from '../components/purchases/PurchaseForm';
import ExpenseForm from '../components/expenses/ExpenseForm';
import TransactionListCard from '../components/shared/TransactionListCard';
import { useFetch } from '../hooks/useFetch';
import { getPurchases, getExpenses } from '../services/api';
import Button from '../components/ui/Button';
import { ShoppingCart, Banknote } from 'lucide-react';

export default function InventoryExpenses() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [purchaseKey, setPurchaseKey] = useState(0);
  const [expenseKey, setExpenseKey] = useState(0);

  const {
    data: purchaseData,
    loading: purchaseLoading,
    error: purchaseError,
  } = useFetch(() => getPurchases({ limit: 25 }), [purchaseKey]);

  const {
    data: expenseData,
    loading: expenseLoading,
    error: expenseError,
  } = useFetch(() => getExpenses({ limit: 25 }), [expenseKey]);

  return (
    <div>
      <PageHeader
        title="Inventory & Expenses"
        description="Manage inventory purchases from suppliers and record operational expenses."
      />

      {/* Tab switcher */}
      <div className="flex gap-2 mb-8">
        <Button
          type="button"
          variant={activeTab === 'inventory' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('inventory')}
        >
          <ShoppingCart className="w-4 h-4" />
          Inventory Purchase
        </Button>
        <Button
          type="button"
          variant={activeTab === 'expenses' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('expenses')}
        >
          <Banknote className="w-4 h-4" />
          Operational Expenses
        </Button>
      </div>

      {activeTab === 'inventory' && (
        <>
          <div className="mb-10">
            <PurchaseForm onSuccess={() => setPurchaseKey((k) => k + 1)} />
          </div>
          <TransactionListCard
            title="Purchase history"
            subtitle="Debit 105/106 · Credit 201"
            data={purchaseData}
            loading={purchaseLoading}
            error={purchaseError}
            showAp
          />
        </>
      )}

      {activeTab === 'expenses' && (
        <>
          <div className="mb-10">
            <ExpenseForm onSuccess={() => setExpenseKey((k) => k + 1)} />
          </div>
          <TransactionListCard
            title="Expense history"
            subtitle="Debit expense 501–509 · Credit cash/bank"
            data={expenseData}
            loading={expenseLoading}
            error={expenseError}
          />
        </>
      )}
    </div>
  );
}
