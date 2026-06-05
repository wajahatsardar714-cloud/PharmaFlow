const cron = require('node-cron');
const BatchLot = require('../models/BatchLot');
const Inventory = require('../models/Inventory');
const Notification = require('../models/Notification');

const buildAlertDate = (date) => date.toISOString().slice(0, 10);

const runExpiryCheck = async () => {
    const warningDays = Number.parseInt(process.env.EXPIRY_WARNING_DAYS || '30', 10);
    const now = new Date();
    const warningDate = new Date(now.getTime());
    warningDate.setDate(warningDate.getDate() + warningDays);

    await BatchLot.updateMany(
        { expDate: { $lte: now }, status: { $ne: 'EXPIRED' } },
        { $set: { status: 'EXPIRED' } }
    );

    const expiringLots = await BatchLot.find({
        expDate: { $gte: now, $lte: warningDate },
        status: 'ACTIVE'
    }).select('_id lotNumber expDate');

    if (expiringLots.length === 0) {
        return;
    }

    const expiringIds = expiringLots.map((lot) => lot._id);
    const inventories = await Inventory.find({ batchLotId: { $in: expiringIds }, quantityOnHand: { $gt: 0 } });

    const alertDate = buildAlertDate(now);

    for (const inventory of inventories) {
        const lot = expiringLots.find((entry) => entry._id.toString() === inventory.batchLotId.toString());
        if (!lot) {
            continue;
        }
        const message = `Batch ${lot.lotNumber} expires on ${lot.expDate.toISOString().slice(0, 10)}.`;
        await Notification.updateOne(
            {
                orgId: inventory.orgId,
                batchLotId: inventory.batchLotId,
                type: 'EXPIRY',
                alertDate,
            },
            {
                $setOnInsert: {
                    message,
                    severity: 'WARN',
                    createdAt: now,
                    alertDate,
                },
            },
            { upsert: true }
        );
    }
};

const startExpiryJob = () => {
    cron.schedule('0 3 * * *', async () => {
        try {
            await runExpiryCheck();
        } catch (error) {
            console.error('Expiry job failed', error);
        }
    });
};

module.exports = {
    startExpiryJob,
    runExpiryCheck,
};
