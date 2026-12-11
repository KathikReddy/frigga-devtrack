const { query } = require('express-validator');
const express = require('express');
const { getDashboard, listRecentActivity } = require('../controllers/dashboardController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(authenticate);
router.get('/', getDashboard);
router.get('/activity', validate([query('limit').optional().isInt({ min: 1, max: 100 })]), listRecentActivity);

module.exports = router;
