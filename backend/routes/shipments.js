const express = require('express');
const router = express.Router();
const { createShipment, receiveShipment, listShipments } = require('../controllers/shipments');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.post('/', authMiddleware, roleGuard(['Manufacturer', 'Distributor']), createShipment);
router.post('/:id/receive', authMiddleware, roleGuard(['Distributor', 'Wholesaler/Pharmacy']), receiveShipment);
router.get('/', authMiddleware, listShipments);

module.exports = router;
