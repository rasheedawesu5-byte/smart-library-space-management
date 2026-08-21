const express = require('express');
const router = express.Router();
const SpacesController = require('../controllers/spaces.controller');
const { authMiddleware, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const Joi = require('joi');

const spaceSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string(),
  location: Joi.string(),
  floor_number: Joi.number(),
  capacity: Joi.number().positive().required(),
  space_type: Joi.string().valid('desk', 'room', 'area', 'study_pod')
});

router.get('/', authMiddleware, SpacesController.getSpaces);
router.get('/:spaceId', authMiddleware, SpacesController.getSpaceById);
router.post('/', authMiddleware, authorize(['admin', 'librarian']), validateRequest(spaceSchema), SpacesController.createSpace);
router.put('/:spaceId', authMiddleware, authorize(['admin', 'librarian']), validateRequest(spaceSchema), SpacesController.updateSpace);
router.delete('/:spaceId', authMiddleware, authorize(['admin']), SpacesController.deleteSpace);

module.exports = router;