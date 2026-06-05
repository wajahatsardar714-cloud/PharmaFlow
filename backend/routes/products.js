const express = require('express');
const router = express.Router();
const { createProduct, listProducts } = require('../controllers/products');
const { authMiddleware, roleGuard } = require('../middleware/auth');

router.post('/', authMiddleware, roleGuard(['Manufacturer']), createProduct);
router.get('/', authMiddleware, listProducts);

module.exports = router;
