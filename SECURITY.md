# Security Policy & Guidelines - Alumni Portal

## Overview
This document outlines the security architecture, policies, and procedures for the Alumni Portal (React + TypeScript Frontend, FastAPI Backend, MongoDB, Razorpay integration).

---

## 1. Authentication & Authorization

### JWT Token Strategy
- **Access Tokens**: Short-lived (15 minutes)
  - Stored in memory only (never localStorage)
  - Contains user ID, role, issue time
  - Used for all API requests via Bearer token

- **Refresh Tokens**: Long-lived (7 days)
  - Stored in httpOnly secure cookies (production only)
  - Rotated on every login
  - Bound to IP address + User-Agent for session hijacking prevention
  - Max 3 active refresh tokens per user (max 3 concurrent sessions)

### Sensitive Operations Requiring Re-authentication
Users must re-enter password for:
- Changing password
- Changing email address
- Deleting account
- Admin approval changes

### Token Management Endpoints
- `POST /api/auth/login` - Get access + refresh tokens
- `POST /api/auth/refresh` - Get new access token
- `POST /api/auth/logout` - Invalidate current token
- `POST /api/auth/logout-all` - Invalidate all user sessions
- `POST /api/auth/invalidate-token/{token_id}` - Admin invalidate specific token

---

## 2. Password & Account Security

### Password Requirements
- Minimum 8 characters
- At least 1 uppercase letter (A-Z)
- At least 1 number (0-9)
- At least 1 special character (!@#$%^&*...)

### Password Hashing
- bcrypt with 12 rounds (resistant to GPU attacks)
- All passwords hashed before storage
- Never store plaintext passwords

### Brute Force Protection
- Maximum 5 failed login attempts per 10 minutes
- Account locked for 10 minutes after threshold
- Login attempts logged with IP + timestamp

### Password History
- Cannot reuse last 3 passwords
- Checked on password change
- Stored separately from user password

### Password Reset Flow
1. User requests reset at `/api/auth/request-password-reset`
2. Server generates signed token (expires in 15 minutes)
3. Email sent with reset link
4. User clicks link, enters new password
5. Token validated server-side (one-time use only)
6. Old passwords cannot be reused

---

## 3. Rate Limiting (GLOBAL)

All rate limits are enforced via slowapi and return: `{ "error": "Rate limit exceeded" }`

### Endpoint Limits
```
POST /api/auth/login              → 5/minute
POST /api/auth/signup             → 3/minute
POST /api/auth/request-password-reset → 3/10min
POST /api/payments/*              → 10/minute (strict)
POST /api/admin/*                 → 5/minute (strict)
POST /api/* (default)             → 30/minute
GET /api/* (default)              → 100/minute
```

### Rate Limit Headers
- `X-RateLimit-Limit`: Total allowed
- `X-RateLimit-Remaining`: Requests left
- `X-RateLimit-Reset`: Timestamp when limit resets

---

## 4. CORS & Security Headers

### CORS Configuration
- **Production**: Restricted to frontend domain only
- **Development**: Allow localhost (3000, 5000, 8000)
- No wildcard origins in production
- Credentials allowed for cross-origin requests

### Security Headers (All Responses)
```
X-Frame-Options: DENY
  → Prevent clickjacking

X-Content-Type-Options: nosniff
  → Prevent MIME sniffing

Referrer-Policy: strict-origin-when-cross-origin
  → Control referrer information

Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; script-src 'self';
  → Restrict resource loading

Strict-Transport-Security: max-age=31536000; includeSubDomains
  → Enforce HTTPS (production only)
```

---

## 5. Database Security (MongoDB)

### Connection Security
- TLS/SSL enabled for all connections
- Credentials stored in environment variables
- Connection string never hardcoded
- IP whitelist enabled (if available in MongoDB Cloud)

### Data Protection
- Read/write permissions enforced via MongoDB roles
- Sensitive collections protected:
  - `payment_logs` - Razorpay transactions
  - `users.password_hash` - Password hashes
  - `admin_logs` - Admin actions
  - `token_blacklist` - Invalidated tokens

### NoSQL Injection Prevention
- All queries use parameterized queries (Motor async driver)
- User input validated before DB queries
- No string concatenation in queries

### Backup Strategy
- Daily backups to secure storage
- Backups encrypted at rest
- 30-day retention
- Test recovery monthly

---

## 6. API Security & Input Validation

### Request Validation (Pydantic)
All endpoints validate:
- Email format (EmailStr)
- Password strength
- Numeric fields (int, float)
- Array bounds
- Required vs optional fields

### XSS Prevention
- HTML sanitization for all user input
- DOMPurify on frontend before rendering
- No dangerouslySetInnerHTML in React
- Content-Security-Policy restricts inline scripts

### Mass Assignment Protection
- Whitelisted fields allowed in updates
- Cannot modify immutable fields (registration_number, email)
- Role cannot be changed except by admin

### Request Size Limits
- JSON body: 1MB max
- File uploads: 5MB per file
- Query string: standard browser limit

### API Documentation
- FastAPI docs disabled in production unless admin token provided
- No schema exposure to unauthenticated users

---

## 7. Payments Security (Razorpay)

### Webhook Verification
```python
# All webhooks verified:
1. Signature validation: HMAC-SHA256
2. Webhook secret from environment
3. IP whitelist (Razorpay's IPs only)
4. Timestamp validation (within 5 minutes)
```

### Payment Flow
1. Frontend requests order creation
2. Backend validates amount (never trust frontend)
3. Razorpay creates order, returns order_id
4. Frontend opens Razorpay checkout
5. User completes payment
6. Razorpay sends webhook notification
7. Backend verifies signature + amount
8. Payment status updated in DB
9. Idempotency key prevents duplicate processing

### Idempotency
- Generate idempotency key: `{user_id}_{order_id}_{timestamp}`
- Store in database with payment record
- Skip duplicate payment processing if key exists

### Amount Validation
- Always validate from backend settings
- Never trust frontend amount
- Verify against student_master or alumni records

---

## 8. File Upload Security

### File Type Validation
Accepted types:
- Images: jpg, jpeg, png, webp
- Documents: pdf only
- Reject: exe, bat, sh, js, php, any script

### Filename Sanitization
- Remove path separators (/, \)
- Remove special characters
- Generate UUID for storage
- Store original name separately

### EXIF Data Removal
- Strip all metadata from images
- Use Pillow library for processing
- Reject if EXIF removal fails

### Storage
- Store files outside web root
- Serve via signed URLs (1-hour expiry)
- Enable CDN caching for images

---

## 9. Logging & Audit System

### Audit Log Collection
Records every action with:
- `timestamp` - When action occurred
- `user_id` - Who performed action
- `action` - What was done (login, create_faculty, payment, etc.)
- `resource` - What was affected
- `status` - success / failed
- `ip_address` - Source IP
- `user_agent` - Browser/client info

### Audited Actions
- Login attempts (success/failure)
- Password changes
- Email changes
- Account deletions
- Admin actions (create/edit/delete faculty, users)
- File uploads
- Payment events (order created, verified, failed)
- Role changes
- Permission modifications

### Access Control
- `GET /api/admin/logs` - Admin-only, view all logs
- Filtered by: action, user_id, date range, status
- Cannot delete or modify logs
- Sentry integration for error tracking

---

## 10. Error Handling & Monitoring

### Error Response Format (Safe)
```json
{
  "error": "Specific error message",
  "status": 400,
  "timestamp": "2024-01-01T12:00:00Z"
}
```

### Never Exposed
- Stack traces
- Database query details
- Internal server paths
- Secrets or credentials
- System version numbers

### Sentry Integration
Tracks:
- Unhandled exceptions
- Performance monitoring
- Release tracking
- Error patterns
- User sessions

### Health Check
- `GET /health` - Returns `{"status": "ok"}`
- Available to monitoring systems only

---

## 11. Frontend Security (React + TypeScript)

### Token Management
```typescript
// Access token: Memory only
sessionStorage.removeItem('access_token');  // Never stored
let accessToken = '';  // Memory variable

// Refresh token: HttpOnly Cookie
// Handled by browser automatically
// Secure flag set (HTTPS only)
// SameSite=Strict
```

### Axios Interceptor
```typescript
// Auto-refresh expired access tokens
axiosInstance.interceptors.response.use(
  response => response,
  async error => {
    if (error.response.status === 401) {
      // Try to refresh
      const newToken = await refreshAccessToken();
      // Retry original request
    }
  }
);
```

### XSS Prevention
```typescript
// ✓ Safe - text content
<p>{userInput}</p>

// ✓ Safe - sanitized HTML
import DOMPurify from 'dompurify';
<p>{DOMPurify.sanitize(htmlContent)}</p>

// ✗ Dangerous - never use
<p dangerouslySetInnerHTML={{ __html: userInput }} />
```

### HTTPS Enforcement
- All backend URLs: `https://` in production
- Backend enforces HTTPS redirects
- Secure cookie flag set

---

## 12. Admin Panel Security

### Role-Based Access Control
- Admin routes check `user.role === 'admin'`
- Cannot elevate own privileges
- Cannot grant admin to another user without approval

### Confirmation Dialogs
All destructive admin actions require:
1. Confirmation dialog
2. Re-authentication (enter password)
3. Audit log entry

### Actions Requiring Re-auth
- Delete faculty account
- Delete user account
- Reset admin password
- Modify admin settings
- Bulk delete data

### Admin Audit Trail
- Every admin action logged
- IP + timestamp tracked
- Cannot delete own audit logs
- Exported to Sentry on errors

---

## 13. Build & Deployment Security

### Frontend Build
```bash
# Production build
npm run build
# Minified, tree-shaken, no sourcemaps exposed
# No console.log statements (use minifier plugin)
# Environment variables validated at build time
```

### Backend Deployment
```bash
# Production settings
ENVIRONMENT=production
DEBUG=false
# No SQL/NoSQL query logging
# No request body logging (unless sanitized)
# Sentry DSN configured
```

### Environment Separation
- `.env.development` - Local development
- `.env.staging` - Staging environment
- `.env.production` - Production (secrets only)

---

## 14. Incident Response

### Security Incident Checklist
1. **Confirm Incident** - Validate security concern
2. **Isolate** - Disable affected systems if needed
3. **Investigate** - Check audit logs, Sentry, system logs
4. **Notify** - Alert affected users if data breach
5. **Remediate** - Apply fix and verify
6. **Test** - Ensure fix doesn't break functionality
7. **Document** - Record in incident log
8. **Prevent** - Update policies to prevent recurrence

### Breach Notification
- Immediate: Disable compromised accounts
- 24 hours: Internal team notification
- 72 hours: User notification (if data exposed)
- Public: Security bulletin if widespread

---

## Admin Guidelines

### Initial Setup
1. Change default admin password immediately
2. Enable 2FA (future enhancement)
3. Review and adjust rate limits for your load
4. Configure Sentry project
5. Set up backup schedule

### Ongoing Operations
- Review audit logs weekly
- Monitor Sentry for errors
- Rotate secrets quarterly
- Update MongoDB backups
- Test password reset flow monthly

### Security Checklist (Monthly)
- [ ] Review active user sessions
- [ ] Check for suspicious login patterns
- [ ] Verify backup integrity
- [ ] Rotate old tokens
- [ ] Review admin activities
- [ ] Update dependencies for security patches
- [ ] Test disaster recovery

---

## Compliance

### GDPR Compliance
- User can request data export
- User can request account deletion
- Data retention policy: 7 years for admins, 1 year for inactive users
- Privacy policy available and updated

### PCI DSS Compliance (Payment Security)
- Never store credit card details
- All payments via Razorpay (PCI compliant)
- No direct Razorpay API calls without verification
- Encrypted connection for all payment data

---

## Contact & Reporting

For security issues:
1. Do NOT post publicly
2. Email: security@alumni.edu
3. Include: Description, steps to reproduce, severity
4. Response: Within 48 hours
5. Public disclosure: 90 days after patch
