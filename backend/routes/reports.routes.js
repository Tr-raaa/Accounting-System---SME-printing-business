import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import * as reportsController from '../controllers/reports.controller.js';

const router = Router();

router.get('/trial-balance', asyncHandler(reportsController.trialBalance));
router.get('/balance-sheet', asyncHandler(reportsController.balanceSheet));
router.get('/income-statement', asyncHandler(reportsController.incomeStatement));
router.get(
  '/general-ledger/:code',
  asyncHandler(reportsController.generalLedger)
);

export default router;
