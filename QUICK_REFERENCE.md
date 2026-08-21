# Quick Reference

## Common Commands

### Backend

```bash
cd backend

# Development
npm run dev              # Start with hot reload
npm test                # Run tests
npm run lint            # Run linter
npm start               # Production start

# Database
npm run migrate         # Run migrations
npm run seed            # Seed test data
```

### Frontend

```bash
cd frontend

# Development
npm start               # Start dev server
npm test                # Run tests
npm run build           # Build for production
```

### Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down

# Rebuild images
docker-compose build
```

## API Endpoints Quick Reference

### Authentication

```
POST   /api/auth/register         # Register new user
POST   /api/auth/login            # Login user
POST   /api/auth/refresh-token    # Refresh JWT token
```

### Spaces

```
GET    /api/spaces                # List all spaces
GET    /api/spaces/:id            # Get space details
POST   /api/spaces                # Create space
PUT    /api/spaces/:id            # Update space
DELETE /api/spaces/:id            # Delete space
```

### QR Codes

```
POST   /api/qrcodes               # Generate QR code
GET    /api/qrcodes/:hash         # Get QR code
GET    /api/spaces/:id/qrcodes    # List QR codes for space
DELETE /api/qrcodes/:id           # Revoke QR code
```

### Occupancy

```
POST   /api/checkins              # Check-in to space
GET    /api/checkins/active       # Get active check-ins
POST   /api/checkouts             # Check-out from space
GET    /api/occupancy/:space_id   # Get current occupancy
GET    /api/occupancy/:id/history # Get occupancy history
GET    /api/occupancy/:id/active-users # Get active users
```

### Analytics

```
GET    /api/analytics/:space_id             # Space analytics
GET    /api/analytics/dashboard/summary     # Dashboard summary
```

## Database Tables

```
users                    # User accounts
spaces                   # Library spaces/zones
qr_codes                 # QR code records
occupancy_records        # Check-in/check-out logs
analytics                # Aggregated occupancy data
audit_logs               # System audit trail
```

## Environment Variables

```
# Server
NODE_ENV                 # development|production
PORT                     # API server port (default: 3001)

# Database
DATABASE_URL            # PostgreSQL connection string
DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# Cache
REDIS_URL               # Redis connection string
REDIS_HOST, REDIS_PORT

# Authentication
JWT_SECRET              # Secret key for JWT tokens
JWT_EXPIRE              # Token expiration (default: 7d)

# CORS
CLIENT_URL              # Frontend URL for CORS
SERVER_URL              # Backend URL

# QR Code
QR_CODE_SIZE            # QR code size in pixels (default: 300)
QR_CODE_ERROR_CORRECTION # H|M|L|Q (default: H)

# Logging
LOG_LEVEL               # debug|info|warn|error (default: info)
```

## User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access, user management, space management, QR codes |
| **Librarian** | Space management, QR code generation, analytics viewing |
| **Staff** | View occupancy, manage space status, analytics viewing |
| **Student** | Check-in/check-out, view occupancy, personal history |

## WebSocket Events

### Client -> Server

```javascript
socket.emit('subscribe', { space_id: 1 });
```

### Server -> Client

```javascript
// Occupancy updated
socket.on('occupancy:updated', { space_id, current_occupants, ... })

// User checked in
socket.on('user:checked_in', { space_id, user, ... })

// User checked out
socket.on('user:checked_out', { space_id, user, ... })
```

## File Structure Quick Reference

```
backend/src/
├── controllers/        # Request handlers
├── routes/             # API routes
├── middleware/         # Auth, validation
├── config/             # Database, Redis
├── utils/              # Logger, helpers
└── index.js            # Server entry

frontend/src/
├── components/         # Reusable components
├── pages/              # Page components
├── styles/             # CSS files
├── App.js              # Root component
└── index.js            # React DOM render
```

## Performance Tips

- Enable Redis caching for frequently accessed data
- Use pagination for large data sets
- Index database queries efficiently
- Optimize images and assets
- Use CDN for static files
- Monitor database query performance
- Set appropriate log levels
- Use connection pooling
- Compress API responses

## Troubleshooting Quick Links

- Port in use: `lsof -i :3001 | kill -9 <PID>`
- Database error: Check `.env` credentials
- Redis error: Ensure Redis is running
- Build error: Clear `node_modules` and reinstall
- Connection timeout: Check firewall and network

## Useful Links

- 📖 [Full Documentation](docs/)
- 🚀 [Getting Started Guide](docs/GETTING_STARTED.md)
- 📋 [API Documentation](docs/API.md)
- 🗄️ [Database Schema](docs/DATABASE.md)
- 🏗️ [Architecture](docs/ARCHITECTURE.md)
- 🚢 [Deployment Guide](docs/DEPLOYMENT.md)
- 🤝 [Contributing Guide](CONTRIBUTING.md)
- 📝 [Changelog](CHANGELOG.md)

---

**Quick tip:** Save this file and refer to it frequently during development! 💡
