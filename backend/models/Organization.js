const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    type: {
        type: String,
        enum: ['Manufacturer', 'Distributor', 'Wholesaler/Pharmacy', 'Regulator/Admin'],
        required: true
    },
    address: { type: String },
    region: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Organization', organizationSchema);
