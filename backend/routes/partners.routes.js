import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireFields } from '../middleware/validate.js';
import * as partnersController from '../controllers/partners.controller.js';

const router = Router();

router.get('/', asyncHandler(partnersController.list));
router.get('/:id', asyncHandler(partnersController.getById));
router.post(
  '/',
  requireFields(['name', 'type']),
  asyncHandler(partnersController.create)
);

export default router;
