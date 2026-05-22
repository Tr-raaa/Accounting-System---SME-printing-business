import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import AccountsReceivable from './pages/AccountsReceivable';
import InventoryExpenses from './pages/InventoryExpenses';
import GeneralLedger from './pages/GeneralLedger';
import GeneralJournal from './pages/GeneralJournal';
import BalanceSheet from './pages/BalanceSheet';
import IncomeStatement from './pages/IncomeStatement';
import Owner from './pages/Owner';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="receivables" element={<AccountsReceivable />} />
          {/* Merged: Inventory Purchases + Expenses */}
          <Route path="inventory-expenses" element={<InventoryExpenses />} />
          {/* Legacy redirects so old bookmarks still work */}
          <Route path="purchases" element={<Navigate to="/inventory-expenses" replace />} />
          <Route path="expenses" element={<Navigate to="/inventory-expenses" replace />} />
          <Route path="general-ledger" element={<GeneralLedger />} />
          <Route path="general-journal" element={<GeneralJournal />} />
          <Route path="balance-sheet" element={<BalanceSheet />} />
          <Route path="income-statement" element={<IncomeStatement />} />
          <Route path="owner" element={<Owner />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
