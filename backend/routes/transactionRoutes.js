import express from 'express';
import { logTransaction, getUserTransactions } from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, logTransaction).get(protect, getUserTransactions);

export default router;
