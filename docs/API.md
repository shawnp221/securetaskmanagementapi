# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints

### Register User
Create a new user account.

**Endpoint**: `POST /auth/register`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Password Requirements**:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

**Success Response** (201):
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER",
      "isActive": true,
      "createdAt": "2026-02-07T12:00:00.000Z",
      "updatedAt": "2026-02-07T12:00:00.000Z"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input data
- `409 Conflict`: Email already registered
- `429 Too Many Requests`: Rate limit exceeded

---

### Login
Authenticate user and receive tokens.

**Endpoint**: `POST /auth/login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "USER",
      "isActive": true,
      "createdAt": "2026-02-07T12:00:00.000Z",
      "updatedAt": "2026-02-07T12:00:00.000Z"
    },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid credentials
- `429 Too Many Requests`: Too many failed login attempts

---

### Refresh Token
Get a new access token using refresh token.

**Endpoint**: `POST /auth/refresh`

**Request Body**:
```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}
```

**Notes**:
- Old refresh token is invalidated (token rotation)
- New refresh token must be used for subsequent refreshes

**Error Responses**:
- `401 Unauthorized`: Invalid or expired refresh token

---

### Logout
Invalidate refresh token.

**Endpoint**: `POST /auth/logout`

**Request Body**:
```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Success Response** (200):
```json
{
  "status": "success",
  "message": "Logged out successfully"
}
```

---

## Task Endpoints

### Create Task
Create a new task for the authenticated user.

**Endpoint**: `POST /tasks`

**Authentication**: Required

**Request Body**:
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive API docs",
  "status": "TODO",
  "priority": 2,
  "dueDate": "2026-12-31T23:59:59.000Z"
}
```

**Fields**:
- `title` (required): 1-200 characters
- `description` (optional): Up to 2000 characters
- `status` (optional): `TODO`, `IN_PROGRESS`, or `DONE` (default: `TODO`)
- `priority` (optional): 0-5 (default: 0)
- `dueDate` (optional): ISO 8601 datetime string

**Success Response** (201):
```json
{
  "status": "success",
  "data": {
    "task": {
      "id": "uuid",
      "title": "Complete project documentation",
      "description": "Write comprehensive API docs",
      "status": "TODO",
      "priority": 2,
      "dueDate": "2026-12-31T23:59:59.000Z",
      "userId": "uuid",
      "createdAt": "2026-02-07T12:00:00.000Z",
      "updatedAt": "2026-02-07T12:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input data
- `401 Unauthorized`: Missing or invalid token

---

### Get All Tasks
Retrieve all tasks for the authenticated user.

**Endpoint**: `GET /tasks`

**Authentication**: Required

**Query Parameters**:
- `search` (optional): Search tasks by title (case-insensitive)
- `status` (optional): Filter by status (`TODO`, `IN_PROGRESS`, `DONE`)

**Examples**:
```
GET /tasks
GET /tasks?status=TODO
GET /tasks?search=documentation
GET /tasks?status=IN_PROGRESS&search=project
```

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "Complete project documentation",
        "description": "Write comprehensive API docs",
        "status": "TODO",
        "priority": 2,
        "dueDate": "2026-12-31T23:59:59.000Z",
        "userId": "uuid",
        "createdAt": "2026-02-07T12:00:00.000Z",
        "updatedAt": "2026-02-07T12:00:00.000Z"
      }
    ],
    "count": 1
  }
}
```

---

### Get Task by ID
Retrieve a specific task.

**Endpoint**: `GET /tasks/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Task UUID

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "task": {
      "id": "uuid",
      "title": "Complete project documentation",
      "description": "Write comprehensive API docs",
      "status": "TODO",
      "priority": 2,
      "dueDate": "2026-12-31T23:59:59.000Z",
      "userId": "uuid",
      "createdAt": "2026-02-07T12:00:00.000Z",
      "updatedAt": "2026-02-07T12:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid task ID format
- `403 Forbidden`: Task belongs to another user
- `404 Not Found`: Task not found

---

### Update Task
Update an existing task.

**Endpoint**: `PATCH /tasks/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Task UUID

**Request Body** (all fields optional):
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "IN_PROGRESS",
  "priority": 3,
  "dueDate": "2026-12-31T23:59:59.000Z"
}
```

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "task": {
      "id": "uuid",
      "title": "Updated title",
      "description": "Updated description",
      "status": "IN_PROGRESS",
      "priority": 3,
      "dueDate": "2026-12-31T23:59:59.000Z",
      "userId": "uuid",
      "createdAt": "2026-02-07T12:00:00.000Z",
      "updatedAt": "2026-02-07T12:05:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: Invalid input data
- `403 Forbidden`: Task belongs to another user
- `404 Not Found`: Task not found

---

### Delete Task
Delete a task.

**Endpoint**: `DELETE /tasks/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Task UUID

**Success Response** (200):
```json
{
  "status": "success",
  "message": "Task deleted successfully"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid task ID format
- `403 Forbidden`: Task belongs to another user
- `404 Not Found`: Task not found

---

### Get All Tasks (Admin)
Retrieve all tasks from all users.

**Endpoint**: `GET /tasks/admin/all`

**Authentication**: Required

**Authorization**: Admin role only

**Success Response** (200):
```json
{
  "status": "success",
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "Task 1",
        "description": "Description",
        "status": "TODO",
        "priority": 1,
        "dueDate": null,
        "userId": "uuid",
        "createdAt": "2026-02-07T12:00:00.000Z",
        "updatedAt": "2026-02-07T12:00:00.000Z",
        "user": {
          "id": "uuid",
          "email": "user@example.com",
          "firstName": "John",
          "lastName": "Doe"
        }
      }
    ],
    "count": 1
  }
}
```

**Error Responses**:
- `403 Forbidden`: Insufficient permissions (not admin)

---

## Error Response Format

All error responses follow this format:

```json
{
  "status": "error",
  "message": "Error description"
}
```

Common HTTP status codes:
- `400 Bad Request`: Invalid input data
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

---

## Rate Limits

### Global Rate Limit
- **Window**: 15 minutes
- **Max Requests**: 100 per IP address

### Authentication Endpoints
- **Window**: 15 minutes
- **Max Failed Attempts**: 5 per IP address
- **Note**: Successful login attempts don't count toward limit

When rate limited, you'll receive a `429` status code:
```json
{
  "status": "error",
  "message": "Too many requests from this IP, please try again later"
}
```

---

## Security Headers

All responses include the following security headers (via Helmet):
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=15552000; includeSubDomains`

---

## Example Usage

### Complete Authentication Flow

```bash
# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Response includes accessToken and refreshToken

# 2. Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{
    "title": "My First Task",
    "description": "Task description",
    "status": "TODO"
  }'

# 3. Get all tasks
curl http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <accessToken>"

# 4. When access token expires, refresh it
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{ "refreshToken": "<refreshToken>" }'

# 5. Logout
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -d '{ "refreshToken": "<refreshToken>" }'
```
