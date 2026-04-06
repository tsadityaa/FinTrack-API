const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const config = require('../config');

/**
 * Generate JWT token for a user.
 */
const generateToken = (userId) => {
    return jwt.sign({ id: userId }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn,
    });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw ApiError.conflict('A user with this email already exists.');
        }

        // Create user (default role: viewer)
        const user = await User.create({ name, email, password });

        const token = generateToken(user._id);

        ApiResponse.created(res, 'User registered successfully', {
            user,
            token,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Login user & return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user and include password for comparison
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            throw ApiError.unauthorized('Invalid email or password.');
        }

        if (!user.isActive) {
            throw ApiError.unauthorized('Your account has been deactivated. Contact an administrator.');
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            throw ApiError.unauthorized('Invalid email or password.');
        }

        const token = generateToken(user._id);

        // Remove password from response
        user.password = undefined;

        ApiResponse.success(res, 'Login successful', {
            user,
            token,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            throw ApiError.notFound('User not found.');
        }

        ApiResponse.success(res, 'User profile retrieved', { user });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, getMe };
