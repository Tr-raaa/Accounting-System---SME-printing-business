import { Router } from 'express';
import pool from '../db/pool.js';

import dashboardRoutes from './dashboard.routes.js';
import accountsRoutes from './accounts.routes.js';
import partnersRoutes from './partners.routes.js';
import transactionsRoutes from './transactions.routes.js';
import receivableRoutes from './receivable.routes.js';
import purchasesRoutes from './purchases.routes.js';
import expensesRoutes from './expenses.routes.js';
import reportsRoutes from './reports.routes.js';
import ownerRoutes from './owner.routes.js';
import generalJournalRoutes from './generalJournal.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Printing Accounting API' });
});

router.get('/health/db', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS server_time');
    res.json({
      status: 'ok',
      database: 'connected',
      server_time: result.rows[0].server_time,
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: err.message,
    });
  }
});

router.use('/dashboard', dashboardRoutes);
router.use('/accounts', accountsRoutes);
router.use('/partners', partnersRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/receivables', receivableRoutes);
router.use('/purchases', purchasesRoutes);
router.use('/expenses', expensesRoutes);
router.use('/reports', reportsRoutes);
router.use('/owner', ownerRoutes);
router.use('/general-journal', generalJournalRoutes);

export default router;
