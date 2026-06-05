const Joi = require('joi');
const Inventory = require('../models/Inventory');
const TransferEvent = require('../models/TransferEvent');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');
const { adjustInventory } = require('../utils/inventory');

const dispenseSchema = Joi.object({
    batchLotId: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required(),
});

exports.listInventory = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        if (!isAdmin && !req.user.orgId) {
            return sendError(res, 400, 'User organization not set.');
        }
        const query = isAdmin && req.query.orgId ? { orgId: req.query.orgId } : isAdmin ? {} : { orgId: req.user.orgId };
        const inventory = await Inventory.find(query).populate('batchLotId');
        return sendSuccess(res, 200, inventory);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.dispenseInventory = async (req, res) => {
    try {
        const { error } = dispenseSchema.validate(req.body, { abortEarly: false });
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

        const adjustment = await adjustInventory({
            orgId: req.user.orgId,
            batchLotId: req.body.batchLotId,
            deltaOnHand: -req.body.quantity,
        });
        if (!adjustment.ok) {
            return sendError(res, 400, adjustment.error);
        }

        await TransferEvent.create({
            batchLotId: req.body.batchLotId,
            fromOrgId: req.user.orgId,
            toOrgId: null,
            shipmentId: null,
            quantity: req.body.quantity,
            actorUserId: req.user.id,
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'DISPENSE_INVENTORY',
            entityType: 'Inventory',
            entityId: adjustment.record._id,
            before: adjustment.before,
            after: adjustment.record,
            ip: req.ip,
        });

        return sendSuccess(res, 200, adjustment.record);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
