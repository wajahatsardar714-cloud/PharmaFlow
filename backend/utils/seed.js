require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Product = require('../models/Product');
const BatchLot = require('../models/BatchLot');
const Shipment = require('../models/Shipment');
const TransferEvent = require('../models/TransferEvent');
const Inventory = require('../models/Inventory');
const Recall = require('../models/Recall');
const AuditLog = require('../models/AuditLog');
const ComplianceLog = require('../models/ComplianceLog');
const Notification = require('../models/Notification');

const seedOrganizations = [
    {
        name: 'DawaTech Pharmaceuticals Pvt Ltd',
        type: 'Manufacturer',
        region: 'Sindh',
        address: 'Korangi Industrial Area, Karachi'
    },
    {
        name: 'Lahore Pharma Labs',
        type: 'Manufacturer',
        region: 'Punjab',
        address: 'Raiwind Road, Lahore'
    },
    {
        name: 'National Medical Distributors',
        type: 'Distributor',
        region: 'Punjab',
        address: 'Sundar Industrial Estate, Lahore'
    },
    {
        name: 'Sindh Medical Distributors',
        type: 'Distributor',
        region: 'Sindh',
        address: 'SITE Area, Karachi'
    },
    {
        name: 'SehatCare Wholesale Pharmacy',
        type: 'Wholesaler/Pharmacy',
        region: 'ICT',
        address: 'G-11 Markaz, Islamabad'
    },
    {
        name: 'MedPlus Pharmacy',
        type: 'Wholesaler/Pharmacy',
        region: 'KP',
        address: 'University Road, Peshawar'
    }
];

const seedUsers = [
    {
        name: 'Dr Ahsan Ali',
        username: 'ahsan.ali',
        email: 'wajahatsardar714@gmail.com',
        role: 'Regulator/Admin',
        orgName: null,
        region: 'Islamabad, ICT',
        address: null
    },
    {
        name: 'Abdullah',
        username: 'abdullah.714',
        email: 'abdullah714@gmail.com',
        role: 'Manufacturer',
        orgName: 'DawaTech Pharmaceuticals Pvt Ltd',
        region: 'Karachi, Sindh',
        address: 'Korangi Industrial Area, Karachi'
    },
    {
        name: 'Shah Abdullah',
        username: 'shah.abdullah',
        email: 'shahabdullah714@gmail.com',
        role: 'Distributor',
        orgName: 'National Medical Distributors',
        region: 'Lahore, Punjab',
        address: 'Sundar Industrial Estate, Lahore'
    },
    {
        name: 'Mahad',
        username: 'mahad.714',
        email: 'mahad714@gmail.com',
        role: 'Wholesaler/Pharmacy',
        orgName: 'SehatCare Wholesale Pharmacy',
        region: 'Islamabad, ICT',
        address: 'G-11 Markaz, Islamabad'
    },
    {
        name: 'Hina Qureshi',
        username: 'hina.qureshi',
        email: 'hina.qureshi@dawatech.pk',
        role: 'Manufacturer',
        orgName: 'DawaTech Pharmaceuticals Pvt Ltd',
        region: 'Karachi, Sindh',
        address: 'Korangi Industrial Area, Karachi'
    },
    {
        name: 'Bilal Khan',
        username: 'bilal.khan',
        email: 'bilal.khan@dawatech.pk',
        role: 'Manufacturer',
        orgName: 'DawaTech Pharmaceuticals Pvt Ltd',
        region: 'Karachi, Sindh',
        address: 'Korangi Industrial Area, Karachi'
    },
    {
        name: 'Sarah Malik',
        username: 'sarah.malik',
        email: 'sarah.malik@nmd.pk',
        role: 'Distributor',
        orgName: 'National Medical Distributors',
        region: 'Lahore, Punjab',
        address: 'Sundar Industrial Estate, Lahore'
    },
    {
        name: 'Usman Shah',
        username: 'usman.shah',
        email: 'usman.shah@nmd.pk',
        role: 'Distributor',
        orgName: 'National Medical Distributors',
        region: 'Lahore, Punjab',
        address: 'Sundar Industrial Estate, Lahore'
    },
    {
        name: 'Ayesha Iqbal',
        username: 'ayesha.iqbal',
        email: 'ayesha.iqbal@sehatcare.pk',
        role: 'Wholesaler/Pharmacy',
        orgName: 'SehatCare Wholesale Pharmacy',
        region: 'Islamabad, ICT',
        address: 'G-11 Markaz, Islamabad'
    },
    {
        name: 'Farhan Butt',
        username: 'farhan.butt',
        email: 'farhan.butt@sehatcare.pk',
        role: 'Wholesaler/Pharmacy',
        orgName: 'SehatCare Wholesale Pharmacy',
        region: 'Islamabad, ICT',
        address: 'G-11 Markaz, Islamabad'
    },
    {
        name: 'Nadia Safdar',
        username: 'nadia.safdar',
        email: 'nadia.safdar@lahorepharma.pk',
        role: 'Manufacturer',
        orgName: 'Lahore Pharma Labs',
        region: 'Lahore, Punjab',
        address: 'Raiwind Road, Lahore'
    },
    {
        name: 'Hamza Yousaf',
        username: 'hamza.yousaf',
        email: 'hamza.yousaf@lahorepharma.pk',
        role: 'Manufacturer',
        orgName: 'Lahore Pharma Labs',
        region: 'Lahore, Punjab',
        address: 'Raiwind Road, Lahore'
    },
    {
        name: 'Zainab Tariq',
        username: 'zainab.tariq',
        email: 'zainab.tariq@smd.pk',
        role: 'Distributor',
        orgName: 'Sindh Medical Distributors',
        region: 'Karachi, Sindh',
        address: 'SITE Area, Karachi'
    },
    {
        name: 'Hassan Raza',
        username: 'hassan.raza',
        email: 'hassan.raza@smd.pk',
        role: 'Distributor',
        orgName: 'Sindh Medical Distributors',
        region: 'Karachi, Sindh',
        address: 'SITE Area, Karachi'
    },
    {
        name: 'Sana Gul',
        username: 'sana.gul',
        email: 'sana.gul@medplus.pk',
        role: 'Wholesaler/Pharmacy',
        orgName: 'MedPlus Pharmacy',
        region: 'Peshawar, KP',
        address: 'University Road, Peshawar'
    },
    {
        name: 'Imran Akbar',
        username: 'imran.akbar',
        email: 'imran.akbar@medplus.pk',
        role: 'Wholesaler/Pharmacy',
        orgName: 'MedPlus Pharmacy',
        region: 'Peshawar, KP',
        address: 'University Road, Peshawar'
    }
];

const manufacturerNames = ['DawaTech Pharmaceuticals Pvt Ltd', 'Lahore Pharma Labs'];

const productCatalog = [
    {
        code: 'PARA',
        name: 'Paracetamol 500mg',
        description: 'Analgesic and antipyretic tablets',
        dosageForm: 'Tablet',
        strength: '500 mg',
        activeIngredient: 'Paracetamol'
    },
    {
        code: 'AMOX',
        name: 'Amoxicillin 500mg',
        description: 'Broad-spectrum antibiotic capsules',
        dosageForm: 'Capsule',
        strength: '500 mg',
        activeIngredient: 'Amoxicillin'
    },
    {
        code: 'IBU',
        name: 'Ibuprofen 400mg',
        description: 'Anti-inflammatory pain relief tablets',
        dosageForm: 'Tablet',
        strength: '400 mg',
        activeIngredient: 'Ibuprofen'
    },
    {
        code: 'CET',
        name: 'Cetirizine 10mg',
        description: 'Non-drowsy allergy relief tablets',
        dosageForm: 'Tablet',
        strength: '10 mg',
        activeIngredient: 'Cetirizine'
    },
    {
        code: 'AZI',
        name: 'Azithromycin 250mg',
        description: 'Macrolide antibiotic tablets',
        dosageForm: 'Tablet',
        strength: '250 mg',
        activeIngredient: 'Azithromycin'
    },
    {
        code: 'OME',
        name: 'Omeprazole 20mg',
        description: 'Proton pump inhibitor for acid reflux',
        dosageForm: 'Capsule',
        strength: '20 mg',
        activeIngredient: 'Omeprazole'
    },
    {
        code: 'MET',
        name: 'Metformin 500mg',
        description: 'Oral antidiabetic tablets',
        dosageForm: 'Tablet',
        strength: '500 mg',
        activeIngredient: 'Metformin HCl'
    },
    {
        code: 'LOS',
        name: 'Losartan 50mg',
        description: 'Antihypertensive ARB tablets',
        dosageForm: 'Tablet',
        strength: '50 mg',
        activeIngredient: 'Losartan Potassium'
    },
    {
        code: 'ATO',
        name: 'Atorvastatin 10mg',
        description: 'Cholesterol-lowering tablets',
        dosageForm: 'Tablet',
        strength: '10 mg',
        activeIngredient: 'Atorvastatin'
    },
    {
        code: 'PAN',
        name: 'Pantoprazole 40mg',
        description: 'Acid suppressant tablets',
        dosageForm: 'Tablet',
        strength: '40 mg',
        activeIngredient: 'Pantoprazole'
    },
    {
        code: 'CEF',
        name: 'Cefixime 200mg',
        description: 'Cephalosporin antibiotic capsules',
        dosageForm: 'Capsule',
        strength: '200 mg',
        activeIngredient: 'Cefixime'
    },
    {
        code: 'AML',
        name: 'Amlodipine 5mg',
        description: 'Calcium channel blocker tablets',
        dosageForm: 'Tablet',
        strength: '5 mg',
        activeIngredient: 'Amlodipine'
    }
];

const seedProducts = manufacturerNames.flatMap((orgName) =>
    productCatalog.map((product) => ({
        manufacturerOrgName: orgName,
        name: product.name,
        description: product.description,
        dosageForm: product.dosageForm,
        strength: product.strength,
        activeIngredient: product.activeIngredient,
        code: product.code
    }))
);

const toIsoDate = (date) => date.toISOString().slice(0, 10);

const seedBatchLots = seedProducts.flatMap((product, index) => {
    const orgCode = product.manufacturerOrgName === 'DawaTech Pharmaceuticals Pvt Ltd' ? 'DT' : 'LP';
    const monthOffset = index % 12;
    const baseDateOne = new Date(2024, monthOffset, 1);
    const baseDateTwo = new Date(2025, monthOffset, 15);
    const expOne = new Date(baseDateOne);
    expOne.setFullYear(expOne.getFullYear() + 2);
    const expTwo = new Date(baseDateTwo);
    expTwo.setFullYear(expTwo.getFullYear() + 2);
    const lotBase = `${orgCode}-${product.code}`;
    const quantityBase = 18000 + (index % 6) * 2500;

    return [
        {
            manufacturerOrgName: product.manufacturerOrgName,
            productName: product.name,
            lotNumber: `${lotBase}-24${String(monthOffset + 1).padStart(2, '0')}A`,
            serialPrefix: `PK-${product.code}`,
            serialScheme: 'PK-YYYYMM-XXXX',
            mfgDate: toIsoDate(baseDateOne),
            expDate: toIsoDate(expOne),
            quantityProduced: quantityBase,
            status: 'ACTIVE'
        },
        {
            manufacturerOrgName: product.manufacturerOrgName,
            productName: product.name,
            lotNumber: `${lotBase}-25${String(monthOffset + 1).padStart(2, '0')}B`,
            serialPrefix: `PK-${product.code}`,
            serialScheme: 'PK-YYYYMM-XXXX',
            mfgDate: toIsoDate(baseDateTwo),
            expDate: toIsoDate(expTwo),
            quantityProduced: quantityBase + 4000,
            status: 'ACTIVE'
        }
    ];
});

const ensureOrganization = async (entry) => {
    let organization = await Organization.findOne({ name: entry.name });
    if (!organization) {
        organization = await Organization.create({
            name: entry.name,
            type: entry.type,
            region: entry.region,
            address: entry.address
        });
    }
    return organization;
};

const ensureUser = async (entry, passwordHash, organization) => {
    let user = await User.findOne({ email: entry.email });
    if (!user) {
        user = await User.create({
            name: entry.name,
            username: entry.username,
            email: entry.email,
            passwordHash,
            role: entry.role,
            orgId: organization ? organization._id : null,
            orgName: organization ? organization.name : null,
            region: entry.region
        });
    }
    return user;
};

const ensureProduct = async (entry, manufacturerOrgId) => {
    let product = await Product.findOne({ name: entry.name, manufacturerOrgId });
    if (!product) {
        product = await Product.create({
            manufacturerOrgId,
            name: entry.name,
            description: entry.description,
            dosageForm: entry.dosageForm,
            strength: entry.strength,
            activeIngredient: entry.activeIngredient
        });
    }
    return product;
};

const ensureBatchLot = async (entry, manufacturerOrgId, productId) => {
    let batch = await BatchLot.findOne({ productId, lotNumber: entry.lotNumber });
    if (!batch) {
        batch = await BatchLot.create({
            productId,
            manufacturerOrgId,
            lotNumber: entry.lotNumber,
            serialPrefix: entry.serialPrefix,
            serialScheme: entry.serialScheme,
            mfgDate: new Date(entry.mfgDate),
            expDate: new Date(entry.expDate),
            quantityProduced: entry.quantityProduced,
            status: entry.status
        });
    }
    return batch;
};

const ensureInventory = async (orgId, batchLotId, quantityOnHand, reserved = 0) => {
    let inventory = await Inventory.findOne({ orgId, batchLotId });
    if (!inventory) {
        inventory = await Inventory.create({
            orgId,
            batchLotId,
            quantityOnHand,
            reserved,
            updatedAt: new Date()
        });
    }
    return inventory;
};

const run = async () => {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error('MONGO_URI is not set');
    }

    await mongoose.connect(mongoUri);

    if (process.env.SEED_RESET === 'true') {
        await Promise.all([
            Notification.deleteMany({}),
            ComplianceLog.deleteMany({}),
            AuditLog.collection.deleteMany({}),
            Recall.deleteMany({}),
            TransferEvent.deleteMany({}),
            Shipment.deleteMany({}),
            Inventory.deleteMany({}),
            BatchLot.deleteMany({}),
            Product.deleteMany({}),
            User.deleteMany({}),
            Organization.deleteMany({})
        ]);
    }

    const passwordHash = await bcrypt.hash('babban_714370?', 10);

    const organizations = {};
    for (const entry of seedOrganizations) {
        const organization = await ensureOrganization(entry);
        organizations[entry.name] = organization;
    }

    const users = {};
    for (const entry of seedUsers) {
        const organization = entry.orgName ? organizations[entry.orgName] : null;
        const user = await ensureUser(entry, passwordHash, organization);
        users[entry.email] = user;
        console.log(`Seeded user: ${user.email}`);
    }

    const seedMarker = await Product.findOne({ name: 'Paracetamol 500mg' });
    if (!seedMarker || process.env.SEED_RESET === 'true') {
        const products = {};
        for (const entry of seedProducts) {
            const manufacturerOrg = organizations[entry.manufacturerOrgName];
            const product = await ensureProduct(entry, manufacturerOrg._id);
            products[entry.name] = product;
        }

        const batches = {};
        const batchesByOrg = {};
        for (const entry of seedBatchLots) {
            const manufacturerOrg = organizations[entry.manufacturerOrgName];
            const product = products[entry.productName];
            const batch = await ensureBatchLot(entry, manufacturerOrg._id, product._id);
            batches[entry.lotNumber] = batch;
            if (!batchesByOrg[entry.manufacturerOrgName]) {
                batchesByOrg[entry.manufacturerOrgName] = [];
            }
            batchesByOrg[entry.manufacturerOrgName].push({
                lotNumber: entry.lotNumber,
                batchId: batch._id,
                productName: entry.productName,
                quantityProduced: entry.quantityProduced
            });
        }

        const orgLead = {};
        for (const entry of seedUsers) {
            if (entry.orgName && !orgLead[entry.orgName]) {
                orgLead[entry.orgName] = entry.email;
            }
        }

        const shipments = [];
        const shipmentItemCount = 2;
        const shipmentsPerLane = 10;
        let shipmentSequence = 0;

        const getBatchSlice = (list, startIndex, count) => {
            const items = [];
            for (let i = 0; i < count; i += 1) {
                items.push(list[(startIndex + i) % list.length]);
            }
            return items;
        };

        const createShipment = async ({ fromOrgName, toOrgName, createdByEmail, items, status, createdAt }) => {
            const fromOrg = organizations[fromOrgName];
            const toOrg = organizations[toOrgName];
            const createdBy = users[createdByEmail];
            const shipmentItems = items.map((item) => ({
                batchLotId: batches[item.lotNumber]._id,
                quantity: item.quantity
            }));
            const receivedAt = status === 'RECEIVED'
                ? new Date(createdAt.getTime() + 2 * 24 * 60 * 60 * 1000)
                : undefined;
            const shipment = await Shipment.create({
                fromOrgId: fromOrg._id,
                toOrgId: toOrg._id,
                createdByUserId: createdBy._id,
                items: shipmentItems,
                status,
                receivedAt,
                createdAt,
                updatedAt: receivedAt || createdAt
            });
            shipments.push(shipment);
            return shipment;
        };

        const manufacturerNamesLocal = ['DawaTech Pharmaceuticals Pvt Ltd', 'Lahore Pharma Labs'];
        const distributorNames = ['National Medical Distributors', 'Sindh Medical Distributors'];
        const pharmacyNames = ['SehatCare Wholesale Pharmacy', 'MedPlus Pharmacy'];

        for (const manufacturerName of manufacturerNamesLocal) {
            const availableBatches = batchesByOrg[manufacturerName] || [];
            for (const distributorName of distributorNames) {
                for (let i = 0; i < shipmentsPerLane; i += 1) {
                    const items = getBatchSlice(availableBatches, i * 2, shipmentItemCount).map((batch, index) => ({
                        lotNumber: batch.lotNumber,
                        quantity: 1200 + (index + i) * 75
                    }));
                    const status = i % 2 === 0 ? 'RECEIVED' : 'IN_TRANSIT';
                    const createdAt = new Date(2025, 2, 1 + shipmentSequence);
                    shipmentSequence += 1;
                    await createShipment({
                        fromOrgName: manufacturerName,
                        toOrgName: distributorName,
                        createdByEmail: orgLead[manufacturerName],
                        items,
                        status,
                        createdAt
                    });
                }
            }
        }

        for (const distributorName of distributorNames) {
            const distributorBatches = Object.values(batchesByOrg).flat().slice(0, 30);
            for (const pharmacyName of pharmacyNames) {
                for (let i = 0; i < 10; i += 1) {
                    const items = getBatchSlice(distributorBatches, i * 3, shipmentItemCount).map((batch, index) => ({
                        lotNumber: batch.lotNumber,
                        quantity: 500 + (index + i) * 40
                    }));
                    const createdAt = new Date(2025, 3, 10 + shipmentSequence);
                    shipmentSequence += 1;
                    await createShipment({
                        fromOrgName: distributorName,
                        toOrgName: pharmacyName,
                        createdByEmail: orgLead[distributorName],
                        items,
                        status: 'RECEIVED',
                        createdAt
                    });
                }
            }
        }

        for (const shipment of shipments) {
            for (const item of shipment.items) {
                await TransferEvent.create({
                    batchLotId: item.batchLotId,
                    fromOrgId: shipment.fromOrgId,
                    toOrgId: shipment.toOrgId,
                    shipmentId: shipment._id,
                    quantity: item.quantity,
                    timestamp: new Date(shipment.createdAt.getTime() + 3 * 60 * 60 * 1000),
                    actorUserId: shipment.createdByUserId
                });
            }
        }

        const inventoryMap = new Map();
        const addInventory = (orgId, batchId, quantity) => {
            const key = `${orgId}-${batchId}`;
            const existing = inventoryMap.get(key) || 0;
            inventoryMap.set(key, existing + quantity);
        };

        for (const manufacturerName of manufacturerNamesLocal) {
            const batchesForOrg = (batchesByOrg[manufacturerName] || []).slice(0, 24);
            for (const batch of batchesForOrg) {
                addInventory(organizations[manufacturerName]._id, batch.batchId, 6000);
            }
        }

        for (const shipment of shipments.filter((item) => item.status === 'RECEIVED')) {
            for (const item of shipment.items) {
                addInventory(shipment.toOrgId, item.batchLotId, item.quantity);
            }
        }

        for (const [key, quantity] of inventoryMap.entries()) {
            const [orgId, batchId] = key.split('-');
            await ensureInventory(orgId, batchId, quantity, Math.floor(quantity * 0.05));
        }

        const receivedShipments = shipments.filter((item) => item.status === 'RECEIVED');
        for (const shipment of receivedShipments.slice(0, 40)) {
            await ComplianceLog.create({
                orgId: shipment.toOrgId,
                shipmentId: shipment._id,
                batchLotId: shipment.items[0].batchLotId,
                temperatureC: 19 + (shipmentSequence % 7),
                humidity: 50 + (shipmentSequence % 10),
                recordedAt: new Date(shipment.receivedAt || shipment.createdAt),
                recordedByUserId: shipment.createdByUserId,
                notes: 'Cold-chain data verified.'
            });
        }

        const recallBatch = Object.values(batchesByOrg)[0][0];
        await Recall.create({
            batchLotId: recallBatch.batchId,
            reason: 'Packaging seal integrity concern reported during routine inspection.',
            initiatedByUserId: users['wajahatsardar714@gmail.com']._id,
            scope: 'REGION',
            scopeRegions: ['ICT', 'Punjab'],
            status: 'ACTIVE'
        });

        await AuditLog.create({
            actorUserId: users['wajahatsardar714@gmail.com']._id,
            action: 'RECALL_INITIATED',
            entityType: 'BatchLot',
            entityId: recallBatch.batchId,
            before: { status: 'ACTIVE' },
            after: { status: 'RECALLED' },
            timestamp: new Date('2025-06-15T09:00:00Z'),
            ip: '103.31.80.20'
        });

        const auditTemplates = [
            'INSPECTION_REVIEW',
            'SHIPMENT_AUDIT',
            'TEMPERATURE_ALERT',
            'INVENTORY_RECONCILE',
            'COMPLIANCE_CHECK'
        ];

        for (let i = 0; i < 20; i += 1) {
            const shipment = receivedShipments[i];
            await AuditLog.create({
                actorUserId: users['wajahatsardar714@gmail.com']._id,
                action: auditTemplates[i % auditTemplates.length],
                entityType: 'Shipment',
                entityId: shipment?._id,
                before: null,
                after: { status: shipment?.status || 'RECEIVED' },
                timestamp: new Date(2025, 5, 1 + i),
                ip: '103.31.80.20'
            });
        }

        const pharmacyBatches = Object.values(batchesByOrg).flat().slice(0, 25);
        for (const pharmacyName of pharmacyNames) {
            let offset = 0;
            for (const entry of pharmacyBatches) {
                const alertDate = new Date(2026, 7, 1 + offset);
                offset += 1;
                await Notification.create({
                    orgId: organizations[pharmacyName]._id,
                    batchLotId: entry.batchId,
                    type: 'EXPIRY',
                    message: `${entry.productName} batch ${entry.lotNumber} nearing expiry in 90 days.`,
                    severity: 'WARN',
                    alertDate: alertDate.toISOString().slice(0, 10)
                });
            }
        }
    }

    await mongoose.disconnect();
};

run()
    .then(() => {
        console.log('Seed complete');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Seed failed', error);
        process.exit(1);
    });
