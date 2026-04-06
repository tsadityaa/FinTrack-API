const { body } = require('express-validator');

const createRecordRules = [
    body('type')
        .trim()
        .notEmpty()
        .withMessage('Type is required')
        .isIn(['income', 'expense'])
        .withMessage('Type must be either income or expense'),
    body('amount')
        .notEmpty()
        .withMessage('Amount is required')
        .isFloat({ min: 0.01 })
        .withMessage('Amount must be a positive number greater than 0'),
    body('category')
        .trim()
        .notEmpty()
        .withMessage('Category is required')
        .isLength({ max: 50 })
        .withMessage('Category cannot exceed 50 characters'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Date must be a valid ISO 8601 date')
        .toDate(),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
];

const updateRecordRules = [
    body('type')
        .optional()
        .trim()
        .isIn(['income', 'expense'])
        .withMessage('Type must be either income or expense'),
    body('amount')
        .optional()
        .isFloat({ min: 0.01 })
        .withMessage('Amount must be a positive number greater than 0'),
    body('category')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Category cannot be empty')
        .isLength({ max: 50 })
        .withMessage('Category cannot exceed 50 characters'),
    body('date')
        .optional()
        .isISO8601()
        .withMessage('Date must be a valid ISO 8601 date')
        .toDate(),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
];

module.exports = { createRecordRules, updateRecordRules };
