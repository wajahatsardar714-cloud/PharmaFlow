const mongoose = require('mongoose');

const complianceLogSchema = new mongoose.Schema({
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot' },
    temperatureC: { type: Number, required: true },
    humidity: { type: Number },
    recordedAt: { type: Date, default: Date.now },
    recordedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String }
}, { timestamps: true });

complianceLogSchema.index({ shipmentId: 1, recordedAt: -1 });
complianceLogSchema.index({ batchLotId: 1, recordedAt: -1 });
complianceLogSchema.index({ orgId: 1, recordedAt: -1 });

module.exports = mongoose.model('ComplianceLog', complianceLogSchema);
