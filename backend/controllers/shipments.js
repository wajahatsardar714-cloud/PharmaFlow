const Joi = require('joi');
const Shipment = require('../models/Shipment');
const BatchLot = require('../models/BatchLot');
const Organization = require('../models/Organization');
const Inventory = require('../models/Inventory');
const TransferEvent = require('../models/TransferEvent');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');
const { adjustInventory, ensureInventory } = require('../utils/inventory');

const shipmentSchema = Joi.object({
    toOrgId: Joi.string().required(),
    items: Joi.array().items(
        Joi.object({
            batchLotId: Joi.string().required(),
            quantity: Joi.number().integer().min(1).required(),
        })
    ).min(1).required(),
});

const canShipTo = (fromRole, toRole) => {
    if (fromRole === 'Manufacturer') {
        return toRole === 'Distributor';
    }
    if (fromRole === 'Distributor') {
        return toRole === 'Wholesaler/Pharmacy';
    }
    return false;
};

exports.createShipment = async (req, res) => {
    try {
        const { error } = shipmentSchema.validate(req.body, { abortEarly: false });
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

        const toOrg = await Organization.findById(req.body.toOrgId);
        if (!toOrg) {
            return sendError(res, 404, 'Destination organization not found.');
        }

        if (toOrg._id.toString() === String(req.user.orgId)) {
            return sendError(res, 400, 'Destination organization must be different.');
        }

        if (!canShipTo(req.user.role, toOrg.type)) {
            return sendError(res, 403, 'Destination organization type is not permitted.');
        }

        const items = [];
        for (const item of req.body.items) {
            const batch = await BatchLot.findById(item.batchLotId);
            if (!batch) {
                return sendError(res, 404, 'Batch lot not found.');
            }
            if (batch.status !== 'ACTIVE' || new Date(batch.expDate) < new Date()) {
                return sendError(res, 400, 'Batch lot is expired or recalled.');
            }
            if (req.user.role === 'Manufacturer' && batch.manufacturerOrgId.toString() !== String(req.user.orgId)) {
                return sendError(res, 403, 'Batch lot does not belong to your organization.');
            }

            const inventory = await Inventory.findOne({
                orgId: req.user.orgId,
                batchLotId: batch._id,
            });
            const available = inventory ? inventory.quantityOnHand : 0;
            if (available < item.quantity) {
                return sendError(res, 400, 'Insufficient inventory for shipment.');
            }
            items.push({ batchLotId: batch._id, quantity: item.quantity });
        }

        for (const item of items) {
            const adjustment = await adjustInventory({
                orgId: req.user.orgId,
                batchLotId: item.batchLotId,
                deltaOnHand: -item.quantity,
                deltaReserved: item.quantity,
            });
            if (!adjustment.ok) {
                return sendError(res, 400, adjustment.error);
            }

            await logAudit({
                actorUserId: req.user.id,
                action: 'RESERVE_INVENTORY',
                entityType: 'Inventory',
                entityId: adjustment.record._id,
                before: adjustment.before,
                after: adjustment.record,
                ip: req.ip,
            });
        }

        const shipment = await Shipment.create({
            fromOrgId: req.user.orgId,
            toOrgId: toOrg._id,
            createdByUserId: req.user.id,
            items,
            status: 'CREATED',
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'CREATE_SHIPMENT',
            entityType: 'Shipment',
            entityId: shipment._id,
            before: null,
            after: shipment,
            ip: req.ip,
        });

        return sendSuccess(res, 201, shipment);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.receiveShipment = async (req, res) => {
    try {
        const shipment = await Shipment.findById(req.params.id);
        if (!shipment) {
            return sendError(res, 404, 'Shipment not found.');
        }

        if (shipment.toOrgId.toString() !== String(req.user.orgId)) {
            return sendError(res, 403, 'Forbidden');
        }

        if (shipment.status === 'RECEIVED' || shipment.status === 'CANCELLED') {
            return sendError(res, 400, 'Shipment cannot be received.');
        }

        for (const item of shipment.items) {
            const release = await adjustInventory({
                orgId: shipment.fromOrgId,
                batchLotId: item.batchLotId,
                deltaReserved: -item.quantity,
            });
            if (!release.ok) {
                return sendError(res, 400, release.error);
            }

            await logAudit({
                actorUserId: req.user.id,
                action: 'RELEASE_RESERVED',
                entityType: 'Inventory',
                entityId: release.record._id,
                before: release.before,
                after: release.record,
                ip: req.ip,
            });

            await ensureInventory(shipment.toOrgId, item.batchLotId);
            const intake = await adjustInventory({
                orgId: shipment.toOrgId,
                batchLotId: item.batchLotId,
                deltaOnHand: item.quantity,
            });
            if (!intake.ok) {
                return sendError(res, 400, intake.error);
            }

            await logAudit({
                actorUserId: req.user.id,
                action: 'RECEIVE_INVENTORY',
                entityType: 'Inventory',
                entityId: intake.record._id,
                before: intake.before,
                after: intake.record,
                ip: req.ip,
            });

            await TransferEvent.create({
                batchLotId: item.batchLotId,
                fromOrgId: shipment.fromOrgId,
                toOrgId: shipment.toOrgId,
                shipmentId: shipment._id,
                quantity: item.quantity,
                actorUserId: req.user.id,
            });
        }

        shipment.status = 'RECEIVED';
        shipment.receivedAt = new Date();
        await shipment.save();

        await logAudit({
            actorUserId: req.user.id,
            action: 'RECEIVE_SHIPMENT',
            entityType: 'Shipment',
            entityId: shipment._id,
            before: null,
            after: shipment,
            ip: req.ip,
        });

        return sendSuccess(res, 200, shipment);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listShipments = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        const query = isAdmin ? {} : { $or: [{ fromOrgId: req.user.orgId }, { toOrgId: req.user.orgId }] };
        const shipments = await Shipment.find(query)
            .sort({ createdAt: -1 })
            .populate('fromOrgId toOrgId createdByUserId items.batchLotId');
        return sendSuccess(res, 200, shipments);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
