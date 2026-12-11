const { body } = require('express-validator');
const express = require('express');
const { currentUser, login, register } = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const { createAuthRateLimit } = require('../middleware/rateLimit');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const authRateLimit = createAuthRateLimit();

router.post('/register', authRateLimit, validate([
  body('name').isString().trim().isLength({ min: 1, max: 80 }),
  body('email').isString().trim().isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 8, max: 128 }),
]), asyncHandler(register));

router.post('/login', authRateLimit, validate([
  body('email').isString().trim().isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 8, max: 128 }),
]), asyncHandler(login));

router.get('/me', authenticate, asyncHandler(currentUser));

module.exports = router;
