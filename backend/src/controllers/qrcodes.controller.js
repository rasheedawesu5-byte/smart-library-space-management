const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const db = require('../config/database');
const redis = require('../config/redis');
const logger = require('../utils/logger');

class QRCodesController {
  static async generateQRCode(req, res, next) {
    try {
      const { space_id, quantity = 1 } = req.body;

      const spaceResult = await db.query('SELECT * FROM spaces WHERE id = $1', [space_id]);
      if (!spaceResult.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Space not found'
        });
      }

      const qrCodes = [];

      for (let i = 0; i < quantity; i++) {
        const qrData = uuidv4();
        const qrHash = crypto.createHash('sha256').update(qrData).digest('hex').substring(0, 20);
        const qrUrl = await QRCode.toDataURL(qrData, {
          width: parseInt(process.env.QR_CODE_SIZE) || 300,
          errorCorrectionLevel: process.env.QR_CODE_ERROR_CORRECTION || 'H'
        });

        const result = await db.query(
          `INSERT INTO qr_codes (space_id, qr_data, qr_url, qr_hash)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [space_id, qrData, qrUrl, qrHash]
        );

        qrCodes.push(result.rows[0]);
      }

      logger.info(`Generated ${quantity} QR codes for space ${space_id}`);

      res.status(201).json({
        success: true,
        message: 'QR codes generated successfully',
        qr_codes: qrCodes
      });
    } catch (error) {
      logger.error('Generate QR code error:', error);
      next(error);
    }
  }

  static async getQRCode(req, res, next) {
    try {
      const { qrHash } = req.params;

      const cached = await redis.get(`qr:${qrHash}`);
      if (cached) {
        return res.json({
          success: true,
          qr_code: JSON.parse(cached)
        });
      }

      const result = await db.query(
        `SELECT qr.*, s.id as space_id, s.name, s.location, s.capacity
         FROM qr_codes qr
         JOIN spaces s ON qr.space_id = s.id
         WHERE qr.qr_hash = $1 AND qr.is_active = true`,
        [qrHash]
      );

      if (!result.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'QR code not found'
        });
      }

      const qrCode = result.rows[0];

      await redis.setEx(`qr:${qrHash}`, 3600, JSON.stringify(qrCode));

      res.json({
        success: true,
        qr_code: qrCode
      });
    } catch (error) {
      logger.error('Get QR code error:', error);
      next(error);
    }
  }

  static async listQRCodes(req, res, next) {
    try {
      const { space_id } = req.params;

      const result = await db.query(
        `SELECT * FROM qr_codes WHERE space_id = $1 ORDER BY generated_at DESC`,
        [space_id]
      );

      res.json({
        success: true,
        total: result.rows.length,
        qr_codes: result.rows
      });
    } catch (error) {
      logger.error('List QR codes error:', error);
      next(error);
    }
  }

  static async revokeQRCode(req, res, next) {
    try {
      const { qrId } = req.params;

      await db.query('UPDATE qr_codes SET is_active = false WHERE id = $1', [qrId]);

      await redis.del(`qr:*`);

      logger.info(`QR code revoked: ${qrId}`);

      res.json({
        success: true,
        message: 'QR code revoked successfully'
      });
    } catch (error) {
      logger.error('Revoke QR code error:', error);
      next(error);
    }
  }
}

module.exports = QRCodesController;