const db = require('../config/database');
const logger = require('../utils/logger');

class OccupancyController {
  static async getCurrentOccupancy(req, res, next) {
    try {
      const { space_id } = req.params;

      const spaceResult = await db.query('SELECT * FROM spaces WHERE id = $1', [space_id]);
      if (!spaceResult.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Space not found'
        });
      }

      const space = spaceResult.rows[0];

      const occupancyResult = await db.query(
        `SELECT COUNT(*) as count FROM occupancy_records WHERE space_id = $1 AND check_out_time IS NULL`,
        [space_id]
      );

      const currentOccupants = parseInt(occupancyResult.rows[0].count);
      const percentage = Math.round((currentOccupants / space.capacity) * 100);

      res.json({
        success: true,
        occupancy: {
          space_id,
          space_name: space.name,
          current_occupants: currentOccupants,
          capacity: space.capacity,
          occupancy_percentage: percentage,
          status: currentOccupants >= space.capacity ? 'Full' : currentOccupants > 0 ? 'Occupied' : 'Available'
        }
      });
    } catch (error) {
      logger.error('Get current occupancy error:', error);
      next(error);
    }
  }

  static async getOccupancyHistory(req, res, next) {
    try {
      const { space_id } = req.params;
      const { from_date, to_date, limit = 50 } = req.query;

      let query = `SELECT or.*, u.first_name, u.last_name FROM occupancy_records or
                   JOIN users u ON or.user_id = u.id
                   WHERE or.space_id = $1`;
      const params = [space_id];

      if (from_date) {
        query += ` AND DATE(or.check_in_time) >= $${params.length + 1}`;
        params.push(from_date);
      }

      if (to_date) {
        query += ` AND DATE(or.check_in_time) <= $${params.length + 1}`;
        params.push(to_date);
      }

      query += ` ORDER BY or.check_in_time DESC LIMIT $${params.length + 1}`;
      params.push(limit);

      const result = await db.query(query, params);

      res.json({
        success: true,
        total: result.rows.length,
        history: result.rows
      });
    } catch (error) {
      logger.error('Get occupancy history error:', error);
      next(error);
    }
  }

  static async getActiveUsers(req, res, next) {
    try {
      const { space_id } = req.params;

      const result = await db.query(
        `SELECT u.id, u.first_name, u.last_name, or.check_in_time FROM occupancy_records or
         JOIN users u ON or.user_id = u.id
         WHERE or.space_id = $1 AND or.check_out_time IS NULL`,
        [space_id]
      );

      res.json({
        success: true,
        active_users: result.rows
      });
    } catch (error) {
      logger.error('Get active users error:', error);
      next(error);
    }
  }
}

module.exports = OccupancyController;