const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Product = require('../models/Product');
const BatchLot = require('../models/BatchLot');
const Inventory = require('../models/Inventory');

let mongoServer;

const signToken = (user) => {
    return jwt.sign({ user }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

describe('shipment rules', () => {
    beforeAll(async () => {
        process.env.JWT_SECRET = 'test_secret';
        mongoServer = await MongoMemoryServer.create();
        await mongoose.connect(mongoServer.getUri());
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    afterEach(async () => {
        await Promise.all([
            Organization.deleteMany({}),
            User.deleteMany({}),
            Product.deleteMany({}),
            BatchLot.deleteMany({}),
            Inventory.deleteMany({}),
        ]);
    });

    it('prevents shipping more than available inventory', async () => {
        const fromOrg = await Organization.create({
            name: 'Maker One',
            type: 'Manufacturer',
            region: 'North',
        });
        const toOrg = await Organization.create({
            name: 'Dist One',
            type: 'Distributor',
            region: 'North',
        });
        const user = await User.create({
            name: 'Test Maker',
            email: 'maker@example.com',
            passwordHash: 'hashed',
            role: 'Manufacturer',
            orgId: fromOrg._id,
            orgName: fromOrg.name,
            region: 'North',
        });
        const product = await Product.create({
            manufacturerOrgId: fromOrg._id,
            name: 'Test Product',
        });
        const batch = await BatchLot.create({
            productId: product._id,
            manufacturerOrgId: fromOrg._id,
            lotNumber: 'LOT-001',
            mfgDate: new Date('2025-01-01'),
            expDate: new Date('2027-01-01'),
            quantityProduced: 10,
            status: 'ACTIVE',
        });

        await Inventory.create({
            orgId: fromOrg._id,
            batchLotId: batch._id,
            quantityOnHand: 5,
            reserved: 0,
        });

        const token = signToken({ id: user._id, role: user.role, orgId: user.orgId });

        const response = await request(app)
            .post('/api/shipments')
            .set('Authorization', `Bearer ${token}`)
            .send({
                toOrgId: toOrg._id,
                items: [{ batchLotId: batch._id, quantity: 6 }],
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.error.message).toBe('Insufficient inventory for shipment.');
    });
});
