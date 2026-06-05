const express = require('express');
const router = express.Router();
const { listInventory, dispenseInventory } = require('../controllers/inventory');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.get('/', authMiddleware, listInventory);
router.post('/dispense', authMiddleware, roleGuard(['Wholesaler/Pharmacy']), dispenseInventory);

module.exports = router;
