import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields, requirePositiveAmount } from '../middleware/validate.js';
import * as transactionsController from '../controllers/transactions.controller.js';

const router = Router();

router.get('/', asyncHandler(transactionsController.list));

router.post(
  '/preview',
  requireFields(['sale_type', 'payment_method', 'total_amount']),
  asyncHandler(transactionsController.previewSale)
);

router.post(
  '/sale',
  requireFields(['sale_type', 'payment_method', 'total_amount', 'memo']),
  requirePositiveAmount('total_amount'),
  asyncHandler(transactionsController.createSale)
);

router.get('/:id', asyncHandler(transactionsController.getById));

export default router;
