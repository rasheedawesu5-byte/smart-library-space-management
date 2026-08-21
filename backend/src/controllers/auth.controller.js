const bcrypt = require('bcryptjs');
const jwt = require('jwt-simple');
const db = require('../config/database');
const logger = require('../utils/logger');

class AuthController {
  static async register(req, res, next) {
    try {
      const { email, password, first_name, last_name, role } = req.body;

      const userExists = await db.query('SELECT id FROM users WHERE email = $1', [email]);
      if (userExists.rows.length) {
        return res.status(400).json({
          success: false,
          error: 'User already exists'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const result = await db.query(
        'INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name, role',
        [email, hashedPassword, first_name, last_name, role]
      );

      logger.info(`New user registered: ${email}`);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user: result.rows[0]
      });
    } catch (error) {
      logger.error('Register error:', error);
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await db.query('SELECT id, email, password_hash, role FROM users WHERE email = $1', [email]);
      if (!result.rows.length) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const user = result.rows[0];

      const passwordMatch = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const token = jwt.encode(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET
      );

      await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

      logger.info(`User logged in: ${email}`);

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  static async refreshToken(req, res, next) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        return res.status(401).json({
          success: false,
          error: 'No token provided'
        });
      }

      const decoded = jwt.decode(token, process.env.JWT_SECRET);
      const newToken = jwt.encode(decoded, process.env.JWT_SECRET);

      res.json({
        success: true,
        token: newToken
      });
    } catch (error) {
      logger.error('Token refresh error:', error);
      res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }
  }
}

module.exports = AuthController;