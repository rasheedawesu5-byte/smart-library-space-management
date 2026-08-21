const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/analytics.controller');
const { authMiddleware, authorize } = require('../middleware/auth.middleware');

router.get('/:space_id', authMiddleware, AnalyticsController.getSpaceAnalytics);
router.get('/dashboard/summary', authMiddleware, authorize(['admin', 'librarian']), AnalyticsController.getDashboardSummary);

module.exports = router;