const BatchLot = require('../models/BatchLot');
const Product = require('../models/Product');
const { sendError, sendSuccess } = require('../utils/response');

exports.verifyCode = async (req, res) => {
    try {
        const code = (req.query.code || '').trim();
        if (!code) {
            return sendError(res, 400, 'Code is required.');
        }

        const batch = await BatchLot.findOne({
            $or: [{ lotNumber: code }, { serialPrefix: code }],
        });

        if (!batch) {
            return sendSuccess(res, 200, { valid: false, reason: 'Code not found.' });
        }

        const product = await Product.findById(batch.productId).select('name dosageForm strength');
        const now = new Date();
        let status = batch.status;
        if (batch.expDate < now) {
            status = 'EXPIRED';
        }

        const valid = status === 'ACTIVE';
        return sendSuccess(res, 200, {
            valid,
            status,
            batchLotId: batch._id,
            product,
            expDate: batch.expDate,
        });
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
