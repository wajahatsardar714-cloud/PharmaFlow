const mongoose = require('mongoose');

const shipmentItemSchema = new mongoose.Schema({
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot', required: true },
    quantity: { type: Number, required: true, min: 1 },
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
    fromOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    toOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    createdByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [shipmentItemSchema], required: true },
    status: {
        type: String,
        enum: ['CREATED', 'IN_TRANSIT', 'RECEIVED', 'CANCELLED'],
        default: 'CREATED'
    },
    receivedAt: { type: Date },
    cancelledAt: { type: Date }
}, { timestamps: true });

shipmentSchema.index({ fromOrgId: 1, status: 1, createdAt: -1 });
shipmentSchema.index({ toOrgId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Shipment', shipmentSchema);
