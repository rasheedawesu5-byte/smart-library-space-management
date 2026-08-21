const express = require('express');
const router = express.Router();
const QRCodesController = require('../controllers/qrcodes.controller');
const { authMiddleware, authorize } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const Joi = require('joi');

const generateSchema = Joi.object({
  space_id: Joi.number().required(),
  quantity: Joi.number().default(1).max(100)
});

router.post('/', authMiddleware, authorize(['admin', 'librarian']), validateRequest(generateSchema), QRCodesController.generateQRCode);
router.get('/:qrHash', authMiddleware, QRCodesController.getQRCode);
router.get('/space/:space_id', authMiddleware, QRCodesController.listQRCodes);
router.delete('/:qrId', authMiddleware, authorize(['admin']), QRCodesController.revokeQRCode);

module.exports = router;