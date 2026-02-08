# 🔐 Secure Task Management API

A production-ready RESTful API demonstrating secure software engineering practices, built with Node.js, TypeScript, Express, and PostgreSQL. This project showcases authentication, authorization, and defense against common web vulnerabilities (OWASP Top 10).

## 🎯 Project Purpose

This project demonstrates:
- ✅ Secure authentication with JWT and refresh token rotation
- ✅ Role-based access control (RBAC)
- ✅ Input validation and sanitization
- ✅ SQL injection prevention via Prisma ORM
- ✅ Protection against IDOR (Insecure Direct Object References)
- ✅ Password hashing with Argon2id
- ✅ Rate limiting to prevent brute force attacks
- ✅ Comprehensive security testing
- ✅ Clean architecture with separation of concerns

## 🏗️ Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────────────────────────┐
│     Security Middleware Layer       │
│  ┌──────────────────────────────┐  │
│  │ • Helmet (Security Headers)   │  │
│  │ • Rate Limiting               │  │
│  │ • CORS                        │  │
│  └──────────────────────────────┘  │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│         Route Layer                 │
│  • /api/auth → Auth Routes          │
│  • /api/tasks → Task Routes         │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Middleware Layer               │
│  • Authentication (JWT)             │
│  • Authorization (RBAC)             │
│  • Input Validation (Zod)           │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Controller Layer               │
│  • Request Handling                 │
│  • Response Formatting              │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│       Service Layer                 │
│  • Business Logic                   │
│  • Authorization Checks             │
│  • Data Transformation              │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│       Data Layer (Prisma)           │
│  • Database Operations              │
│  • Query Building                   │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      PostgreSQL Database            │
└─────────────────────────────────────┘
```

## 🔒 Security Features

### Authentication & Authorization
- **Password Hashing**: Argon2id with 64 MiB memory cost, 3 iterations, parallelism factor of 4
- **JWT Implementation**:
    - Short-lived access tokens (15 minutes)
    - Long-lived refresh tokens (7 days)
- **Token Rotation**: Refresh tokens are invalidated after use (prevents replay attacks)
- **RBAC**: Role-based permissions (USER, ADMIN)

### Input Validation
- **Zod Schema Validation**: Type-safe request validation on all endpoints
- **Password Requirements**: Minimum 8 characters with uppercase, lowercase, number, and special character
- **SQL Injection Prevention**: Prisma ORM with parameterized queries

### Rate Limiting
- **Global**: 100 requests per 15 minutes per IP
- **Authentication**: 5 failed attempts per 15 minutes (successful requests don't count)

### Error Handling
- No stack trace leakage in production
- Generic error messages for security-sensitive operations
- Structured logging for debugging

## 🐛 Vulnerabilities Demonstrated & Fixed

### 1. Insecure Direct Object Reference (IDOR)
**Vulnerability**: API endpoints that access resources without verifying ownership allow users to access other users' data by manipulating IDs.

**Example Attack**:
```bash
# User A creates a task, gets ID: abc-123
# User B can access User A's task
curl -H "Authorization: Bearer <user-b-token>" \
  http://localhost:3000/api/tasks/abc-123
```

**Fix**: Authorization checks in service layer
```typescript
// Verify ownership before returning data
if (task.userId !== userId) {
  throw new ForbiddenError('Not authorized to access this task');
}
```

**Test**: `tests/integration/security.integration.test.ts:15`

### 2. SQL Injection
**Vulnerability**: Raw SQL queries with string concatenation allow attackers to execute arbitrary SQL.

**Example Attack**:
```javascript
// Vulnerable code (NOT in this project)
const query = `SELECT * FROM tasks WHERE userId = '${userId}' AND title LIKE '%${searchTerm}%'`;
// Attack: searchTerm = "' OR '1'='1' --"
// Result: Returns all tasks from all users
```

**Fix**: Prisma ORM with parameterized queries
```typescript
// Prisma automatically parameterizes queries
return prisma.task.findMany({
  where: {
    userId,
    title: { contains: searchTerm, mode: 'insensitive' }
  }
});
```

**Test**: `tests/integration/security.integration.test.ts:85`

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/refresh` | Refresh access token | No |
| POST | `/api/auth/logout` | Logout user | No |

### Tasks

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | `/api/tasks` | Create task | Yes | USER, ADMIN |
| GET | `/api/tasks` | Get user's tasks | Yes | USER, ADMIN |
| GET | `/api/tasks/:id` | Get task by ID | Yes | USER, ADMIN |
| PATCH | `/api/tasks/:id` | Update task | Yes | USER, ADMIN |
| DELETE | `/api/tasks/:id` | Delete task | Yes | USER, ADMIN |
| GET | `/api/tasks/admin/all` | Get all tasks | Yes | ADMIN |

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd secure-task-management-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` and configure:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/secure_task_db"
JWT_ACCESS_SECRET=<generate-random-secret>
JWT_REFRESH_SECRET=<generate-random-secret>
```

Generate secure secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

4. **Set up the database**
```bash
# Create database
createdb secure_task_db

# Run migrations
npx prisma migrate dev

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

5. **Run the server**
```bash
# Development mode with auto-reload
npm run dev

# Production build
npm run build
npm start
```

The server will start on `http://localhost:3000`

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:security

# Watch mode
npm run test:watch
```

### Test Coverage
- Authentication flows (register, login, refresh, logout)
- Task CRUD operations
- IDOR prevention
- SQL injection prevention
- Rate limiting
- Input validation
- RBAC enforcement

## 📊 Tech Stack

| Category | Technology | Why? |
|----------|-----------|------|
| Runtime | Node.js 20 | LTS version, modern features |
| Language | TypeScript | Type safety, better DX |
| Framework | Express.js | Industry standard, well-understood |
| Database | PostgreSQL | ACID compliance, reliability |
| ORM | Prisma | Type-safe, prevents SQL injection |
| Authentication | JWT (jsonwebtoken) | Stateless, scalable |
| Validation | Zod | Type-safe schema validation |
| Password Hashing | Argon2 | Winner of Password Hashing Competition |
| Testing | Jest + Supertest | Comprehensive testing framework |
| Security | Helmet, express-rate-limit | Production-grade security |
| Logging | Winston | Structured, configurable logging |

## 📁 Project Structure

```
secure-task-management-api/
├── src/
│   ├── config/           # Configuration (env, database)
│   ├── middleware/       # Express middleware (auth, validation, errors)
│   ├── modules/          # Feature modules
│   │   ├── auth/         # Authentication logic
│   │   └── tasks/        # Task management logic
│   ├── utils/            # Utilities (crypto, JWT, logger, errors)
│   ├── types/            # TypeScript type definitions
│   ├── app.ts            # Express app setup
│   └── server.ts         # Server entry point
├── tests/
│   ├── integration/      # Integration tests
│   └── setup.ts          # Test configuration
├── prisma/
│   └── schema.prisma     # Database schema
└── docs/                 # Documentation
```

## 🎓 Key Interview Talking Points

### 1. Why Argon2 over bcrypt?
"Argon2id combines the best of Argon2i (side-channel resistance) and Argon2d (GPU resistance). It won the Password Hashing Competition in 2015 and is recommended by OWASP. I configured it with 64 MiB memory cost to resist rainbow tables while maintaining reasonable performance."

### 2. Token Rotation Strategy
"I implemented refresh token rotation to prevent token replay attacks. When a refresh token is used, it's immediately invalidated and a new pair is issued. This means if an attacker steals a refresh token, it's only valid for one use, significantly reducing the attack window."

### 3. IDOR Prevention
"I prevent IDOR by implementing authorization checks at the service layer, not just authentication at the route level. Every data access verifies the requesting user owns or has permission to access that resource. This is tested with specific security integration tests."

### 4. Why Prisma for Security?
"Prisma uses parameterized queries under the hood, which eliminates SQL injection by design. The type-safe API also prevents common mistakes like missing WHERE clauses or improper escaping."

### 5. Defense in Depth
"I implement multiple layers: input validation with Zod at the edge, business logic validation in services, database constraints in Prisma schema, and runtime monitoring with structured logging. If one layer fails, others provide backup protection."

### 6. Testing Strategy
"I write integration tests that verify security controls work end-to-end. For example, the IDOR tests create two users, have User A create a resource, then verify User B cannot access it. This tests the actual security behavior, not just code coverage."

## 🔗 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

## 📝 License

MIT

## 👤 Author

Created as a demonstration of secure software engineering practices for technical interviews.
