const Inventory = require('../models/Inventory');

const ensureInventory = async (orgId, batchLotId) => {
    let record = await Inventory.findOne({ orgId, batchLotId });
    if (!record) {
        record = await Inventory.create({ orgId, batchLotId, quantityOnHand: 0, reserved: 0 });
    }
    return record;
};

const adjustInventory = async ({ orgId, batchLotId, deltaOnHand = 0, deltaReserved = 0 }) => {
    const record = await ensureInventory(orgId, batchLotId);
    const before = {
        quantityOnHand: record.quantityOnHand,
        reserved: record.reserved,
        updatedAt: record.updatedAt,
    };
    const nextOnHand = record.quantityOnHand + deltaOnHand;
    const nextReserved = record.reserved + deltaReserved;

    if (nextOnHand < 0 || nextReserved < 0) {
        return { ok: false, error: 'Insufficient inventory for adjustment.' };
    }

    record.quantityOnHand = nextOnHand;
    record.reserved = nextReserved;
    record.updatedAt = new Date();
    await record.save();

    return { ok: true, record, before };
};

module.exports = {
    ensureInventory,
    adjustInventory,
};
