const Joi = require('joi');
const Recall = require('../models/Recall');
const BatchLot = require('../models/BatchLot');
const Inventory = require('../models/Inventory');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');

const recallSchema = Joi.object({
    batchLotId: Joi.string().required(),
    reason: Joi.string().required(),
    scope: Joi.string().valid('ALL', 'REGION', 'ORGS').default('ALL'),
    scopeRegions: Joi.array().items(Joi.string()).optional(),
    scopeOrgIds: Joi.array().items(Joi.string()).optional(),
});

exports.createRecall = async (req, res) => {
    try {
        const { error } = recallSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        if (req.body.scope === 'REGION' && (!req.body.scopeRegions || req.body.scopeRegions.length === 0)) {
            return sendError(res, 400, 'Scope regions are required for REGION recall.');
        }
        if (req.body.scope === 'ORGS' && (!req.body.scopeOrgIds || req.body.scopeOrgIds.length === 0)) {
            return sendError(res, 400, 'Scope orgs are required for ORGS recall.');
        }

        const batch = await BatchLot.findById(req.body.batchLotId);
        if (!batch) {
            return sendError(res, 404, 'Batch not found.');
        }

        const previousStatus = batch.status;
        batch.status = 'RECALLED';
        await batch.save();

        await logAudit({
            actorUserId: req.user.id,
            action: 'RECALL_BATCH',
            entityType: 'BatchLot',
            entityId: batch._id,
            before: { status: previousStatus },
            after: batch,
            ip: req.ip,
        });

        const recall = await Recall.create({
            batchLotId: batch._id,
            reason: req.body.reason,
            initiatedByUserId: req.user.id,
            scope: req.body.scope,
            scopeRegions: req.body.scopeRegions || [],
            scopeOrgIds: req.body.scopeOrgIds || [],
            status: 'ACTIVE',
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'INITIATE_RECALL',
            entityType: 'Recall',
            entityId: recall._id,
            before: null,
            after: recall,
            ip: req.ip,
        });

        return sendSuccess(res, 201, recall);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listRecalls = async (req, res) => {
    try {
        const recalls = await Recall.find().sort({ createdAt: -1 }).populate('batchLotId initiatedByUserId');
        return sendSuccess(res, 200, recalls);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.getRecallImpact = async (req, res) => {
    try {
        const recall = await Recall.findById(req.params.id);
        if (!recall) {
            return sendError(res, 404, 'Recall not found.');
        }

        const inventory = await Inventory.find({
            batchLotId: recall.batchLotId,
            quantityOnHand: { $gt: 0 },
        }).populate('orgId');

        const impacted = inventory.map((entry) => ({
            orgId: entry.orgId?._id,
            orgName: entry.orgId?.name,
            region: entry.orgId?.region,
            quantityOnHand: entry.quantityOnHand,
        }));

        return sendSuccess(res, 200, {
            recallId: recall._id,
            batchLotId: recall.batchLotId,
            impacted,
        });
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
