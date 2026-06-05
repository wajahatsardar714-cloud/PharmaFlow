const Organization = require('../models/Organization');
const { sendError, sendSuccess } = require('../utils/response');

exports.listOrganizations = async (req, res) => {
    try {
        const query = {};
        if (req.query.type) {
            query.type = req.query.type;
        }
        const orgs = await Organization.find(query).sort({ name: 1 });
        return sendSuccess(res, 200, orgs);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
