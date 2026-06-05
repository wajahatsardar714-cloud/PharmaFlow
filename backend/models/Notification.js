const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot', required: true },
    type: { type: String, enum: ['EXPIRY'], default: 'EXPIRY' },
    message: { type: String, required: true },
    severity: { type: String, enum: ['INFO', 'WARN'], default: 'WARN' },
    alertDate: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

notificationSchema.index({ orgId: 1, batchLotId: 1, type: 1, alertDate: 1 }, { unique: true });

module.exports = mongoose.model('Notification', notificationSchema);
