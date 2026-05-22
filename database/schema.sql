-- Printing Accounting System — Database Schema
-- DO NOT modify table structure. Chart of accounts seed only.

DROP TABLE IF EXISTS journal_entries CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS partners CASCADE;
DROP TABLE IF EXISTS accounts CASCADE;

CREATE TABLE accounts (
    code VARCHAR(10) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    normal_balance VARCHAR(10) NOT NULL CHECK (normal_balance IN ('debit', 'credit')),
    classification VARCHAR(50) NOT NULL,
    account_group VARCHAR(5) NOT NULL
);

CREATE TABLE partners (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('customer', 'vendor', 'both')),
    phone VARCHAR(20),
    email VARCHAR(100)
);

CREATE TABLE transactions (
    id VARCHAR(50) PRIMARY KEY,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    memo TEXT NOT NULL,
    type VARCHAR(30) NOT NULL,
    partner_id INT REFERENCES partners(id) ON DELETE SET NULL,
    total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    remaining_balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE journal_entries (
    id SERIAL PRIMARY KEY,
    transaction_id VARCHAR(50) NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    account_code VARCHAR(10) NOT NULL REFERENCES accounts(code),
    entry_type VARCHAR(10) NOT NULL CHECK (entry_type IN ('debit', 'credit')),
    amount NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_journal_entries_account ON journal_entries(account_code);
CREATE INDEX idx_journal_entries_tx ON journal_entries(transaction_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);

-- ============================================================
-- CHART OF ACCOUNTS
-- ============================================================

-- Assets
INSERT INTO accounts (code, name, normal_balance, classification, account_group) VALUES
('101', 'Cash', 'debit', 'Asset', '1'),
('102', 'Bank Account', 'debit', 'Asset', '1'),
('103', 'QRIS Balance', 'debit', 'Asset', '1'),
('104', 'Accounts Receivable', 'debit', 'Asset', '1'),
('105', 'ATK/Stationery Inventory', 'debit', 'Asset', '1'),
('106', 'Supplies Inventory', 'debit', 'Asset', '1'),
('107', 'Machine Equipment', 'debit', 'Asset', '1'),
('108', 'Accumulated Depreciation — Machine', 'credit', 'Asset', '1');

-- Liabilities
INSERT INTO accounts (code, name, normal_balance, classification, account_group) VALUES
('201', 'AP–Supplier/Vendor', 'credit', 'Liability', '2'),
('202', 'AP–Machine Service', 'credit', 'Liability', '2'),
('203', 'Salaries Payable', 'credit', 'Liability', '2'),
('204', 'Utilities Payable', 'credit', 'Liability', '2');

-- Equity
INSERT INTO accounts (code, name, normal_balance, classification, account_group) VALUES
('301', 'Owner''s Capital', 'credit', 'Equity', '3'),
('302', 'Owner''s Drawings', 'debit', 'Equity', '3'),
('303', 'Retained Earnings', 'credit', 'Equity', '3');

-- Revenue
INSERT INTO accounts (code, name, normal_balance, classification, account_group) VALUES
('401', 'ATK/Stationery Sales', 'credit', 'Revenue', '4'),
('402', 'Photocopy & In-house Print Service', 'credit', 'Revenue', '4'),
('403', 'Custom Printing Service', 'credit', 'Revenue', '4'),
('404', 'Other Income', 'credit', 'Revenue', '4');

-- Expenses
INSERT INTO accounts (code, name, normal_balance, classification, account_group) VALUES
('501', 'Supplies & ATK Purchase', 'debit', 'Expense', '5'),
('502', 'Machine Service & Repair', 'debit', 'Expense', '5'),
('503', 'Salaries', 'debit', 'Expense', '5'),
('504', 'Electricity', 'debit', 'Expense', '5'),
('505', 'Internet', 'debit', 'Expense', '5'),
('506', 'Rent', 'debit', 'Expense', '5'),
('507', 'Depreciation — Machine', 'debit', 'Expense', '5'),
('508', 'Bank & Admin Fees', 'debit', 'Expense', '5'),
('509', 'Miscellaneous', 'debit', 'Expense', '5');

-- ============================================================
-- SAMPLE PARTNERS (for development / testing)
-- ============================================================

INSERT INTO partners (name, type, phone, email) VALUES
('Walk-in Customer', 'customer', NULL, NULL),
('PT Kertas Nusantara', 'vendor', '081234567890', 'sales@kertasnusantara.co.id'),
('CV ATK Maju Jaya', 'vendor', '081298765432', 'order@atkmaju.com'),
('Bengkel Mesin Print Pro', 'vendor', '085612345678', 'service@printpro.id'),
('UD Fotocopy Pelanggan', 'customer', '081311122233', 'ud.fotocopy@email.com'),
('Kantor Desa Sejahtera', 'customer', '0274123456', 'admin@desasejahtera.go.id');

-- Opening balance: Owner's Capital (example)
-- Debit Cash 50,000,000 | Credit Owner's Capital 50,000,000
INSERT INTO transactions (id, date, memo, type, partner_id, total_amount, remaining_balance)
VALUES ('OB-20260101-001', '2026-01-01', 'Opening balance — initial capital', 'opening_balance', NULL, 50000000.00, 0.00);

INSERT INTO journal_entries (transaction_id, account_code, entry_type, amount) VALUES
('OB-20260101-001', '101', 'debit', 50000000.00),
('OB-20260101-001', '301', 'credit', 50000000.00);
