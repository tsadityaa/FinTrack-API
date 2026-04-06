const FinancialRecord = require('../models/FinancialRecord');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

/**
 * Create a new financial record
 * POST /api/records
 * Admin
 */
const createRecord = async (req, res, next) => {
    try {
        const { type, amount, category, date, description } = req.body;

        const record = await FinancialRecord.create({
            type,
            amount,
            category,
            date,
            description,
            createdBy: req.user._id,
        });

        ApiResponse.created(res, 'Financial record created successfully', { record });
    } catch (error) {
        next(error);
    }
};

/**
 * Get all financial records (with filters & pagination)
 *  GET /api/records
 * Analyst, Admin
 */
const getRecords = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        // Build filter — exclude soft-deleted records
        const filter = { deletedAt: null };

        // Type filter
        if (req.query.type) {
            if (!['income', 'expense'].includes(req.query.type)) {
                throw ApiError.badRequest('Type must be either income or expense');
            }
            filter.type = req.query.type;
        }

        // Category filter (case-insensitive partial match)
        if (req.query.category) {
            filter.category = { $regex: req.query.category, $options: 'i' };
        }

        // Date range filters
        if (req.query.startDate || req.query.endDate) {
            filter.date = {};
            if (req.query.startDate) {
                filter.date.$gte = new Date(req.query.startDate);
            }
            if (req.query.endDate) {
                filter.date.$lte = new Date(req.query.endDate);
            }
        }

        // Sort (default: newest first)
        const sortField = req.query.sort || '-date';

        const [records, total] = await Promise.all([
            FinancialRecord.find(filter)
                .populate('createdBy', 'name email')
                .sort(sortField)
                .skip(skip)
                .limit(limit),
            FinancialRecord.countDocuments(filter),
        ]);

        ApiResponse.success(res, 'Financial records retrieved successfully', {
            records,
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
 * Get a single financial record
 * GET /api/records/:id
 * Analyst, Admin
 */
const getRecord = async (req, res, next) => {
    try {
        const record = await FinancialRecord.findOne({
            _id: req.params.id,
            deletedAt: null,
        }).populate('createdBy', 'name email');

        if (!record) {
            throw ApiError.notFound('Financial record not found.');
        }

        ApiResponse.success(res, 'Financial record retrieved successfully', { record });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a financial record
 * PUT /api/records/:id
 * Admin
 */
const updateRecord = async (req, res, next) => {
    try {
        const { type, amount, category, date, description } = req.body;

        const record = await FinancialRecord.findOne({
            _id: req.params.id,
            deletedAt: null,
        });

        if (!record) {
            throw ApiError.notFound('Financial record not found.');
        }

        // Update only provided fields
        if (type !== undefined) record.type = type;
        if (amount !== undefined) record.amount = amount;
        if (category !== undefined) record.category = category;
        if (date !== undefined) record.date = date;
        if (description !== undefined) record.description = description;

        await record.save();

        ApiResponse.success(res, 'Financial record updated successfully', { record });
    } catch (error) {
        next(error);
    }
};

/**
 * Soft delete a financial record
 * DELETE /api/records/:id
 * Admin
 */
const deleteRecord = async (req, res, next) => {
    try {
        const record = await FinancialRecord.findOne({
            _id: req.params.id,
            deletedAt: null,
        });

        if (!record) {
            throw ApiError.notFound('Financial record not found.');
        }

        record.deletedAt = new Date();
        await record.save();

        ApiResponse.success(res, 'Financial record deleted successfully', { record });
    } catch (error) {
        next(error);
    }
};

module.exports = { createRecord, getRecords, getRecord, updateRecord, deleteRecord };
