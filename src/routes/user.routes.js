const express = require('express');
const router = express.Router();
const {
    getUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser,
} = require('../controllers/user.controller');
const { createUserRules, updateUserRules } = require('../validators/user.validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

// All user routes require authentication + admin role
router.use(authenticate);
router.use(authorize('admin'));

// GET /api/users — List all users (paginated)
router.get('/', getUsers);

// GET /api/users/:id — Get single user
router.get('/:id', getUser);

// POST /api/users — Create user with any role
router.post('/', createUserRules, validate, createUser);

// PUT /api/users/:id — Update user
router.put('/:id', updateUserRules, validate, updateUser);

// DELETE /api/users/:id — Deactivate user
router.delete('/:id', deleteUser);

module.exports = router;
