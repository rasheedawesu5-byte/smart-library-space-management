# Getting Started Guide

## 🚀 Quick Setup Instructions

This guide will help you set up and run the Smart Library Space Management System locally.

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **Redis** (v6 or higher) - [Download](https://redis.io/download)
- **Git** - [Download](https://git-scm.com/)
- **Docker & Docker Compose** (Optional, for containerized setup)

## Setup Options

### Option 1: Local Setup (Recommended for Development)

#### Step 1: Clone Repository

```bash
git clone https://github.com/rasheedawesu5-byte/smart-library-space-management.git
cd smart-library-space-management
```

#### Step 2: Database Setup

1. Create a PostgreSQL database:

```bash
psql -U postgres
CREATE DATABASE smart_library;
\q
```

2. Run the schema:

```bash
psql -U postgres -d smart_library -f database/schema.sql
```

#### Step 3: Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` file and update:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/smart_library
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-change-in-production
CLIENT_URL=http://localhost:3000
```

Install dependencies and start:

```bash
npm install
npm run dev
```

Backend will run on `http://localhost:3001`

#### Step 4: Frontend Setup

In a new terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Frontend will open at `http://localhost:3000`

### Option 2: Docker Setup (Recommended for Production)

#### Step 1: Clone Repository

```bash
git clone https://github.com/rasheedawesu5-byte/smart-library-space-management.git
cd smart-library-space-management
```

#### Step 2: Configure Environment

```bash
cp .env.example .env
```

Update `.env` if needed.

#### Step 3: Run with Docker Compose

```bash
docker-compose up -d
```

This will start:
- PostgreSQL database (port 5432)
- Redis cache (port 6379)
- Node.js API (port 3001)

Database will be automatically initialized from `database/schema.sql`

#### Step 4: Frontend Setup

The frontend still runs locally:

```bash
cd frontend
npm install
npm start
```

## Testing the System

### 1. Register a New User

Go to `http://localhost:3000` and click **Register**

Fill in:
- Email: `student@example.com`
- Password: `password123`
- First Name: `John`
- Last Name: `Doe`
- Role: `student`

### 2. Login

Use the credentials from registration

### 3. View Dashboard

You'll see the occupancy dashboard with all available spaces

### 4. Access Admin Panel (Admin/Librarian Only)

Register with role `librarian` to access:
- Create new spaces
- Generate QR codes
- View analytics

## API Testing with cURL

### Register User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe",
    "role": "student"
  }'
```

### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Copy the returned `token`

### Get All Spaces

```bash
curl -X GET http://localhost:3001/api/spaces \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

### Create a Space (Admin/Librarian)

```bash
curl -X POST http://localhost:3001/api/spaces \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -d '{
    "name": "Study Desk 101",
    "description": "Individual study desk",
    "location": "Floor 2, Section A",
    "floor_number": 2,
    "capacity": 1,
    "space_type": "desk"
  }'
```

### Generate QR Code

```bash
curl -X POST http://localhost:3001/api/qrcodes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -d '{
    "space_id": 1,
    "quantity": 1
  }'
```

### Check-In

```bash
curl -X POST http://localhost:3001/api/checkins \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -d '{
    "qr_hash": "<QR_HASH_FROM_GENERATION>"
  }'
```

See [API.md](docs/API.md) for complete API documentation

## Troubleshooting

### Port Already in Use

**Problem**: `Port 3001 is already in use`

**Solution**:
```bash
# Find and kill the process
lsof -i :3001
kill -9 <PID>
```

### Database Connection Error

**Problem**: `FATAL: password authentication failed for user "postgres"`

**Solution**:
- Check PostgreSQL is running: `sudo service postgresql status`
- Verify credentials in `.env`
- Reset password: `sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'password';"`

### Redis Connection Error

**Problem**: `Error: connect ECONNREFUSED 127.0.0.1:6379`

**Solution**:
- Start Redis: `redis-server`
- Or on macOS: `brew services start redis`

### Frontend Won't Connect to Backend

**Problem**: `Cannot POST /api/auth/login`

**Solution**:
- Ensure backend is running on port 3001
- Check `REACT_APP_API_URL` in frontend `.env`
- Clear browser cache and restart frontend

## Project Structure

```
smart-library-space-management/
├── backend/                    # Node.js Express API
│   ├── src/
│   │   ├── controllers/       # API request handlers
│   │   ├── routes/            # API route definitions
│   │   ├── services/          # Business logic (if needed)
│   │   ├── middleware/        # Auth, validation, error handling
│   │   ├── config/            # Database, Redis configuration
│   │   ├── utils/             # Utility functions
│   │   └── index.js           # Server entry point
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/                   # React Dashboard
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   ├── pages/             # Page components
│   │   ├── styles/            # CSS stylesheets
│   │   ├── App.js             # Root component
│   │   └── index.js           # ReactDOM render
│   ├── public/                # Static assets
│   ├── package.json
│   └── .env.example
├── database/
│   └── schema.sql             # PostgreSQL schema
├── docs/
│   ├── API.md                 # API documentation
│   ├── DATABASE.md            # Database schema docs
│   ├── ARCHITECTURE.md        # System architecture
│   └── GETTING_STARTED.md     # This file
├── docker-compose.yml         # Docker configuration
├── .env.example               # Environment template
└── README.md                  # Project overview
```

## Next Steps

1. **Explore the Dashboard**
   - View real-time occupancy
   - Monitor space utilization
   - Check analytics

2. **Create Test Data**
   - Add library spaces
   - Generate QR codes
   - Test check-in/check-out

3. **Customize**
   - Modify space types
   - Add custom fields
   - Implement additional features

4. **Deploy**
   - Configure production environment
   - Set up SSL certificates
   - Deploy to server

## Support & Documentation

- **API Documentation**: [docs/API.md](docs/API.md)
- **Database Schema**: [docs/DATABASE.md](docs/DATABASE.md)
- **System Architecture**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **GitHub Issues**: [Report bugs](https://github.com/rasheedawesu5-byte/smart-library-space-management/issues)

## Development Tips

### Hot Reload

Both frontend and backend support hot reload during development:
- Backend: `npm run dev` (uses nodemon)
- Frontend: `npm start` (built into react-scripts)

### Database Migrations

To add new tables or modify schema:
1. Update `database/schema.sql`
2. Recreate database: `psql -U postgres -d smart_library -f database/schema.sql`

### Logging

Backend logs are written to:
- `error.log` - Error level logs
- `combined.log` - All logs

Set log level in `.env`: `LOG_LEVEL=debug|info|warn|error`

### Testing

Run tests:
```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test
```

## License

MIT License - See LICENSE file for details

---

**Happy coding! 🎉**

For questions or issues, please open a GitHub issue or contact the development team.
