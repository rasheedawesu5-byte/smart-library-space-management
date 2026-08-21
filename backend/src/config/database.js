const { Pool } = require('pg');
const logger = require('../utils/logger');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
});

module.exports = {
  query: (text, params) => {
    const start = Date.now();
    return pool.query(text, params).then((res) => {
      const duration = Date.now() - start;
      logger.debug(`Executed query in ${duration}ms`);
      return res;
    }).catch((error) => {
      logger.error('Database query error:', error);
      throw error;
    });
  },
  getClient: () => pool.connect(),
  pool
};