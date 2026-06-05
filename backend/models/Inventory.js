const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    batchLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BatchLot', required: true },
    quantityOnHand: { type: Number, required: true, min: 0 },
    reserved: { type: Number, required: true, min: 0, default: 0 },
    updatedAt: { type: Date, default: Date.now }
});

inventorySchema.index({ orgId: 1, batchLotId: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);
