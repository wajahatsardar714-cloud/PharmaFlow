const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const Organization = require('../models/Organization');
const { sendError, sendSuccess } = require('../utils/response');

const registerSchema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('Manufacturer', 'Distributor', 'Wholesaler/Pharmacy').required(),
    orgName: Joi.string().required(),
    region: Joi.string().optional(),
    address: Joi.string().optional(),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
    name: Joi.string().trim().min(2).optional(),
    username: Joi.string().trim().min(3).max(40).allow('').optional(),
    email: Joi.string().trim().email().optional(),
    password: Joi.string().min(6).optional(),
    region: Joi.string().trim().allow('').optional(),
}).min(1).unknown(false);

const updateStatusSchema = Joi.object({
    isActive: Joi.boolean().required(),
}).required();

exports.register = async (req, res) => {
    try {
        const { error } = registerSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        const { name, email, password, role, orgName, region, address } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return sendError(res, 409, 'User already exists');
        }

        let organization;
        if (role !== 'Regulator/Admin') {
            organization = await Organization.findOne({ name: orgName });
            if (!organization) {
                organization = new Organization({
                    name: orgName,
                    type: role,
                    region,
                    address,
                });
                await organization.save();
            }
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            passwordHash,
            role,
            orgId: organization ? organization._id : null,
            orgName: organization ? organization.name : null,
            region,
        });

        await user.save();

        return sendSuccess(res, 201, { message: 'User registered successfully' });

    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.login = async (req, res) => {
    try {
        const { error } = loginSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return sendError(res, 401, 'Invalid credentials');
        }

        if (user.isActive === false) {
            return sendError(res, 403, 'Account is restricted');
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return sendError(res, 401, 'Invalid credentials');
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role,
                orgId: user.orgId,
            },
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                return sendSuccess(res, 200, {
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        username: user.username || null,
                        email: user.email,
                        role: user.role,
                        orgId: user.orgId,
                        orgName: user.orgName,
                        region: user.region || null,
                    },
                });
            }
        );
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-passwordHash');
        return sendSuccess(res, 200, user);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.listUsers = async (req, res) => {
    try {
        const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
        return sendSuccess(res, 200, users);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.updateUserStatus = async (req, res) => {
    try {
        const { error } = updateStatusSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        if (req.params.id === req.user.id && req.body.isActive === false) {
            return sendError(res, 400, 'You cannot restrict your own account.');
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        user.isActive = req.body.isActive;
        await user.save();
        const safeUser = user.toObject();
        delete safeUser.passwordHash;
        return sendSuccess(res, 200, safeUser);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { error } = updateProfileSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return sendError(
                res,
                400,
                'Validation failed',
                error.details.map((detail) => ({ message: detail.message, path: detail.path }))
            );
        }

        const { name, username, email, password, region } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        if (email && email !== user.email) {
            const existingEmail = await User.findOne({ email });
            if (existingEmail) {
                return sendError(res, 409, 'Email already in use');
            }
            user.email = email;
        }

        if (username !== undefined) {
            const normalizedUsername = username.trim();
            if (normalizedUsername) {
                const existingUsername = await User.findOne({ username: normalizedUsername });
                if (existingUsername && existingUsername.id !== user.id) {
                    return sendError(res, 409, 'Username already in use');
                }
                user.username = normalizedUsername;
            } else {
                user.username = null;
            }
        }

        if (name) {
            user.name = name;
        }

        if (region !== undefined) {
            user.region = region || null;
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.passwordHash = await bcrypt.hash(password, salt);
        }

        await user.save();

        const safeUser = user.toObject();
        delete safeUser.passwordHash;
        return sendSuccess(res, 200, safeUser);
    } catch (error) {
        console.error(error);
        return sendError(res, 500, 'Server error');
    }
};
