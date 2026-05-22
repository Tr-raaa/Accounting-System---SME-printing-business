import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields, requirePositiveAmount } from '../middleware/validate.js';
import * as receivableController from '../controllers/receivable.controller.js';

const router = Router();

router.get('/', asyncHandler(receivableController.list));
router.get('/:id', asyncHandler(receivableController.getById));
router.post(
  '/:id/pay',
  requireFields(['amount']),
  requirePositiveAmount('amount'),
  asyncHandler(receivableController.recordPayment)
);

export default router;
