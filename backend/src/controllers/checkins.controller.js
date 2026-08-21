const db = require('../config/database');
const redis = require('../config/redis');
const logger = require('../utils/logger');

class CheckinsController {
  static async checkIn(req, res, next) {
    try {
      const { qr_hash } = req.body;
      const user_id = req.user.id;

      const qrResult = await db.query('SELECT * FROM qr_codes WHERE qr_hash = $1 AND is_active = true', [qr_hash]);
      if (!qrResult.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Invalid QR code'
        });
      }

      const space_id = qrResult.rows[0].space_id;
      const spaceResult = await db.query('SELECT * FROM spaces WHERE id = $1', [space_id]);
      const space = spaceResult.rows[0];

      const occupancyResult = await db.query(
        'SELECT COUNT(*) as count FROM occupancy_records WHERE space_id = $1 AND check_out_time IS NULL',
        [space_id]
      );
      const currentOccupants = parseInt(occupancyResult.rows[0].count);

      if (currentOccupants >= space.capacity) {
        return res.status(400).json({
          success: false,
          error: 'Space is at full capacity'
        });
      }

      const result = await db.query(
        `INSERT INTO occupancy_records (space_id, user_id, qr_code_id, check_in_time, occupancy_status)
         VALUES ($1, $2, $3, NOW(), 'active')
         RETURNING *`,
        [space_id, user_id, qrResult.rows[0].id]
      );

      const occupancyRecord = result.rows[0];

      const newCount = currentOccupants + 1;
      await redis.set(`space:${space_id}:occupancy`, newCount.toString());

      const io = require('../index').io;
      io.to(`space:${space_id}`).emit('occupancy:updated', {
        space_id,
        current_occupants: newCount,
        occupancy_percentage: Math.round((newCount / space.capacity) * 100),
        status: newCount >= space.capacity ? 'Full' : newCount > 0 ? 'Occupied' : 'Available'
      });

      logger.info(`User ${user_id} checked in to space ${space_id}`);

      res.status(201).json({
        success: true,
        message: 'Check-in successful',
        occupancy_record: occupancyRecord,
        space: {
          id: space.id,
          name: space.name,
          capacity: space.capacity,
          current_occupants: newCount
        }
      });
    } catch (error) {
      logger.error('Check-in error:', error);
      next(error);
    }
  }

  static async getActiveCheckIns(req, res, next) {
    try {
      const result = await db.query(
        `SELECT or.*, s.name as space_name FROM occupancy_records or
         JOIN spaces s ON or.space_id = s.id
         WHERE or.user_id = $1 AND or.check_out_time IS NULL`,
        [req.user.id]
      );

      res.json({
        success: true,
        occupancy_records: result.rows
      });
    } catch (error) {
      logger.error('Get active check-ins error:', error);
      next(error);
    }
  }
}

module.exports = CheckinsController;