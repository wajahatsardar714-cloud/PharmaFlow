const express = require('express');
const router = express.Router();
const { createRecall, listRecalls, getRecallImpact } = require('../controllers/recalls');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.post('/', authMiddleware, roleGuard(['Regulator/Admin']), createRecall);
router.get('/', authMiddleware, roleGuard(['Regulator/Admin']), listRecalls);
router.get('/:id/impact', authMiddleware, roleGuard(['Regulator/Admin']), getRecallImpact);

module.exports = router;
