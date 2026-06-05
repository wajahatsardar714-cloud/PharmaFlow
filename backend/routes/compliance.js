const express = require('express');
const router = express.Router();
const { createComplianceLog, listComplianceLogs, getSummary } = require('../controllers/compliance');
const { authMiddleware } = require('../middleware/auth');

router.post('/logs', authMiddleware, createComplianceLog);
router.get('/logs', authMiddleware, listComplianceLogs);
router.get('/summary', authMiddleware, getSummary);

module.exports = router;
