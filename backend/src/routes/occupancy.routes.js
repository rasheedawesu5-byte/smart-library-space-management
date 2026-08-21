const express = require('express');
const router = express.Router();
const OccupancyController = require('../controllers/occupancy.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.get('/:space_id', authMiddleware, OccupancyController.getCurrentOccupancy);
router.get('/:space_id/history', authMiddleware, OccupancyController.getOccupancyHistory);
router.get('/:space_id/active-users', authMiddleware, OccupancyController.getActiveUsers);

module.exports = router;