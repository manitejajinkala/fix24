import express from 'express';
import { registerUser, loginUser, getMe, getDemoUsers, demoLogin } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/demo-users', getDemoUsers);
router.post('/demo-login', demoLogin);

export default router;
