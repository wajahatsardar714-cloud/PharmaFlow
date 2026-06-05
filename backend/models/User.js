const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    username: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
        type: String,
        enum: ['Manufacturer', 'Distributor', 'Wholesaler/Pharmacy', 'Regulator/Admin'],
        required: true
    },
    isActive: { type: Boolean, default: true },
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
    orgName: { type: String },
    region: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
