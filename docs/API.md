# API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication
All endpoints (except login/register) require JWT token in header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "student"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "student"
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "student"
  }
}
```

---

## Spaces Endpoints

### Create Space (Admin/Librarian)
```http
POST /spaces
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Study Desk 101",
  "description": "Individual study desk",
  "location": "Floor 2, Section A",
  "floor_number": 2,
  "capacity": 1,
  "space_type": "desk"
}
```

**Response (201):**
```json
{
  "success": true,
  "space": {
    "id": 1,
    "name": "Study Desk 101",
    "description": "Individual study desk",
    "location": "Floor 2, Section A",
    "floor_number": 2,
    "capacity": 1,
    "space_type": "desk",
    "is_active": true,
    "created_at": "2026-08-21T10:30:00Z"
  }
}
```

### Get All Spaces with Current Occupancy
```http
GET /spaces
Authorization: Bearer <token>
```

**Query Parameters:**
- `floor` (optional): Filter by floor number
- `space_type` (optional): Filter by type (desk, room, area, study_pod)
- `status` (optional): Filter by status (available, occupied, full)

**Response (200):**
```json
{
  "success": true,
  "total": 10,
  "spaces": [
    {
      "id": 1,
      "name": "Study Desk 101",
      "location": "Floor 2, Section A",
      "capacity": 1,
      "space_type": "desk",
      "current_occupants": 0,
      "occupancy_percentage": 0,
      "status": "Available",
      "is_active": true
    },
    {
      "id": 2,
      "name": "Study Room 201",
      "location": "Floor 2, Section B",
      "capacity": 6,
      "space_type": "room",
      "current_occupants": 4,
      "occupancy_percentage": 67,
      "status": "Occupied"
    }
  ]
}
```

### Get Space Details
```http
GET /spaces/:spaceId
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "space": {
    "id": 1,
    "name": "Study Desk 101",
    "description": "Individual study desk",
    "location": "Floor 2, Section A",
    "floor_number": 2,
    "capacity": 1,
    "space_type": "desk",
    "is_active": true,
    "created_by": 5,
    "created_at": "2026-08-21T10:30:00Z",
    "updated_at": "2026-08-21T10:30:00Z"
  }
}
```

### Update Space
```http
PUT /spaces/:spaceId
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Study Desk 101-A",
  "capacity": 1,
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Space updated successfully",
  "space": { ... }
}
```

### Delete Space
```http
DELETE /spaces/:spaceId
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Space deleted successfully"
}
```

---

## QR Code Endpoints

### Generate QR Code for Space
```http
POST /qrcodes
Content-Type: application/json
Authorization: Bearer <token>

{
  "space_id": 1,
  "quantity": 1
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "QR code generated successfully",
  "qr_codes": [
    {
      "id": 1,
      "space_id": 1,
      "qr_hash": "abc123def456",
      "qr_url": "data:image/png;base64,iVBORw0KGgoAAAANS...",
      "is_active": true,
      "generated_at": "2026-08-21T10:30:00Z"
    }
  ]
}
```

### Get QR Code by Hash
```http
GET /qrcodes/:qrHash
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "qr_code": {
    "id": 1,
    "space_id": 1,
    "qr_hash": "abc123def456",
    "space": {
      "id": 1,
      "name": "Study Desk 101",
      "location": "Floor 2, Section A"
    }
  }
}
```

### List QR Codes for Space
```http
GET /spaces/:spaceId/qrcodes
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "total": 2,
  "qr_codes": [ ... ]
}
```

---

## Check-In/Check-Out Endpoints

### Check-In to Space
```http
POST /checkins
Content-Type: application/json
Authorization: Bearer <token>

{
  "qr_hash": "abc123def456"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Check-in successful",
  "occupancy_record": {
    "id": 1,
    "space_id": 1,
    "user_id": 10,
    "check_in_time": "2026-08-21T10:30:00Z",
    "occupancy_status": "active",
    "space": {
      "id": 1,
      "name": "Study Desk 101",
      "capacity": 1,
      "current_occupants": 1
    }
  }
}
```

### Check-Out from Space
```http
POST /checkouts
Content-Type: application/json
Authorization: Bearer <token>

{
  "occupancy_record_id": 1
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Check-out successful",
  "occupancy_record": {
    "id": 1,
    "space_id": 1,
    "user_id": 10,
    "check_in_time": "2026-08-21T10:30:00Z",
    "check_out_time": "2026-08-21T11:30:00Z",
    "duration_minutes": 60,
    "occupancy_status": "completed"
  }
}
```

### Get Active Check-In
```http
GET /checkins/active
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "occupancy_records": [
    {
      "id": 1,
      "space_id": 1,
      "space": { "id": 1, "name": "Study Desk 101" },
      "check_in_time": "2026-08-21T10:30:00Z"
    }
  ]
}
```

---

## Occupancy Endpoints

### Get Current Occupancy of Space
```http
GET /occupancy/:spaceId
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "occupancy": {
    "space_id": 1,
    "space_name": "Study Desk 101",
    "current_occupants": 1,
    "capacity": 1,
    "occupancy_percentage": 100,
    "status": "Full",
    "active_users": [
      {
        "user_id": 10,
        "first_name": "John",
        "last_name": "Doe",
        "check_in_time": "2026-08-21T10:30:00Z"
      }
    ]
  }
}
```

### Get Occupancy History
```http
GET /occupancy/:spaceId/history
Authorization: Bearer <token>
```

**Query Parameters:**
- `from_date` (required): Start date (YYYY-MM-DD)
- `to_date` (required): End date (YYYY-MM-DD)
- `limit` (optional): Number of records (default: 50)

**Response (200):**
```json
{
  "success": true,
  "total": 100,
  "history": [
    {
      "id": 1,
      "user": "John Doe",
      "check_in_time": "2026-08-21T10:30:00Z",
      "check_out_time": "2026-08-21T11:30:00Z",
      "duration_minutes": 60
    }
  ]
}
```

---

## Analytics Endpoints

### Get Space Analytics
```http
GET /analytics/:spaceId
Authorization: Bearer <token>
```

**Query Parameters:**
- `period` (optional): daily, weekly, monthly (default: daily)
- `from_date` (optional): Start date (YYYY-MM-DD)
- `to_date` (optional): End date (YYYY-MM-DD)

**Response (200):**
```json
{
  "success": true,
  "analytics": [
    {
      "date": "2026-08-21",
      "hour": 10,
      "total_checkins": 5,
      "total_checkouts": 3,
      "peak_occupancy": 1,
      "average_occupancy": 0.5,
      "average_duration_minutes": 45
    }
  ]
}
```

### Get Dashboard Analytics
```http
GET /analytics/dashboard/summary
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "summary": {
    "total_spaces": 50,
    "total_occupancy": 35,
    "overall_occupancy_percentage": 70,
    "available_spaces": 15,
    "full_spaces": 10,
    "peak_hour": 14,
    "total_checkins_today": 150
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Invalid input",
  "details": "Space capacity must be greater than 0"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Invalid or missing token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Forbidden",
  "message": "You do not have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Not found",
  "message": "Space with ID 999 not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**:
  - `X-RateLimit-Limit`: 100
  - `X-RateLimit-Remaining`: 95
  - `X-RateLimit-Reset`: 1629552000

---

## WebSocket Events

Real-time occupancy updates via Socket.IO:

### Connect
```javascript
socket.on('connect', () => {
  socket.emit('subscribe', { space_id: 1 });
});
```

### Occupancy Updated
```javascript
socket.on('occupancy:updated', (data) => {
  // {
  //   space_id: 1,
  //   current_occupants: 1,
  //   occupancy_percentage: 100,
  //   status: 'Full'
  // }
});
```

### User Checked In
```javascript
socket.on('user:checked_in', (data) => {
  // {
  //   space_id: 1,
  //   user: { id: 10, first_name: 'John', last_name: 'Doe' },
  //   check_in_time: '2026-08-21T10:30:00Z'
  // }
});
```

### User Checked Out
```javascript
socket.on('user:checked_out', (data) => {
  // {
  //   space_id: 1,
  //   user: { id: 10, first_name: 'John', last_name: 'Doe' },
  //   duration_minutes: 60
  // }
});
```
