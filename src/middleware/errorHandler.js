const ApiError = require('../utils/ApiError');
const config = require('../config');

/**
 * Global error handler middleware.
 * Catches all errors and returns a consistent JSON response.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    let error = { ...err, message: err.message };

    // Log error in development
    if (config.nodeEnv === 'development') {
        console.error('Error:', err);
    }

    // Mongoose bad ObjectId (CastError)
    if (err.name === 'CastError') {
        error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        error = ApiError.conflict(`Duplicate value for field '${field}'. This value already exists.`);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        error = ApiError.badRequest('Validation failed', errors);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error = ApiError.unauthorized('Invalid token.');
    }

    if (err.name === 'TokenExpiredError') {
        error = ApiError.unauthorized('Token has expired.');
    }

    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
        ...(error.errors && error.errors.length > 0 && { errors: error.errors }),
        ...(config.nodeEnv === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
