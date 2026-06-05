const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/response');

const getTokenFromRequest = (req) => {
    const authHeader = req.header('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    return req.header('x-auth-token');
};

exports.authMiddleware = async (req, res, next) => {
    const token = getTokenFromRequest(req);

    if (!token) {
        return sendError(res, 401, 'No token, authorization denied');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.user.id).select('isActive');
        if (!user || user.isActive === false) {
            return sendError(res, 403, 'Account is restricted');
        }
        req.user = decoded.user;
        return next();
    } catch (error) {
        return sendError(res, 401, 'Token is not valid');
    }
};

exports.roleGuard = (roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return sendError(res, 403, 'Forbidden');
    }
    return next();
};
