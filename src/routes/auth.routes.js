const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/auth.controller');
const { registerRules, loginRules } = require('../validators/auth.validator');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

// POST /api/auth/register — Register a new user
router.post('/register', registerRules, validate, register);

// POST /api/auth/login — Login and get JWT
router.post('/login', loginRules, validate, login);

// GET /api/auth/me — Get current user profile
router.get('/me', authenticate, getMe);

module.exports = router;
