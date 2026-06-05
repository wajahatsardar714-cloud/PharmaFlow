const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    manufacturerOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    name: { type: String, required: true },
    description: { type: String },
    dosageForm: { type: String },
    strength: { type: String },
    activeIngredient: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
