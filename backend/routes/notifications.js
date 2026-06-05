const express = require('express');
const router = express.Router();
const { listNotifications } = require('../controllers/notifications');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, listNotifications);

module.exports = router;
