const Joi = require('joi');
const ComplianceLog = require('../models/ComplianceLog');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');

const logSchema = Joi.object({
    shipmentId: Joi.string().optional(),
    batchLotId: Joi.string().optional(),
    temperatureC: Joi.number().required(),
    humidity: Joi.number().optional(),
    recordedAt: Joi.date().optional(),
    notes: Joi.string().allow('').optional(),
});

exports.createComplianceLog = async (req, res) => {
    try {
        const { error } = logSchema.validate(req.body, { abortEarly: false });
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

        const log = await ComplianceLog.create({
            orgId: req.user.orgId,
            shipmentId: req.body.shipmentId,
            batchLotId: req.body.batchLotId,
            temperatureC: req.body.temperatureC,
            humidity: req.body.humidity,
            recordedAt: req.body.recordedAt || new Date(),
            recordedByUserId: req.user.id,
            notes: req.body.notes,
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'CREATE_COMPLIANCE_LOG',
            entityType: 'ComplianceLog',
            entityId: log._id,
            before: null,
            after: log,
            ip: req.ip,
        });

        return sendSuccess(res, 201, log);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listComplianceLogs = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        const query = {};
        if (!isAdmin) {
            query.orgId = req.user.orgId;
        }
        if (req.query.shipmentId) query.shipmentId = req.query.shipmentId;
        if (req.query.batchLotId) query.batchLotId = req.query.batchLotId;
        if (req.query.start || req.query.end) {
            query.recordedAt = {};
            if (req.query.start) query.recordedAt.$gte = new Date(req.query.start);
            if (req.query.end) query.recordedAt.$lte = new Date(req.query.end);
        }

        const logs = await ComplianceLog.find(query)
            .sort({ recordedAt: -1 })
            .limit(200)
            .populate('shipmentId batchLotId recordedByUserId');

        return sendSuccess(res, 200, logs);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.getSummary = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        const query = {};
        if (!isAdmin) {
            query.orgId = req.user.orgId;
        }
        if (req.query.start || req.query.end) {
            query.recordedAt = {};
            if (req.query.start) query.recordedAt.$gte = new Date(req.query.start);
            if (req.query.end) query.recordedAt.$lte = new Date(req.query.end);
        }

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const [totalLogs, tempAgg, humidityAgg, outOfRangeAgg, byDay] = await Promise.all([
            ComplianceLog.countDocuments(query),
            ComplianceLog.aggregate([
                { $match: query },
                { $group: { _id: null, avgTemp: { $avg: '$temperatureC' } } },
            ]),
            ComplianceLog.aggregate([
                { $match: { ...query, humidity: { $ne: null } } },
                { $group: { _id: null, avgHumidity: { $avg: '$humidity' } } },
            ]),
            ComplianceLog.countDocuments({
                ...query,
                $or: [{ temperatureC: { $lt: 15 } }, { temperatureC: { $gt: 25 } }],
            }),
            ComplianceLog.aggregate([
                { $match: { ...query, recordedAt: { $gte: sevenDaysAgo } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$recordedAt' } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
        ]);

        return sendSuccess(res, 200, {
            totalLogs,
            avgTemp: tempAgg[0]?.avgTemp ?? null,
            avgHumidity: humidityAgg[0]?.avgHumidity ?? null,
            outOfRange: outOfRangeAgg,
            byDay,
        });
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
