const express = require('express');
const router = express.Router();
const {
    getSummary,
    getCategorySummary,
    getTrends,
    getRecentActivity,
} = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All dashboard routes require authentication
router.use(authenticate);

// GET /api/dashboard/summary — Overall summary (all roles)
router.get('/summary', authorize('viewer', 'analyst', 'admin'), getSummary);

// GET /api/dashboard/category-summary — Category breakdown (Analyst, Admin)
router.get('/category-summary', authorize('analyst', 'admin'), getCategorySummary);

// GET /api/dashboard/trends — Monthly trends (Analyst, Admin)
router.get('/trends', authorize('analyst', 'admin'), getTrends);

// GET /api/dashboard/recent — Recent activity (all roles)
router.get('/recent', authorize('viewer', 'analyst', 'admin'), getRecentActivity);

module.exports = router;
