import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields, requirePositiveAmount } from '../middleware/validate.js';
import * as expensesController from '../controllers/expenses.controller.js';

const router = Router();

router.get('/categories', asyncHandler(expensesController.listCategories));
router.get('/', asyncHandler(expensesController.list));
router.post(
  '/preview',
  requireFields(['category', 'amount', 'payment_account']),
  requirePositiveAmount('amount'),
  asyncHandler(expensesController.preview)
);
router.post(
  '/',
  requireFields(['category', 'memo', 'amount', 'payment_account']),
  requirePositiveAmount('amount'),
  asyncHandler(expensesController.create)
);

export default router;
