const db = require('../config/database');
const logger = require('../utils/logger');

class SpacesController {
  static async createSpace(req, res, next) {
    try {
      const { name, description, location, floor_number, capacity, space_type } = req.body;

      const result = await db.query(
        `INSERT INTO spaces (name, description, location, floor_number, capacity, space_type, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [name, description, location, floor_number, capacity, space_type, req.user.id]
      );

      logger.info(`Space created: ${name}`);

      res.status(201).json({
        success: true,
        space: result.rows[0]
      });
    } catch (error) {
      logger.error('Create space error:', error);
      next(error);
    }
  }

  static async getSpaces(req, res, next) {
    try {
      let query = `
        SELECT s.*, COUNT(or.id) as current_occupants,
               ROUND((COUNT(or.id)::FLOAT / s.capacity) * 100) as occupancy_percentage,
               CASE 
                 WHEN COUNT(or.id) >= s.capacity THEN 'Full'
                 WHEN COUNT(or.id) >= (s.capacity * 0.8) THEN 'Nearly Full'
                 WHEN COUNT(or.id) > 0 THEN 'Occupied'
                 ELSE 'Available'
               END as status
        FROM spaces s
        LEFT JOIN occupancy_records or ON s.id = or.space_id AND or.check_out_time IS NULL
        WHERE s.is_active = true
      `;
      const params = [];

      if (req.query.floor) {
        query += ` AND s.floor_number = $${params.length + 1}`;
        params.push(req.query.floor);
      }

      if (req.query.space_type) {
        query += ` AND s.space_type = $${params.length + 1}`;
        params.push(req.query.space_type);
      }

      query += ` GROUP BY s.id ORDER BY s.name ASC`;

      const result = await db.query(query, params);

      res.json({
        success: true,
        total: result.rows.length,
        spaces: result.rows
      });
    } catch (error) {
      logger.error('Get spaces error:', error);
      next(error);
    }
  }

  static async getSpaceById(req, res, next) {
    try {
      const result = await db.query('SELECT * FROM spaces WHERE id = $1', [req.params.spaceId]);

      if (!result.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Space not found'
        });
      }

      res.json({
        success: true,
        space: result.rows[0]
      });
    } catch (error) {
      logger.error('Get space error:', error);
      next(error);
    }
  }

  static async updateSpace(req, res, next) {
    try {
      const { name, description, location, floor_number, capacity, space_type } = req.body;
      const { spaceId } = req.params;

      const result = await db.query(
        `UPDATE spaces SET name = $1, description = $2, location = $3, floor_number = $4, capacity = $5, space_type = $6
         WHERE id = $7
         RETURNING *`,
        [name, description, location, floor_number, capacity, space_type, spaceId]
      );

      if (!result.rows.length) {
        return res.status(404).json({
          success: false,
          error: 'Space not found'
        });
      }

      logger.info(`Space updated: ${spaceId}`);

      res.json({
        success: true,
        message: 'Space updated successfully',
        space: result.rows[0]
      });
    } catch (error) {
      logger.error('Update space error:', error);
      next(error);
    }
  }

  static async deleteSpace(req, res, next) {
    try {
      await db.query('UPDATE spaces SET is_active = false, deleted_at = NOW() WHERE id = $1', [req.params.spaceId]);

      logger.info(`Space deleted: ${req.params.spaceId}`);

      res.json({
        success: true,
        message: 'Space deleted successfully'
      });
    } catch (error) {
      logger.error('Delete space error:', error);
      next(error);
    }
  }
}

module.exports = SpacesController;