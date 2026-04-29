import express from 'express';
import { registerUser, authUser, getUserProfile, connectWallet } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.route('/profile').get(protect, getUserProfile);
router.route('/connect-wallet').post(protect, connectWallet);

export default router;
