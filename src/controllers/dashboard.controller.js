const FinancialRecord = require('../models/FinancialRecord');
const ApiResponse = require('../utils/ApiResponse');

/**
 * Base filter — always exclude soft-deleted records.
 */
const baseFilter = { deletedAt: null };

/**
 * @desc    Get overall financial summary (total income, expenses, net balance)
 * @route   GET /api/dashboard/summary
 * @access  Viewer, Analyst, Admin
 */
const getSummary = async (req, res, next) => {
    try {
        const result = await FinancialRecord.aggregate([
            { $match: baseFilter },
            {
                $group: {
                    _id: null,
                    totalIncome: {
                        $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
                    },
                    totalExpenses: {
                        $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
                    },
                    totalRecords: { $sum: 1 },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalIncome: { $round: ['$totalIncome', 2] },
                    totalExpenses: { $round: ['$totalExpenses', 2] },
                    netBalance: {
                        $round: [{ $subtract: ['$totalIncome', '$totalExpenses'] }, 2],
                    },
                    totalRecords: 1,
                },
            },
        ]);

        const summary = result[0] || {
            totalIncome: 0,
            totalExpenses: 0,
            netBalance: 0,
            totalRecords: 0,
        };

        ApiResponse.success(res, 'Dashboard summary retrieved', { summary });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get income/expense breakdown by category
 * @route   GET /api/dashboard/category-summary
 * @access  Analyst, Admin
 */
const getCategorySummary = async (req, res, next) => {
    try {
        const result = await FinancialRecord.aggregate([
            { $match: baseFilter },
            {
                $group: {
                    _id: { type: '$type', category: '$category' },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { '_id.type': 1, total: -1 },
            },
            {
                $project: {
                    _id: 0,
                    type: '$_id.type',
                    category: '$_id.category',
                    total: { $round: ['$total', 2] },
                    count: 1,
                },
            },
        ]);

        ApiResponse.success(res, 'Category summary retrieved', { categories: result });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get monthly income/expense trends (last 12 months)
 * @route   GET /api/dashboard/trends
 * @access  Analyst, Admin
 */
const getTrends = async (req, res, next) => {
    try {
        // Calculate date 12 months ago
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
        twelveMonthsAgo.setDate(1);
        twelveMonthsAgo.setHours(0, 0, 0, 0);

        const result = await FinancialRecord.aggregate([
            {
                $match: {
                    ...baseFilter,
                    date: { $gte: twelveMonthsAgo },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$date' },
                        month: { $month: '$date' },
                    },
                    income: {
                        $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
                    },
                    expense: {
                        $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
                    },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 },
            },
            {
                $project: {
                    _id: 0,
                    year: '$_id.year',
                    month: '$_id.month',
                    income: { $round: ['$income', 2] },
                    expense: { $round: ['$expense', 2] },
                    net: {
                        $round: [{ $subtract: ['$income', '$expense'] }, 2],
                    },
                    count: 1,
                },
            },
        ]);

        ApiResponse.success(res, 'Monthly trends retrieved', { trends: result });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get recent transactions
 * @route   GET /api/dashboard/recent
 * @access  Viewer, Analyst, Admin
 */
const getRecentActivity = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit, 10) || 10;

        const records = await FinancialRecord.find(baseFilter)
            .populate('createdBy', 'name email')
            .sort({ date: -1, createdAt: -1 })
            .limit(limit);

        ApiResponse.success(res, 'Recent activity retrieved', { records });
    } catch (error) {
        next(error);
    }
};

module.exports = { getSummary, getCategorySummary, getTrends, getRecentActivity };
