const express = require('express');
const router = express.Router();
const CheckoutsController = require('../controllers/checkouts.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const Joi = require('joi');

const checkoutSchema = Joi.object({
  occupancy_record_id: Joi.number().required()
});

router.post('/', authMiddleware, validateRequest(checkoutSchema), CheckoutsController.checkOut);

module.exports = router;