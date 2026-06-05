const express = require('express');
const router = express.Router();
const { listOrganizations } = require('../controllers/organizations');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, listOrganizations);

module.exports = router;
