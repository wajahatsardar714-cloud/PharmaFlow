const mongoose = require('mongoose');

const transferEventSchema = new mongoose.Schema({
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot', required: true },
    fromOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
    toOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
    shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
    quantity: { type: Number, required: true, min: 1 },
    timestamp: { type: Date, default: Date.now },
    actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

transferEventSchema.index({ batchLotId: 1, timestamp: -1 });
transferEventSchema.index({ fromOrgId: 1, timestamp: -1 });
transferEventSchema.index({ toOrgId: 1, timestamp: -1 });

module.exports = mongoose.model('TransferEvent', transferEventSchema);
