const Joi = require('joi');
const BatchLot = require('../models/BatchLot');
const Product = require('../models/Product');
const TransferEvent = require('../models/TransferEvent');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');
const { ensureInventory, adjustInventory } = require('../utils/inventory');

const batchSchema = Joi.object({
    productId: Joi.string().required(),
    lotNumber: Joi.string().required(),
    serialPrefix: Joi.string().allow('').optional(),
    serialScheme: Joi.string().allow('').optional(),
    mfgDate: Joi.date().required(),
    expDate: Joi.date().greater(Joi.ref('mfgDate')).required(),
    quantityProduced: Joi.number().integer().min(1).required(),
});

exports.createBatch = async (req, res) => {
    try {
        const { error } = batchSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        if (!req.user.orgId) {
            return sendError(res, 400, 'User organization not set.');
        }

        const product = await Product.findOne({
            _id: req.body.productId,
            manufacturerOrgId: req.user.orgId,
        });
        if (!product) {
            return sendError(res, 404, 'Product not found for this organization.');
        }

        const batch = await BatchLot.create({
            productId: req.body.productId,
            manufacturerOrgId: req.user.orgId,
            lotNumber: req.body.lotNumber,
            serialPrefix: req.body.serialPrefix,
            serialScheme: req.body.serialScheme,
            mfgDate: req.body.mfgDate,
            expDate: req.body.expDate,
            quantityProduced: req.body.quantityProduced,
            status: 'ACTIVE',
        });

        await ensureInventory(req.user.orgId, batch._id);
        const adjustment = await adjustInventory({
            orgId: req.user.orgId,
            batchLotId: batch._id,
            deltaOnHand: batch.quantityProduced,
        });
        if (!adjustment.ok) {
            return sendError(res, 400, adjustment.error);
        }

        await logAudit({
            actorUserId: req.user.id,
            action: 'INVENTORY_ADJUST',
            entityType: 'Inventory',
            entityId: adjustment.record._id,
            before: adjustment.before,
            after: adjustment.record,
            ip: req.ip,
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'CREATE_BATCH',
            entityType: 'BatchLot',
            entityId: batch._id,
            before: null,
            after: batch,
            ip: req.ip,
        });

        return sendSuccess(res, 201, batch);
    } catch (error) {
        if (error.code === 11000) {
            return sendError(res, 409, 'Lot number already exists for this product.');
        }
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.traceBatch = async (req, res) => {
    try {
        const batch = await BatchLot.findById(req.params.id).populate('productId');
        if (!batch) {
            return sendError(res, 404, 'Batch not found.');
        }

        const isAdmin = req.user.role === 'Regulator/Admin';
        const userOrgId = String(req.user.orgId || '');
        if (!isAdmin && !userOrgId) {
            return sendError(res, 400, 'User organization not set.');
        }
        let allowed = isAdmin || batch.manufacturerOrgId.toString() === userOrgId;

        if (!allowed) {
            const events = await TransferEvent.find({
                batchLotId: batch._id,
                $or: [{ fromOrgId: userOrgId }, { toOrgId: userOrgId }],
            });
            allowed = events.length > 0;
        }

        if (!allowed) {
            return sendError(res, 403, 'Forbidden');
        }

        const transfers = await TransferEvent.find({ batchLotId: batch._id })
            .sort({ timestamp: -1 })
            .populate('fromOrgId toOrgId actorUserId shipmentId');

        return sendSuccess(res, 200, {
            batch,
            transfers,
        });
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listBatches = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        if (!isAdmin && req.user.role !== 'Manufacturer') {
            return sendError(res, 403, 'Forbidden');
        }

        const query = isAdmin
            ? (req.query.orgId ? { manufacturerOrgId: req.query.orgId } : {})
            : { manufacturerOrgId: req.user.orgId };

        if (req.query.status) {
            query.status = req.query.status;
        }
        if (req.query.expiry === 'soon') {
            const limit = Number.parseInt(process.env.EXPIRY_WARNING_DAYS || '30', 10);
            const now = new Date();
            const soon = new Date();
            soon.setDate(soon.getDate() + limit);
            query.expDate = { $gte: now, $lte: soon };
        }

        const batches = await BatchLot.find(query)
            .sort({ createdAt: -1 })
            .populate('productId');

        return sendSuccess(res, 200, batches);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
