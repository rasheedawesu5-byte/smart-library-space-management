const db = require('../config/database');
const redis = require('../config/redis');
const logger = require('../utils/logger');

class CheckoutsController {
  static async checkOut(req, res, next) {
    try {
      const { occupancy_record_id } = req.body;

      const result = await db.query('SELECT * FROM occupancy_records WHERE id = $1 AND user_id = $2', [occupancy_record_id, req.user.id]);

      if (!result.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Occupancy record not found'
        });
      }

      const record = result.rows[0];
      const duration_minutes = Math.round((new Date() - new Date(record.check_in_time)) / 60000);

      const updateResult = await db.query(
        `UPDATE occupancy_records SET check_out_time = NOW(), occupancy_status = 'completed', duration_minutes = $1
         WHERE id = $2
         RETURNING *`,
        [duration_minutes, occupancy_record_id]
      );

      const space_id = record.space_id;

      const occupancyResult = await db.query(
        'SELECT COUNT(*) as count FROM occupancy_records WHERE space_id = $1 AND check_out_time IS NULL',
        [space_id]
      );
      const newCount = parseInt(occupancyResult.rows[0].count);

      await redis.set(`space:${space_id}:occupancy`, newCount.toString());

      const spaceResult = await db.query('SELECT capacity FROM spaces WHERE id = $1', [space_id]);
      const space = spaceResult.rows[0];

      const io = require('../index').io;
      io.to(`space:${space_id}`).emit('occupancy:updated', {
        space_id,
        current_occupants: newCount,
        occupancy_percentage: Math.round((newCount / space.capacity) * 100),
        status: newCount >= space.capacity ? 'Full' : newCount > 0 ? 'Occupied' : 'Available'
      });

      logger.info(`User ${req.user.id} checked out from space ${space_id}`);

      res.json({
        success: true,
        message: 'Check-out successful',
        occupancy_record: updateResult.rows[0]
      });
    } catch (error) {
      logger.error('Check-out error:', error);
      next(error);
    }
  }
}

module.exports = CheckoutsController;