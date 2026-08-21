const db = require('../config/database');
const logger = require('../utils/logger');

class AnalyticsController {
  static async getSpaceAnalytics(req, res, next) {
    try {
      const { space_id } = req.params;
      const { period = 'daily', from_date, to_date } = req.query;

      let query = `SELECT * FROM analytics WHERE space_id = $1`;
      const params = [space_id];

      if (from_date) {
        query += ` AND date >= $${params.length + 1}`;
        params.push(from_date);
      }

      if (to_date) {
        query += ` AND date <= $${params.length + 1}`;
        params.push(to_date);
      }

      query += ` ORDER BY date DESC, hour DESC`;

      const result = await db.query(query, params);

      res.json({
        success: true,
        analytics: result.rows
      });
    } catch (error) {
      logger.error('Get space analytics error:', error);
      next(error);
    }
  }

  static async getDashboardSummary(req, res, next) {
    try {
      const spacesResult = await db.query(
        `SELECT COUNT(*) as total FROM spaces WHERE is_active = true`
      );
      const totalSpaces = parseInt(spacesResult.rows[0].total);

      const occupancyResult = await db.query(
        `SELECT COUNT(*) as total FROM occupancy_records WHERE check_out_time IS NULL`
      );
      const totalOccupancy = parseInt(occupancyResult.rows[0].total);

      const capacityResult = await db.query(
        `SELECT SUM(capacity) as total FROM spaces WHERE is_active = true`
      );
      const totalCapacity = parseInt(capacityResult.rows[0].total) || 0;

      const overallPercentage = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;

      const availableResult = await db.query(
        `SELECT COUNT(*) as count FROM spaces s
         WHERE s.is_active = true AND 
         (SELECT COUNT(*) FROM occupancy_records or WHERE or.space_id = s.id AND or.check_out_time IS NULL) < s.capacity`
      );
      const availableSpaces = parseInt(availableResult.rows[0].count);

      const fullResult = await db.query(
        `SELECT COUNT(*) as count FROM spaces s
         WHERE s.is_active = true AND 
         (SELECT COUNT(*) FROM occupancy_records or WHERE or.space_id = s.id AND or.check_out_time IS NULL) >= s.capacity`
      );
      const fullSpaces = parseInt(fullResult.rows[0].count);

      const checkinsResult = await db.query(
        `SELECT COUNT(*) as count FROM occupancy_records WHERE DATE(check_in_time) = CURRENT_DATE`
      );
      const checkinsToday = parseInt(checkinsResult.rows[0].count);

      res.json({
        success: true,
        summary: {
          total_spaces: totalSpaces,
          total_occupancy: totalOccupancy,
          overall_occupancy_percentage: overallPercentage,
          available_spaces: availableSpaces,
          full_spaces: fullSpaces,
          total_checkins_today: checkinsToday
        }
      });
    } catch (error) {
      logger.error('Get dashboard summary error:', error);
      next(error);
    }
  }
}

module.exports = AnalyticsController;