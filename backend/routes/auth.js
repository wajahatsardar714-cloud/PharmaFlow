const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile, listUsers, updateUserStatus } = require('../controllers/auth');
const { authMiddleware, roleGuard } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 20,
	message: { error: { message: 'Too many auth attempts. Try again later.' } }
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', authMiddleware, getMe);
router.put('/profile', authMiddleware, updateProfile);
router.get('/users', authMiddleware, roleGuard(['Regulator/Admin']), listUsers);
router.patch('/users/:id/status', authMiddleware, roleGuard(['Regulator/Admin']), updateUserStatus);

module.exports = router;
