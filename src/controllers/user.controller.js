const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/users
 * @access  Admin
 */
const getUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        // Optional filters
        const filter = {};
        if (req.query.role) filter.role = req.query.role;
        if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

        const [users, total] = await Promise.all([
            User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            User.countDocuments(filter),
        ]);

        ApiResponse.success(res, 'Users retrieved successfully', {
            users,
            pagination: {
                current: page,
                pages: Math.ceil(total / limit),
                total,
                limit,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single user by ID
 * @route   GET /api/users/:id
 * @access  Admin
 */
const getUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            throw ApiError.notFound('User not found.');
        }

        ApiResponse.success(res, 'User retrieved successfully', { user });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create a new user (Admin can assign any role)
 * @route   POST /api/users
 * @access  Admin
 */
const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role, isActive } = req.body;

        // Check for duplicate email
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw ApiError.conflict('A user with this email already exists.');
        }

        const user = await User.create({ name, email, password, role, isActive });

        ApiResponse.created(res, 'User created successfully', { user });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update user
 * @route   PUT /api/users/:id
 * @access  Admin
 */
const updateUser = async (req, res, next) => {
    try {
        const { name, email, role, isActive, password } = req.body;

        const user = await User.findById(req.params.id);
        if (!user) {
            throw ApiError.notFound('User not found.');
        }

        // Check for email conflict if email is being changed
        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                throw ApiError.conflict('A user with this email already exists.');
            }
        }

        // Update fields
        if (name !== undefined) user.name = name;
        if (email !== undefined) user.email = email;
        if (role !== undefined) user.role = role;
        if (isActive !== undefined) user.isActive = isActive;
        if (password !== undefined) user.password = password;

        await user.save();

        ApiResponse.success(res, 'User updated successfully', { user });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Deactivate user (soft deactivation)
 * @route   DELETE /api/users/:id
 * @access  Admin
 */
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            throw ApiError.notFound('User not found.');
        }

        // Prevent admin from deactivating themselves
        if (user._id.toString() === req.user._id.toString()) {
            throw ApiError.badRequest('You cannot deactivate your own account.');
        }

        user.isActive = false;
        await user.save();

        ApiResponse.success(res, 'User deactivated successfully', { user });
    } catch (error) {
        next(error);
    }
};

module.exports = { getUsers, getUser, createUser, updateUser, deleteUser };
