const express = require('express');
const router = express.Router();
const { listAuditLogs } = require('../controllers/audit');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.get('/', authMiddleware, roleGuard(['Regulator/Admin']), listAuditLogs);

module.exports = router;
