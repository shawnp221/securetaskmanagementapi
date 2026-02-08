# Threat Model

## Overview

This document outlines the threat modeling process for the Secure Task Management API, identifying assets, threats, and mitigations following the STRIDE methodology.

## Assets

### 1. User Credentials
- **Description**: User passwords, access tokens, refresh tokens
- **Value**: High - Compromise allows account takeover
- **Storage**:
    - Passwords: Argon2id hashed in PostgreSQL
    - Tokens: JWT (access), Database (refresh)

### 2. Task Data
- **Description**: User's personal tasks and associated information
- **Value**: Medium - Contains potentially sensitive user information
- **Storage**: PostgreSQL database with user ownership

### 3. User Accounts
- **Description**: User profile information (email, name, role)
- **Value**: Medium - PII that must be protected
- **Storage**: PostgreSQL database

### 4. API Availability
- **Description**: Ability to access and use the API
- **Value**: High - Service unavailability impacts all users
- **Dependency**: Server uptime, database availability

## Attack Surface

### 1. Authentication Endpoints
- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/refresh`
- `/api/auth/logout`

**Exposure**: Public, accessible without authentication

### 2. Task Management Endpoints
- `/api/tasks` (all methods)
- `/api/tasks/:id` (all methods)
- `/api/tasks/admin/all`

**Exposure**: Protected, requires valid JWT

### 3. Database Layer
- PostgreSQL instance
- Prisma ORM queries

**Exposure**: Internal, no direct external access

### 4. Application Server
- Express.js application
- Port 3000 (configurable)

**Exposure**: Network accessible

## Trust Boundaries

```
┌─────────────────────────────────────────────┐
│          UNTRUSTED ZONE                     │
│  • User browsers/clients                    │
│  • Public internet                          │
└──────────────────┬──────────────────────────┘
                   │ HTTPS
                   ▼
┌─────────────────────────────────────────────┐
│     SEMI-TRUSTED ZONE (DMZ)                 │
│  • Express API Server                       │
│  • Input validation                         │
│  • Authentication/Authorization             │
└──────────────────┬──────────────────────────┘
                   │ Internal Network
                   ▼
┌─────────────────────────────────────────────┐
│         TRUSTED ZONE                        │
│  • PostgreSQL Database                      │
│  • Hashed passwords                         │
│  • Sensitive data                           │
└─────────────────────────────────────────────┘
```

## STRIDE Analysis

### Spoofing Identity

**Threats**:

1. **T1.1**: Attacker attempts to impersonate legitimate user
    - **Severity**: High
    - **Likelihood**: Medium
    - **Mitigation**:
        - JWT-based authentication
        - Short-lived access tokens (15 min)
        - Refresh token rotation
        - Argon2id password hashing

2. **T1.2**: Session token theft via XSS/MITM
    - **Severity**: High
    - **Likelihood**: Low
    - **Mitigation**:
        - HTTPS only (production)
        - Helmet security headers
        - Short token expiry
        - Token validation on each request

### Tampering with Data

**Threats**:

1. **T2.1**: SQL Injection attacks
    - **Severity**: Critical
    - **Likelihood**: Low
    - **Mitigation**:
        - Prisma ORM (parameterized queries)
        - No raw SQL queries
        - Input validation with Zod
    - **Test**: `tests/integration/security.integration.test.ts:85`

2. **T2.2**: Unauthorized modification of other users' tasks (IDOR)
    - **Severity**: High
    - **Likelihood**: Medium
    - **Mitigation**:
        - Ownership verification in service layer
        - Authorization checks before all write operations
        - UUID-based IDs (not sequential)
    - **Test**: `tests/integration/security.integration.test.ts:15`

3. **T2.3**: Request body manipulation
    - **Severity**: Medium
    - **Likelihood**: Medium
    - **Mitigation**:
        - Zod schema validation
        - Explicit field selection (no mass assignment)
        - Type-safe TypeScript

### Repudiation

**Threats**:

1. **T3.1**: User denies performing an action
    - **Severity**: Low
    - **Likelihood**: Low
    - **Mitigation**:
        - Audit logs with user ID, action, timestamp
        - IP address and user agent logging
        - Structured logging with Winston

### Information Disclosure

**Threats**:

1. **T4.1**: Password exposure
    - **Severity**: Critical
    - **Likelihood**: Low
    - **Mitigation**:
        - Argon2id hashing (never store plaintext)
        - Passwords never returned in API responses
        - Secure password requirements enforced
    - **Test**: `tests/integration/security.integration.test.ts:270`

2. **T4.2**: Sensitive data in error messages
    - **Severity**: Medium
    - **Likelihood**: Medium
    - **Mitigation**:
        - Generic error messages in production
        - No stack traces exposed
        - Centralized error handling

3. **T4.3**: Unauthorized access to other users' data (IDOR)
    - **Severity**: High
    - **Likelihood**: Medium
    - **Mitigation**:
        - Authorization checks on all read operations
        - Consistent 403 responses (don't leak existence)
    - **Test**: `tests/integration/security.integration.test.ts:15`

4. **T4.4**: JWT secret exposure
    - **Severity**: Critical
    - **Likelihood**: Low
    - **Mitigation**:
        - Environment variables for secrets
        - Minimum 32-character secrets enforced
        - Never committed to version control
        - Different secrets for access/refresh tokens

### Denial of Service

**Threats**:

1. **T5.1**: Brute force authentication attacks
    - **Severity**: Medium
    - **Likelihood**: High
    - **Mitigation**:
        - Rate limiting on auth endpoints (5 attempts/15 min)
        - Failed login attempts don't count successful ones
        - Account lockout not implemented (prevents DoS)
    - **Test**: `tests/integration/security.integration.test.ts:245`

2. **T5.2**: API endpoint flooding
    - **Severity**: Medium
    - **Likelihood**: Medium
    - **Mitigation**:
        - Global rate limiting (100 req/15 min per IP)
        - Request size limits (10 MB)
        - Database connection pooling

3. **T5.3**: Resource exhaustion via large payloads
    - **Severity**: Low
    - **Likelihood**: Low
    - **Mitigation**:
        - Request body size limits
        - Field length validation (title: 200 chars, description: 2000 chars)
        - Query result pagination (future enhancement)

### Elevation of Privilege

**Threats**:

1. **T6.1**: Regular user accessing admin endpoints
    - **Severity**: High
    - **Likelihood**: Low
    - **Mitigation**:
        - Role-based access control (RBAC)
        - Middleware enforces role requirements
        - Role stored in JWT and validated
    - **Test**: `tests/integration/security.integration.test.ts:195`

2. **T6.2**: Privilege escalation via token manipulation
    - **Severity**: High
    - **Likelihood**: Very Low
    - **Mitigation**:
        - JWT signed with strong secret
        - Token signature validation
        - Role cannot be modified client-side

## OWASP Top 10 Coverage

### A01:2021 - Broken Access Control
**Threats**: T2.2, T4.3, T6.1
**Status**: ✅ Mitigated
- Authorization checks at service layer
- RBAC middleware
- Ownership verification

### A02:2021 - Cryptographic Failures
**Threats**: T4.1, T4.4
**Status**: ✅ Mitigated
- Argon2id for password hashing
- HTTPS in production
- Secure JWT secrets

### A03:2021 - Injection
**Threats**: T2.1
**Status**: ✅ Mitigated
- Prisma ORM (parameterized queries)
- Zod input validation
- No raw SQL

### A04:2021 - Insecure Design
**Status**: ✅ Addressed
- Threat modeling performed
- Security controls designed in
- Defense in depth architecture

### A05:2021 - Security Misconfiguration
**Status**: ✅ Mitigated
- Helmet security headers
- Environment-based configuration
- Secure defaults
- Error messages sanitized

### A06:2021 - Vulnerable and Outdated Components
**Status**: ✅ Monitored
- Dependencies regularly updated
- Using LTS versions
- No known vulnerabilities

### A07:2021 - Identification and Authentication Failures
**Threats**: T1.1, T1.2, T5.1
**Status**: ✅ Mitigated
- Strong password requirements
- JWT with short expiry
- Refresh token rotation
- Rate limiting on auth

### A08:2021 - Software and Data Integrity Failures
**Status**: ✅ Addressed
- Input validation
- No deserialization of untrusted data
- JWT signature verification

### A09:2021 - Security Logging and Monitoring Failures
**Threats**: T3.1
**Status**: ✅ Implemented
- Winston structured logging
- Audit logs for sensitive operations
- Error tracking

### A10:2021 - Server-Side Request Forgery (SSRF)
**Status**: ✅ Not Applicable
- No external URL fetching
- No user-controlled URLs

## Residual Risks

### 1. Account Enumeration
**Risk**: Attacker can determine if email exists by observing response times
**Severity**: Low
**Mitigation**: Considered acceptable for this application

### 2. Token Storage in Client
**Risk**: XSS could steal tokens from localStorage/sessionStorage
**Severity**: Medium
**Mitigation**:
- Client-side responsibility
- Short token expiry limits exposure
- Consider httpOnly cookies (future enhancement)

### 3. Database Compromise
**Risk**: If database is compromised, hashed passwords could be cracked
**Severity**: High (Impact) / Very Low (Likelihood)
**Mitigation**:
- Argon2id makes cracking expensive
- Database access controls
- Network segmentation

### 4. DDoS Attacks
**Risk**: Sophisticated DDoS could overwhelm rate limiting
**Severity**: Medium
**Mitigation**: Requires infrastructure-level protection (WAF, CDN)

## Assumptions

1. **HTTPS in Production**: All production traffic uses HTTPS
2. **Secure Database**: Database is properly secured and access-controlled
3. **Trusted Infrastructure**: Hosting environment is secure
4. **Client Responsibility**: Clients properly protect tokens
5. **Network Security**: Internal network is secured

## Security Testing Checklist

- [x] IDOR prevention tested
- [x] SQL injection prevention tested
- [x] Authentication flow tested
- [x] Authorization (RBAC) tested
- [x] Rate limiting tested
- [x] Input validation tested
- [x] Password hashing verified
- [x] Error handling verified
- [x] Token rotation verified

## Review Schedule

This threat model should be reviewed:
- Quarterly
- When new features are added
- After security incidents
- When attack patterns evolve
