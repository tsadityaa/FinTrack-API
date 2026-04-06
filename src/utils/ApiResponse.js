/**
 * Standardized API response wrapper.
 * Ensures all responses follow the same { success, message, data } structure.
 */
class ApiResponse {
    constructor(statusCode, message, data = null) {
        this.statusCode = statusCode;
        this.body = {
            success: statusCode >= 200 && statusCode < 300,
            message,
            data,
        };
    }

    send(res) {
        return res.status(this.statusCode).json(this.body);
    }

    static success(res, message = 'Success', data = null, statusCode = 200) {
        return new ApiResponse(statusCode, message, data).send(res);
    }

    static created(res, message = 'Created successfully', data = null) {
        return new ApiResponse(201, message, data).send(res);
    }
}

module.exports = ApiResponse;
