const express = require('express');
const router = express.Router();
const CheckinsController = require('../controllers/checkins.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const Joi = require('joi');

const checkinSchema = Joi.object({
  qr_hash: Joi.string().required()
});

router.post('/', authMiddleware, validateRequest(checkinSchema), CheckinsController.checkIn);
router.get('/active', authMiddleware, CheckinsController.getActiveCheckIns);

module.exports = router;