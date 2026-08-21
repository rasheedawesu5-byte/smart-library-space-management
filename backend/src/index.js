require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const socketIo = require('socket.io');
const logger = require('./utils/logger');
const db = require('./config/database');
const redis = require('./config/redis');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/spaces', require('./routes/spaces.routes'));
app.use('/api/qrcodes', require('./routes/qrcodes.routes'));
app.use('/api/checkins', require('./routes/checkins.routes'));
app.use('/api/checkouts', require('./routes/checkouts.routes'));
app.use('/api/occupancy', require('./routes/occupancy.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));

io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`);

  socket.on('subscribe', (data) => {
    socket.join(`space:${data.space_id}`);
  });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`);
  });
});

app.set('io', io);

app.use((err, req, res, next) => {
  logger.error(err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await db.query('SELECT 1');
    logger.info('Database connected successfully');

    await redis.ping();
    logger.info('Redis connected successfully');

    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server, io };