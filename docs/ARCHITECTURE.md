# System Architecture

## Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  │  Web Dashboard   │  │   Mobile App     │  │   Admin Portal   │
│  │  (React)         │  │  (React Native)  │  │   (React)        │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
└───────────┼─────────────────────┼────────────────────┼──────────┘
            │                     │                    │
            └─────────────────────┼────────────────────┘
                                  │ HTTP/WebSocket
┌─────────────────────────────────▼──────────────────────────────┐
│                       API GATEWAY LAYER                        │
├──────────────────────────────────────────────────────────────┤
│  • Request Routing       • Rate Limiting    • Load Balancing  │
│  • Authentication       • CORS              • Compression     │
└────────────┬──────────────────────────────────────┬───────────┘
             │                                      │
┌────────────▼────────┐              ┌──────────────▼────────────┐
│   EXPRESS.JS API    │              │    WEBSOCKET SERVER       │
│   (Node.js)         │              │    (Socket.IO)            │
└────┬───────────────┬┘              └───────────┬──────────────┘
     │               │                           │
     │ HTTP Routes   │ Real-time Events         │ Real-time
     │               │                           │ Updates
┌────▼───────────────▼──────────────────────────▼─────────────┐
│                    SERVICE LAYER                            │
├───────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐
│  │  Space Service  │  │  QR Service     │  │  Analytics   │
│  │  • CRUD         │  │  • Generate     │  │  Service     │
│  │  • Validation   │  │  • Verification │  │  • Aggregate │
│  └─────────────────┘  └─────────────────┘  └──────────────┘
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐
│  │  Occupancy Svc  │  │  User Service   │  │  Auth Svc    │
│  │  • Check-in/out │  │  • Validation   │  │  • JWT       │
│  │  • Real-time    │  │  • Management   │  │  • Session   │
│  └─────────────────┘  └─────────────────┘  └──────────────┘
└────┬──────────────────────────────────────────┬────────────┘
     │                                          │
     │  Database Queries   Cache Queries       │
┌────▼──────────────────────────────────────────▼──────────┐
│                  DATA PERSISTENCE LAYER                  │
├──────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌────────────────────────────────┐
│  │   PostgreSQL     │  │        Redis Cache             │
│  │   (Persistent)   │  │  • Session Cache               │
│  │  • Users         │  │  • Occupancy Cache             │
│  │  • Spaces        │  │  • Analytics Cache             │
│  │  • QR Codes      │  │  • Real-time Counters          │
│  │  • Records       │  └────────────────────────────────┘
│  │  • Analytics     │
│  └──────────────────┘
└──────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Client Layer

#### Web Dashboard (React)
- **Purpose**: Real-time occupancy visualization for staff and librarians
- **Features**:
  - Live occupancy heatmap
  - Space details and capacity charts
  - Admin controls for space management
  - Analytics dashboard
  - QR code management
- **Libraries**: React, Redux, Socket.IO client, Chart.js

#### Mobile App (React Native)
- **Purpose**: User-facing QR code scanner for check-in/check-out
- **Features**:
  - QR code scanner using device camera
  - Check-in/check-out functionality
  - Personal occupancy history
  - Space recommendations
- **Libraries**: React Native, Camera, Socket.IO

#### Admin Portal
- **Purpose**: Administrative management interface
- **Features**:
  - User management
  - Space and zone creation/editing
  - QR code generation and distribution
  - Report generation
  - System settings

---

### 2. API Gateway Layer

Handles incoming requests before routing to services.

**Responsibilities**:
- Request validation
- Authentication (JWT verification)
- Rate limiting
- CORS configuration
- Request/response compression
- Load balancing
- Error handling middleware

---

### 3. API Server (Express.js)

#### Controllers Layer
```
UserController
├── register()
├── login()
├── getProfile()
└── updateProfile()

SpaceController
├── createSpace()
├── getSpaces()
├── getSpaceById()
├── updateSpace()
└── deleteSpace()

QRCodeController
├── generateQRCode()
├── getQRCode()
├── listQRCodes()
└── revokeQRCode()

OccupancyController
├── checkIn()
├── checkOut()
├── getCurrentOccupancy()
├── getHistory()
└── getActiveUsers()

AnalyticsController
├── getSpaceAnalytics()
├── getDashboardSummary()
├── generateReport()
└── exportData()
```

#### Routes Structure
```
/api/auth
  POST /register
  POST /login
  POST /refresh-token

/api/spaces
  GET /
  POST /
  GET /:id
  PUT /:id
  DELETE /:id

/api/qrcodes
  POST /
  GET /:hash
  GET /space/:spaceId
  DELETE /:id

/api/checkins
  POST /
  GET /active
  POST /checkout

/api/occupancy
  GET /:spaceId
  GET /:spaceId/history
  GET /:spaceId/current

/api/analytics
  GET /:spaceId
  GET /dashboard/summary
  POST /export
```

---

### 4. Service Layer

#### Authentication Service
- User registration and login
- JWT token generation and validation
- Password hashing (bcrypt)
- Session management

#### Space Service
- CRUD operations for library spaces
- Capacity validation
- Space filtering and search
- Soft deletion support

#### QR Code Service
- QR code generation with unique encoding
- QR code hash generation for fast lookup
- Bulk generation support
- QR code activation/deactivation

#### Occupancy Service
- Real-time check-in/check-out processing
- Occupancy tracking and calculation
- Capacity enforcement
- History logging

#### Analytics Service
- Aggregation of occupancy data
- Peak hour calculation
- Usage pattern analysis
- Report generation

#### Real-time Service (WebSocket)
- Socket.IO event management
- Real-time occupancy updates
- User connection tracking
- Event broadcasting

---

### 5. Data Persistence Layer

#### PostgreSQL Database
Primary data store for persistent information:
- User authentication and profiles
- Space and zone definitions
- QR code records
- Occupancy history and transactions
- Audit logs

**Key Tables**:
- `users` - User accounts and roles
- `spaces` - Library spaces definition
- `qr_codes` - QR code mapping
- `occupancy_records` - Check-in/check-out logs
- `analytics` - Aggregated data

#### Redis Cache
In-memory cache for performance optimization:
- Session tokens and user sessions
- Current occupancy counters
- Analytics cache
- Real-time data for fast access
- Rate limiting counters

---

## Data Flow

### Check-In Flow
```
1. User scans QR code with mobile app
   └─> QR scanner capture QR data
   
2. Mobile app sends check-in request to API
   └─> POST /api/checkins
   
3. API Server receives request
   └─> Validates JWT token
   └─> Verifies QR code hash
   └─> Validates space capacity
   
4. Service Layer processes check-in
   └─> Create occupancy record in DB
   └─> Update Redis occupancy cache
   └─> Log audit entry
   
5. WebSocket Server broadcasts update
   └─> Send occupancy:updated event to dashboard
   └─> Send user:checked_in event to all clients
   
6. Dashboard receives update
   └─> Update occupancy percentage
   └─> Update occupancy status
   └─> Refresh heatmap visualization
   
7. Response sent to mobile app
   └─> Return check-in confirmation
   └─> Display space details
```

### Check-Out Flow
```
1. User initiates check-out on mobile app
   └─> Send check-out request with occupancy_record_id
   
2. API validates and processes check-out
   └─> Verify occupancy record exists
   └─> Calculate duration
   └─> Marked as completed
   
3. Database updates
   └─> Set check_out_time
   └─> Update occupancy_status
   └─> Log audit entry
   
4. Cache invalidation
   └─> Decrement occupancy counter
   └─> Refresh cache
   
5. Real-time broadcasts
   └─> Occupancy:updated event
   └─> user:checked_out event
   
6. Analytics update
   └─> Schedule async analytics aggregation
   └─> Update hourly metrics
```

### Analytics Update Flow
```
1. Scheduled job (every hour)
   └─> Query occupancy_records for the hour
   └─> Calculate: peak, average, duration
   └─> Write to analytics table
   
2. Cache updates
   └─> Store analytics in Redis
   └─> Set TTL for cache expiration
   
3. Dashboard queries
   └─> Fetch from Redis cache if available
   └─> Fallback to database query
   └─> Display charts and reports
```

---

## Security Architecture

### Authentication & Authorization
```
Request → API Gateway → JWT Validation → RBAC Check → Service Layer
                            ↓
                      Token Signature Verify
                      Token Expiration Check
                      Token Blacklist Check
```

### Role-Based Access Control (RBAC)
- **Admin**: Full system access
- **Librarian**: Manage spaces, view analytics
- **Staff**: View occupancy, manage schedules
- **Student/User**: Check-in/check-out only

### Input Validation
- Request schema validation
- Data type checking
- SQL injection prevention
- XSS protection
- CSRF protection

### Data Protection
- Password hashing (bcrypt)
- Encrypted connections (HTTPS)
- Sensitive data logging prevention
- GDPR compliance (data retention policies)

---

## Scalability Considerations

### Horizontal Scaling
- Stateless API servers (can be replicated)
- Load balancer for request distribution
- Redis cluster for cache layer
- PostgreSQL read replicas for read scaling

### Caching Strategy
- Session tokens cached in Redis
- Occupancy data cached with TTL
- Analytics results cached
- QR code data cached

### Database Optimization
- Indexed columns for frequent queries
- Partitioning by date for large tables
- Views for complex queries
- Query optimization

### Performance Monitoring
- Response time tracking
- Database query profiling
- Cache hit rate monitoring
- Error rate tracking

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Load Balancer (Nginx)                      │
└────────────────┬──────────────────────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼──┐    ┌───▼──┐    ┌───▼──┐
│ API  │    │ API  │    │ API  │
│ #1   │    │ #2   │    │ #3   │
└───┬──┘    └───┬──┘    └───┬──┘
    │           │           │
    └───────────┼───────────┘
                │
         ┌──────┴──────┐
         │             │
    ┌────▼────┐   ┌───▼────┐
    │PostgreSQL   │ Redis  │
    │ Primary │   │ Cache  │
    └────┬────┘   └────────┘
         │
    ┌────▼──────┐
    │PostgreSQL │
    │ Replica   │
    └───────────┘
```

---

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Client | React, React Native | UI/UX |
| API | Express.js, Node.js | REST API & business logic |
| Real-time | Socket.IO | WebSocket events |
| Database | PostgreSQL | Persistent storage |
| Cache | Redis | Session & data caching |
| QR | qrcode.js | QR code generation |
| Auth | JWT, bcrypt | Authentication |
| Deploy | Docker, Docker Compose | Containerization |

