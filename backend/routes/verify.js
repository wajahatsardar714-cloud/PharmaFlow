const express = require('express');
const router = express.Router();
const { verifyCode } = require('../controllers/verify');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, verifyCode);

module.exports = router;
