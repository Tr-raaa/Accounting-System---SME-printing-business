import {
  LayoutDashboard,
  Receipt,
  Wallet,
  PackageSearch,
  BookOpen,
  FileSpreadsheet,
  TrendingUp,
  Lock,
  ClipboardEdit,
} from 'lucide-react';

export const APP_NAME = 'Pratama Print';
export const APP_SUBTITLE = 'Digital Accounting';

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/transactions', label: 'Transactions', icon: Receipt },
  { path: '/receivables', label: 'Receivables', icon: Wallet },
  { path: '/inventory-expenses', label: 'Inventory & Expenses', icon: PackageSearch },
  { path: '/general-ledger', label: 'General Ledger', icon: BookOpen },
  { path: '/general-journal', label: 'General Journal', icon: ClipboardEdit },
  { path: '/balance-sheet', label: 'Balance Sheet', icon: FileSpreadsheet },
  { path: '/income-statement', label: 'Income Statement', icon: TrendingUp },
  { path: '/owner', label: 'Owner', icon: Lock },
];

export const SALE_TYPES = [
  { value: 'atk', label: 'Stationery Sales', revenueCode: '401' },
  { value: 'photocopy', label: 'Photocopy & Print', revenueCode: '402' },
  { value: 'custom_print', label: 'Custom Printing', revenueCode: '403' },
  { value: 'other', label: 'Other Income', revenueCode: '404' },
];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', accountCode: '101' },
  { value: 'bank', label: 'Bank Transfer', accountCode: '102' },
  { value: 'qris', label: 'QRIS', accountCode: '103' },
  { value: 'credit', label: 'Credit / Receivable (50% DP)', accountCode: '104' },
];

export const EXPENSE_CATEGORIES = [
  { value: 'salary', label: 'Salaries' },
  { value: 'rent', label: 'Rent' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'internet', label: 'Internet' },
  { value: 'repair', label: 'Machine Service' },
  { value: 'bank_fee', label: 'Bank Fees' },
  { value: 'misc', label: 'Miscellaneous' },
];

export const EXPENSE_PAYMENT_METHODS = [
  { value: '101', label: 'Cash' },
  { value: '102', label: 'Bank Account' },
];

export const OWNER_PAYMENT_METHODS = [
  { value: '101', label: 'Cash' },
  { value: '102', label: 'Bank Account' },
];

export const CREDIT_DP_PERCENT = 50;

/**
 * PRODUCT_CATALOG — master data for the transaction form.
 * Each product maps to a sale_type (for accounting) and has a unit price.
 * Add or edit products here; the transaction form will auto-calculate totals.
 */
export const PRODUCT_CATALOG = [
  // Photocopy & Print (revenue: 402)
  { value: 'fotokopi_hitam', label: 'Photocopy B&W (per sheet)', sale_type: 'photocopy', price: 200 },
  { value: 'fotokopi_warna', label: 'Photocopy Color (per sheet)', sale_type: 'photocopy', price: 500 },
  { value: 'print_hitam', label: 'Print B&W (per sheet)', sale_type: 'photocopy', price: 500 },
  { value: 'print_warna', label: 'Print Color (per sheet)', sale_type: 'photocopy', price: 1500 },
  { value: 'laminating_a4', label: 'Laminating A4 (per sheet)', sale_type: 'photocopy', price: 5000 },
  { value: 'laminating_a3', label: 'Laminating A3 (per sheet)', sale_type: 'photocopy', price: 8000 },
  { value: 'scan_a4', label: 'Scanning A4 (per sheet)', sale_type: 'photocopy', price: 2000 },

  // Custom Printing (revenue: 403)
  { value: 'banner_1x2', label: 'Banner 1×2 m (per pcs)', sale_type: 'custom_print', price: 50000 },
  { value: 'banner_2x3', label: 'Banner 2×3 m (per pcs)', sale_type: 'custom_print', price: 120000 },
  { value: 'stiker_a4', label: 'Sticker Print A4 (per sheet)', sale_type: 'custom_print', price: 15000 },
  { value: 'undangan', label: 'Invitation Card (per 100 pcs)', sale_type: 'custom_print', price: 150000 },
  { value: 'kartu_nama', label: 'Business Card (per 100 pcs)', sale_type: 'custom_print', price: 50000 },
  { value: 'brosur_a5', label: 'Brochure A5 (per 100 pcs)', sale_type: 'custom_print', price: 200000 },

  // Stationery / ATK (revenue: 401)
  { value: 'map_plastik', label: 'Plastic Folder (per pcs)', sale_type: 'atk', price: 3000 },
  { value: 'kertas_rim', label: 'A4 Paper 1 Rim (80 gsm)', sale_type: 'atk', price: 55000 },
  { value: 'bolpoin', label: 'Ballpoint Pen (per pcs)', sale_type: 'atk', price: 3500 },
  { value: 'amplop', label: 'Envelope (per pcs)', sale_type: 'atk', price: 1500 },
  { value: 'stapler', label: 'Stapler (per pcs)', sale_type: 'atk', price: 25000 },
  { value: 'isi_stapler', label: 'Stapler Refill (per box)', sale_type: 'atk', price: 5000 },
  { value: 'tinta_hitam', label: 'Black Ink Refill (per bottle)', sale_type: 'atk', price: 30000 },
  { value: 'tinta_warna', label: 'Color Ink Refill (per bottle)', sale_type: 'atk', price: 45000 },

  // Other Income (revenue: 404)
  { value: 'jilid_soft', label: 'Soft Cover Binding (per item)', sale_type: 'other', price: 10000 },
  { value: 'jilid_hard', label: 'Hard Cover Binding (per item)', sale_type: 'other', price: 20000 },
  { value: 'jasa_lain', label: 'Other Service (per item)', sale_type: 'other', price: 10000 },
];
