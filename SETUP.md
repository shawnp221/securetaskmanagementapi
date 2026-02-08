# Quick Start Guide

## Prerequisites

Before you begin, ensure you have:
- **Node.js 20+** installed ([Download](https://nodejs.org/))
- **PostgreSQL 14+** installed ([Download](https://www.postgresql.org/download/))
- **Git** (optional, for version control)

## Installation Steps

### 1. Project Setup

```bash
# Navigate to your project directory
cd ~/WebstormProjects/securetaskmanagementapi

# Verify all files are in place
ls -la

# Install dependencies
npm install
```

### 2. PostgreSQL Database Setup

**Option A: Using psql command line**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE secure_task_db;

# Create user (optional, for better security)
CREATE USER taskapi_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE secure_task_db TO taskapi_user;

# Exit psql
\q
```

**Option B: Using pgAdmin or other GUI**
- Open your PostgreSQL GUI tool
- Create a new database named `secure_task_db`

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.example .env
```

**Edit `.env` file**:
```env
NODE_ENV=development
PORT=3000

# Update with your PostgreSQL credentials
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/secure_task_db?schema=public"

# Generate secure secrets (see below)
JWT_ACCESS_SECRET=<your-generated-secret-here>
JWT_REFRESH_SECRET=<your-generated-secret-here>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

**Generate JWT Secrets** (IMPORTANT):
```bash
# Generate access token secret
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"

# Generate refresh token secret
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated values into your `.env` file.

### 4. Database Migration

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Expected output:
# ✔ Generated Prisma Client
# ✔ Database migration successful
```

**Verify migration**:
```bash
# Open Prisma Studio to view database
npx prisma studio
```

This will open a browser at `http://localhost:5555` where you can see your database tables.

### 5. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Expected output:
# ✅ Database connected successfully
# 🚀 Server running on port 3000
# 📝 Environment: development
# 🔗 Health check: http://localhost:3000/health
```

### 6. Verify Installation

**Test health endpoint**:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-02-07T12:00:00.000Z"
}
```

**Test API flow**:
```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Save the accessToken from the response

# 2. Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "My First Task",
    "description": "Testing the API"
  }'

# 3. Get all tasks
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Running Tests

```bash
# Install test dependencies (if not already installed)
npm install

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test suites
npm run test:integration
npm run test:security

# Watch mode for development
npm run test:watch
```

**Expected test output**:
```
PASS tests/integration/auth.integration.test.ts
PASS tests/integration/tasks.integration.test.ts
PASS tests/integration/security.integration.test.ts

Test Suites: 3 passed, 3 total
Tests:       45 passed, 45 total
```

## Common Issues & Solutions

### Issue: "DATABASE_URL is required"

**Solution**: Make sure you have copied `.env.example` to `.env` and filled in all required values.

### Issue: "Cannot connect to database"

**Solutions**:
1. Verify PostgreSQL is running:
   ```bash
   # On macOS/Linux
   sudo systemctl status postgresql
   
   # On Windows (in Services)
   # Check if PostgreSQL service is running
   ```

2. Check connection string format:
   ```
   postgresql://USER:PASSWORD@HOST:PORT/DATABASE
   ```

3. Test connection:
   ```bash
   psql -U postgres -d secure_task_db -h localhost
   ```

### Issue: "Prisma Client not generated"

**Solution**:
```bash
npx prisma generate
```

### Issue: Port 3000 already in use

**Solution**: Change the PORT in `.env`:
```env
PORT=3001
```

### Issue: JWT token errors

**Solution**: Make sure JWT secrets are at least 32 characters long. Regenerate using:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Development Workflow

### Making Changes

1. **Code Changes**: Edit files in `src/`
2. **Auto Reload**: Server automatically restarts (in dev mode)
3. **Database Changes**:
   ```bash
   # Edit prisma/schema.prisma
   npx prisma migrate dev --name your_migration_name
   ```

### Creating Admin User

Admin users must be created directly in the database:

```bash
# Option 1: Using Prisma Studio
npx prisma studio
# Navigate to User table, create user, set role to ADMIN

# Option 2: Using psql
psql -U postgres -d secure_task_db
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

## Production Deployment

### Build for Production

```bash
# Build TypeScript
npm run build

# Output will be in dist/ directory
```

### Environment Variables for Production

Update `.env` for production:
```env
NODE_ENV=production
DATABASE_URL=<production-database-url>
JWT_ACCESS_SECRET=<strong-secret>
JWT_REFRESH_SECRET=<strong-secret>
LOG_LEVEL=warn
```

### Run in Production

```bash
npm start
```

### Using Process Manager (PM2)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start dist/server.js --name secure-task-api

# Monitor
pm2 monit

# View logs
pm2 logs secure-task-api

# Restart
pm2 restart secure-task-api
```

## Next Steps

- ✅ Read [API Documentation](./docs/API.md)
- ✅ Review [Threat Model](./docs/THREAT_MODEL.md)
- ✅ Study [Security Fixes](./docs/SECURITY_FIXES.md)
- ✅ Explore the codebase
- ✅ Write additional tests
- ✅ Add new features following security best practices

## Getting Help

- Check the [README](./README.md) for architecture overview
- Review test files for usage examples
- Read inline code comments for detailed explanations

## Useful Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm test                 # Run tests
npm run test:watch       # Watch mode

# Database
npx prisma studio        # Visual database editor
npx prisma migrate dev   # Create migration
npx prisma migrate reset # Reset database

# Production
npm run build            # Build TypeScript
npm start                # Start production server

# Code Quality
npm run lint             # Run ESLint (if configured)
npm run format           # Format with Prettier (if configured)
```

Happy coding! 🚀
