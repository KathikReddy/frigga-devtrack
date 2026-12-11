const express = require('express');
const authRoutes = require('./authRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const issueRoutes = require('./issueRoutes');
const projectRoutes = require('./projectRoutes');

const router = express.Router();
router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/issues', issueRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
