const mongoose = require('mongoose');

const recallSchema = new mongoose.Schema({
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot', required: true },
    reason: { type: String, required: true },
    initiatedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scope: { type: String, enum: ['ALL', 'REGION', 'ORGS'], default: 'ALL' },
    scopeRegions: { type: [String], default: [] },
    scopeOrgIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    status: { type: String, enum: ['INITIATED', 'ACTIVE', 'CLOSED'], default: 'ACTIVE' }
}, { timestamps: true });

recallSchema.index({ batchLotId: 1, status: 1 });

module.exports = mongoose.model('Recall', recallSchema);
