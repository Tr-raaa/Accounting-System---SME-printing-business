import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields, requirePositiveAmount } from '../middleware/validate.js';
import * as purchasesController from '../controllers/purchases.controller.js';

const router = Router();

router.get('/', asyncHandler(purchasesController.list));

router.post(
  '/',
  requireFields(['inventory_account', 'vendor_name']),
  asyncHandler(purchasesController.create)
);

export default router;
