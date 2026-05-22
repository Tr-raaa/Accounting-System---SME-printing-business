# Pratama Print — Digital Accounting System


| Layer | Technology |
|---|---|
| **Frontend** | React 18, React Router v6, Tailwind CSS v3, Axios, Chart.js |
| **Backend** | Node.js, Express.js (ESM), PostgreSQL (`pg` driver) |
| **Dev Tools** | Vite (frontend bundler), Nodemon (backend auto-reload) |
| **Database** | PostgreSQL (any version ≥ 13) |


## Project Structure

pratama_print_up/
├── frontend/
│   ├── src/
│   │   ├── pages/              # One file per page/route
│   │   ├── components/
│   │   │   ├── ui/             # Reusable UI components (Button, Card, Modal…)
│   │   │   ├── transactions/   # Transaction-specific components
│   │   │   ├── journal/        # Journal preview component
│   │   │   ├── expenses/       # Expense form
│   │   │   ├── purchases/      # Purchase form
│   │   │   └── receivables/    # Receivable payment modal
│   │   ├── layouts/            # AppLayout + Sidebar
│   │   ├── services/           # api.js — all Axios calls to the backend
│   │   ├── hooks/              # useFetch, useAccounts, usePartners
│   │   ├── data/               # constants.js — nav items, product catalog, etc.
│   │   └── utils/              # formatCurrency, formatDate, helpers
│   ├── index.html
│   ├── vite.config.js          # Dev server on :5173, proxies /api → :5000
│   └── tailwind.config.js
│
├── backend/
│   ├── server.js               # Express entry point (port 5000)
│   ├── routes/                 # One router file per domain
│   ├── controllers/            # Thin handlers — call service, send JSON
│   ├── services/               # Business logic + all SQL queries
│   ├── middleware/             # asyncHandler, errorHandler, validate
│   ├── db/pool.js              # PostgreSQL connection pool
│   └── utils/                  # accounting.js, idGenerator.js, date.js
│
└── database/
    └── schema.sql              # Full schema + chart of accounts seed data

## Database Setup

### 1. Create the database

```sql
CREATE DATABASE pratama_print;
```

### 2. Run the schema

```bash
psql -U postgres -d pratama_print -f database/schema.sql
```

This creates four tables and seeds the full chart of accounts plus sample partners:

| Table | Purpose |
|---|---|
| `accounts` | Chart of accounts (code, name, normal balance, classification) |
| `partners` | Customers and vendors |
| `transactions` | One row per transaction (header: date, memo, type, total) |
| `journal_entries` | Individual debit/credit lines linked to a transaction |

> **Note:** Never alter the table structure after seeding. The `schema.sql` uses `DROP TABLE IF EXISTS … CASCADE`, so re-running it resets all data.


## Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
# Database connection
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=pratama_print

# Server
PORT=5000

# Optional: serve the built frontend from the same Express server
SERVE_FRONTEND=false

# Optional: restrict CORS to a specific origin in production
CORS_ORIGIN=*

# Owner section password (default: owner123)
OWNER_PASSWORD=owner123
```

---

## Running the App

You need **two terminals** running simultaneously during development.

### Terminal 1 — Backend

```bash
cd backend
npm install
npm run dev        # starts with nodemon on http://localhost:5000
```

### Terminal 2 — Frontend

```bash
cd frontend
npm install
npm run dev        # starts Vite dev server on http://localhost:5173
```

Open **http://localhost:5173** in your browser. The Vite dev server automatically proxies all `/api` requests to the backend on port 5000, so no CORS issues during development.

### Check connection

GET http://localhost:5000/api/health       → { status: "ok" }
GET http://localhost:5000/api/health/db    → { status: "ok", database: "connected" }

## Features & Pages

### Dashboard (`/`)
Overview of the business at a glance: cash on hand, today's revenue, outstanding receivables, and a revenue vs. expense chart for the current period.

### Transactions (`/transactions`)
Record sales transactions — stationery, photocopy & print, custom printing, and other income. Supports four payment methods:
- **Cash** — debit Cash (101), credit Revenue
- **Bank Transfer** — debit Bank Account (102), credit Revenue
- **QRIS** — debit QRIS Balance (103), credit Revenue
- **Credit / Receivable** — debit Cash (50% DP) + Accounts Receivable (104), credit Revenue

Each sale automatically generates balanced journal entries.

### Receivables (`/receivables`)
List all outstanding credit sales. Record full or partial payments, which debit Cash/Bank and credit Accounts Receivable (104).

### Inventory & Expenses (`/inventory-expenses`)
Two sub-sections in one page:

**Inventory Purchases** — record purchases of ATK/stationery (account 105) or supplies (account 106) from vendors. Automatically credits Accounts Payable (201).

**Expenses** — record operational costs across seven categories:

| Category | Expense Account |
|---|---|
| Salaries | 503 |
| Rent | 506 |
| Electricity | 504 |
| Internet | 505 |
| Machine Service | 502 |
| Bank Fees | 508 |
| Miscellaneous | 509 |

### General Ledger (`/general-ledger`)
View the running balance history for any individual account. Filter by account code and date range. Shows every debit, credit, and running balance chronologically.

### General Journal (`/general-journal`)
Two-tab page for manual journal entries and review:

**Journal Book tab** — displays all transactions from every source (sales, purchases, expenses, AR payments, owner entries, and manual adjustments) in standard accounting general journal format. Filter by date range. Click any row to expand the full double-entry detail. Credit lines are indented in the classic accounting style.

**New Entry tab** — create manual adjusting journal entries (depreciation, accruals, corrections, etc.). Add as many debit/credit lines as needed. The form validates that debits = credits before saving. Only manual entries (prefixed `JU-`) can be deleted.

### Balance Sheet (`/balance-sheet`)
Snapshot of Assets, Liabilities, and Equity at the current date. Verifies the accounting equation: Assets = Liabilities + Equity.

### Income Statement (`/income-statement`)
Revenue vs. expenses over a selected period. Shows gross revenue by category, total expenses by category, and net profit/loss.

### Owner (`/owner`) — Password Protected
Password-protected section for owner-only entries:
- **Capital contribution** — owner invests money (debit Cash/Bank, credit Owner's Capital 301)
- **Owner drawing** — owner withdraws money (debit Owner's Drawings 302, credit Cash/Bank)

Default password: `owner123` (change via `OWNER_PASSWORD` in `.env`).

---

## Chart of Accounts

| Code | Account Name | Normal Balance | Classification |
|---|---|---|---|
| **101** | Cash | Debit | Asset |
| **102** | Bank Account | Debit | Asset |
| **103** | QRIS Balance | Debit | Asset |
| **104** | Accounts Receivable | Debit | Asset |
| **105** | ATK/Stationery Inventory | Debit | Asset |
| **106** | Supplies Inventory | Debit | Asset |
| **107** | Machine Equipment | Debit | Asset |
| **108** | Accumulated Depreciation — Machine | Credit | Asset |
| **201** | AP — Supplier/Vendor | Credit | Liability |
| **202** | AP — Machine Service | Credit | Liability |
| **203** | Salaries Payable | Credit | Liability |
| **204** | Utilities Payable | Credit | Liability |
| **301** | Owner's Capital | Credit | Equity |
| **302** | Owner's Drawings | Debit | Equity |
| **303** | Retained Earnings | Credit | Equity |
| **401** | ATK/Stationery Sales | Credit | Revenue |
| **402** | Photocopy & In-house Print | Credit | Revenue |
| **403** | Custom Printing Service | Credit | Revenue |
| **404** | Other Income | Credit | Revenue |
| **501** | Supplies & ATK Purchase | Debit | Expense |
| **502** | Machine Service & Repair | Debit | Expense |
| **503** | Salaries | Debit | Expense |
| **504** | Electricity | Debit | Expense |
| **505** | Internet | Debit | Expense |
| **506** | Rent | Debit | Expense |
| **507** | Depreciation — Machine | Debit | Expense |
| **508** | Bank & Admin Fees | Debit | Expense |
| **509** | Miscellaneous | Debit | Expense |

---

## API Reference

All endpoints are prefixed with `/api`.

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/summary` | Cash balances, today's revenue, receivables total |

### Accounts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/accounts` | List all accounts (filter by `?classification=` or `?account_group=`) |
| GET | `/accounts/:code` | Get a single account by code |

### Partners
| Method | Endpoint | Description |
|---|---|---|
| GET | `/partners` | List all partners (filter by `?type=customer|vendor`) |
| POST | `/partners` | Create a partner `{ name, type, phone?, email? }` |

### Transactions (Sales)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions` | List transactions (filter by `?type=`, `?date_from=`, `?date_to=`) |
| GET | `/transactions/:id` | Get transaction + journal entries |
| POST | `/transactions/preview` | Preview journal lines without saving |
| POST | `/transactions/sale` | Create a sale transaction |

### Receivables
| Method | Endpoint | Description |
|---|---|---|
| GET | `/receivables` | List all open receivables |
| GET | `/receivables/:id` | Get receivable detail + payment history |
| POST | `/receivables/:id/pay` | Record a payment `{ amount, payment_account, memo? }` |

### Purchases
| Method | Endpoint | Description |
|---|---|---|
| GET | `/purchases` | List purchase transactions |
| POST | `/purchases` | Create a purchase `{ memo, vendor_name, inventory_account, total_amount, date, items[] }` |

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/expenses/categories` | List valid expense categories |
| GET | `/expenses` | List expense transactions |
| POST | `/expenses/preview` | Preview journal lines |
| POST | `/expenses` | Create an expense `{ category, memo, amount, payment_account, date }` |

### General Journal
| Method | Endpoint | Description |
|---|---|---|
| GET | `/general-journal` | List all transactions as journal (filter by `?date_from=`, `?date_to=`) |
| GET | `/general-journal/:id` | Get a single journal entry |
| POST | `/general-journal` | Create a manual adjusting entry `{ date, memo, lines[] }` |
| DELETE | `/general-journal/:id` | Delete a manual entry (type `general_journal` only) |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/trial-balance` | Trial balance across all accounts |
| GET | `/reports/balance-sheet` | Assets, liabilities, equity snapshot |
| GET | `/reports/income-statement` | Revenue and expenses (filter by `?date_from=`, `?date_to=`) |
| GET | `/reports/general-ledger/:code` | Running balance for one account (filter by `?date_from=`, `?date_to=`) |

### Owner (password protected)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/owner/verify` | Verify password `{ password }` |
| POST | `/owner/capital` | Record capital contribution |
| POST | `/owner/drawing` | Record owner drawing |

#   A c c o u n t i n g - S y s t e m - - - S M E - p r i n t i n g - b u s i n e s s  
 