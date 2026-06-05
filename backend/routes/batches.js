const express = require('express');
const router = express.Router();
const { createBatch, traceBatch, listBatches } = require('../controllers/batches');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.post('/', authMiddleware, roleGuard(['Manufacturer']), createBatch);
router.get('/:id/trace', authMiddleware, traceBatch);
router.get('/', authMiddleware, listBatches);

module.exports = router;
