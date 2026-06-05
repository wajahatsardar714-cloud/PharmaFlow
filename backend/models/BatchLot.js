const mongoose = require('mongoose');

const batchLotSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    manufacturerOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    lotNumber: { type: String, required: true },
    serialPrefix: { type: String },
    serialScheme: { type: String },
    mfgDate: { type: Date, required: true },
    expDate: { type: Date, required: true },
    quantityProduced: { type: Number, required: true },
    status: {
        type: String,
        enum: ['ACTIVE', 'RECALLED', 'EXPIRED'],
        default: 'ACTIVE'
    },
    createdAt: { type: Date, default: Date.now }
});

batchLotSchema.index({ productId: 1, lotNumber: 1 }, { unique: true });

module.exports = mongoose.model('BatchLot', batchLotSchema);
