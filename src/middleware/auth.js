const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const config = require('../config');

/**
 * Authenticate middleware — verifies JWT from Authorization header.
 * Attaches the full user document to req.user.
 */
const authenticate = async (req, res, next) => {
    try {
        let token;

        // Extract token from "Bearer <token>" header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            throw ApiError.unauthorized('Access denied. No token provided.');
        }

        // Verify token
        const decoded = jwt.verify(token, config.jwtSecret);

        // Fetch user from DB — check they still exist and are active
        const user = await User.findById(decoded.id);

        if (!user) {
            throw ApiError.unauthorized('User associated with this token no longer exists.');
        }

        if (!user.isActive) {
            throw ApiError.unauthorized('User account has been deactivated.');
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return next(ApiError.unauthorized('Invalid token.'));
        }
        if (error.name === 'TokenExpiredError') {
            return next(ApiError.unauthorized('Token has expired.'));
        }
        next(error);
    }
};

/**
 * Authorize middleware — checks if user's role is in the allowed list.
 * Must be used AFTER authenticate middleware.
 *
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'analyst')
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(ApiError.unauthorized('Authentication required.'));
        }

        if (!roles.includes(req.user.role)) {
            return next(
                ApiError.forbidden(
                    `Role '${req.user.role}' is not authorized to access this resource.`
                )
            );
        }

        next();
    };
};

module.exports = { authenticate, authorize };
