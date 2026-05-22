// frontend/src/services/api.js

import axios from 'axios';

// Using relative URL because Vite proxy handles it
// Vite proxy forwards /api to http://localhost:5000/api
const api = axios.create({
  baseURL: '/api',  // ← This works with Vite proxy
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timeout - server may be slow'));
    }
    if (!error.response) {
      return Promise.reject(new Error('Network error - cannot connect to server'));
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'A server error occurred';
    return Promise.reject(new Error(message));
  }
);

// ——— Dashboard ———
export const getDashboardSummary = () =>
  api.get('/dashboard/summary').then((r) => r.data.data);

// ——— Accounts ———
export const getAccounts = (params) =>
  api.get('/accounts', { params }).then((r) => r.data.data);

export const getAccount = (code) =>
  api.get(`/accounts/${code}`).then((r) => r.data.data);

// ——— Partners ———
export const getPartners = (params) =>
  api.get('/partners', { params }).then((r) => r.data.data);

export const createPartner = (body) =>
  api.post('/partners', body).then((r) => r.data.data);

// ——— Transactions ———
export const getTransactions = (params) =>
  api.get('/transactions', { params }).then((r) => r.data.data);

export const getTransaction = (id) =>
  api.get(`/transactions/${id}`).then((r) => r.data.data);

export const previewSale = (body) =>
  api.post('/transactions/preview', body).then((r) => r.data.data);

export const createSale = (body) =>
  api.post('/transactions/sale', body).then((r) => r.data.data);

// ——— Receivables ———
export const getReceivables = () =>
  api.get('/receivables').then((r) => r.data.data);

export const getReceivable = (id) =>
  api.get(`/receivables/${id}`).then((r) => r.data.data);

export const payReceivable = (id, body) =>
  api.post(`/receivables/${id}/pay`, body).then((r) => r.data.data);

// ——— Purchases ———
export const getPurchases = (params) =>
  api.get('/purchases', { params }).then((r) => r.data.data);

export const createPurchase = (body) =>
  api.post('/purchases', body).then((r) => r.data.data);

// ——— Expenses ———
export const getExpenseCategories = () =>
  api.get('/expenses/categories').then((r) => r.data.data);

export const getExpenses = (params) =>
  api.get('/expenses', { params }).then((r) => r.data.data);

export const previewExpense = (body) =>
  api.post('/expenses/preview', body).then((r) => r.data.data);

export const createExpense = (body) =>
  api.post('/expenses', body).then((r) => r.data.data);

// ——— Reports ———
export const getTrialBalance = () =>
  api.get('/reports/trial-balance').then((r) => r.data.data);

export const getBalanceSheet = () =>
  api.get('/reports/balance-sheet').then((r) => r.data.data);

export const getIncomeStatement = (params) =>
  api.get('/reports/income-statement', { params }).then((r) => r.data.data);

export const getGeneralLedger = (code, params) =>
  api.get(`/reports/general-ledger/${code}`, { params }).then((r) => r.data.data);

// ——— General Journal ———
export const getGeneralJournals = (params) =>
  api.get('/general-journal', { params }).then((r) => r.data.data);

export const getGeneralJournalEntry = (id) =>
  api.get(`/general-journal/${id}`).then((r) => r.data.data);

export const createGeneralJournal = (body) =>
  api.post('/general-journal', body).then((r) => r.data.data);

export const deleteGeneralJournal = (id) =>
  api.delete(`/general-journal/${id}`).then((r) => r.data.data);

// ——— Owner (password protected) ———
export const verifyOwnerPassword = (password) =>
  api.post('/owner/verify', { password }).then((r) => r.data);

export const recordOwnerCapital = (body) =>
  api.post('/owner/capital', body).then((r) => r.data.data);

export const recordOwnerDrawing = (body) =>
  api.post('/owner/drawing', body).then((r) => r.data.data);

export default api;