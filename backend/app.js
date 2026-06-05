require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const batchRoutes = require('./routes/batches');
const shipmentRoutes = require('./routes/shipments');
const inventoryRoutes = require('./routes/inventory');
const verifyRoutes = require('./routes/verify');
const recallRoutes = require('./routes/recalls');
const auditRoutes = require('./routes/audit');
const notificationRoutes = require('./routes/notifications');
const complianceRoutes = require('./routes/compliance');
const analyticsRoutes = require('./routes/analytics');
const organizationRoutes = require('./routes/organizations');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());
app.use(xss());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/recalls', recallRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/organizations', organizationRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

module.exports = app;
