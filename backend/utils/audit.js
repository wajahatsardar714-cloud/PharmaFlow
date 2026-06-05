const AuditLog = require('../models/AuditLog');

const logAudit = async ({ actorUserId, action, entityType, entityId, before, after, ip }) => {
    try {
        await AuditLog.create({
            actorUserId,
            action,
            entityType,
            entityId,
            before,
            after,
            ip,
        });
    } catch (error) {
        console.error('Audit log failed', error);
    }
};

module.exports = {
    logAudit,
};
