import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields, requirePositiveAmount } from '../middleware/validate.js';
import * as ownerController from '../controllers/owner.controller.js';

const router = Router();

router.post(
  '/verify',
  requireFields(['password']),
  asyncHandler(ownerController.verify)
);

router.post(
  '/capital',
  requireFields(['password', 'amount']),
  requirePositiveAmount('amount'),
  asyncHandler(ownerController.addCapital)
);

router.post(
  '/drawing',
  requireFields(['password', 'amount']),
  requirePositiveAmount('amount'),
  asyncHandler(ownerController.addDrawing)
);

export default router;
