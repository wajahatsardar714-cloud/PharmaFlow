const Joi = require('joi');
const Product = require('../models/Product');
const { sendError, sendSuccess } = require('../utils/response');
const { logAudit } = require('../utils/audit');

const productSchema = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow('').optional(),
    dosageForm: Joi.string().allow('').optional(),
    strength: Joi.string().allow('').optional(),
    activeIngredient: Joi.string().allow('').optional(),
});

exports.createProduct = async (req, res) => {
    try {
        const { error } = productSchema.validate(req.body, { abortEarly: false });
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

        const product = await Product.create({
            manufacturerOrgId: req.user.orgId,
            name: req.body.name,
            description: req.body.description,
            dosageForm: req.body.dosageForm,
            strength: req.body.strength,
            activeIngredient: req.body.activeIngredient,
        });

        await logAudit({
            actorUserId: req.user.id,
            action: 'CREATE_PRODUCT',
            entityType: 'Product',
            entityId: product._id,
            before: null,
            after: product,
            ip: req.ip,
        });

        return sendSuccess(res, 201, product);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listProducts = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'Regulator/Admin';
        if (!isAdmin && req.user.role !== 'Manufacturer') {
            return sendError(res, 403, 'Forbidden');
        }

        const query = isAdmin
            ? (req.query.orgId ? { manufacturerOrgId: req.query.orgId } : {})
            : { manufacturerOrgId: req.user.orgId };

        const products = await Product.find(query).sort({ createdAt: -1 });
        return sendSuccess(res, 200, products);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
