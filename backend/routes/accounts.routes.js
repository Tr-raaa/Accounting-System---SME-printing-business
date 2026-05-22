import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import * as accountsController from '../controllers/accounts.controller.js';

const router = Router();

router.get('/', asyncHandler(accountsController.list));
router.get('/:code', asyncHandler(accountsController.getByCode));

export default router;
