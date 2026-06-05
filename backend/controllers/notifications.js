const Notification = require('../models/Notification');
const { sendError, sendSuccess } = require('../utils/response');

exports.listNotifications = async (req, res) => {
    try {
        if (!req.user.orgId) {
            return sendError(res, 400, 'User organization not set.');
        }

        const notifications = await Notification.find({ orgId: req.user.orgId })
            .sort({ createdAt: -1 })
            .limit(100)
            .populate('batchLotId');

        return sendSuccess(res, 200, notifications);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
