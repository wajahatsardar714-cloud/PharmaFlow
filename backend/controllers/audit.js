const AuditLog = require('../models/AuditLog');
const { sendError, sendSuccess } = require('../utils/response');

exports.listAuditLogs = async (req, res) => {
    try {
        const { actorUserId, action, entityType, start, end } = req.query;
        const query = {};
        if (actorUserId) query.actorUserId = actorUserId;
        if (action) query.action = action;
        if (entityType) query.entityType = entityType;
        if (start || end) {
            query.timestamp = {};
            if (start) query.timestamp.$gte = new Date(start);
            if (end) query.timestamp.$lte = new Date(end);
        }

        const logs = await AuditLog.find(query)
            .sort({ timestamp: -1 })
            .limit(200)
            .populate('actorUserId');

        return sendSuccess(res, 200, logs);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
