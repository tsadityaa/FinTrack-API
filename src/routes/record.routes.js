const express = require('express');
const router = express.Router();
const {
    createRecord,
    getRecords,
    getRecord,
    updateRecord,
    deleteRecord,
} = require('../controllers/record.controller');
const { createRecordRules, updateRecordRules } = require('../validators/record.validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

// All record routes require authentication
router.use(authenticate);

// GET /api/records — List records (Analyst, Admin)
router.get('/', authorize('analyst', 'admin'), getRecords);

// GET /api/records/:id — Single record (Analyst, Admin)
router.get('/:id', authorize('analyst', 'admin'), getRecord);

// POST /api/records — Create record (Admin only)
router.post('/', authorize('admin'), createRecordRules, validate, createRecord);

// PUT /api/records/:id — Update record (Admin only)
router.put('/:id', authorize('admin'), updateRecordRules, validate, updateRecord);

// DELETE /api/records/:id — Soft delete (Admin only)
router.delete('/:id', authorize('admin'), deleteRecord);

module.exports = router;
