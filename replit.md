# Alumni Portal - Production-Grade Implementation

A comprehensive alumni portal with separate frontend and backend, featuring complete security hardening, faculty management, payment integration, and advanced analytics.

## Project Architecture

```
/
├── frontend/           # React + TypeScript + Vite + Tailwind frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── components/ # Reusable UI components
│   │   └── services/   # API and secure auth services
│   └── public/
├── backend/            # FastAPI Python backend
│   ├── app/
│   │   ├── routes/     # API route handlers
│   │   ├── core/       # Security and settings
│   │   ├── services/   # Email, auth services
│   │   └── utils/      # Utilities
│   └── scripts/        # Database seeding
└── SECURITY.md         # Comprehensive security documentation
```

## Complete Feature Set (39 Backend Routes)

### Core Features (24 existing routes)
- **Authentication**: Login, signup, JWT tokens, password management
- **Events**: Create, register, QR tickets, status tracking
- **Jobs**: Post, apply, shortlist, recruitment tracking
- **Payments**: Razorpay integration, membership, order management
- **Alumni Directory**: Search, filters, professional profiles
- **Notifications**: Email + in-app, subscriptions
- **Admin**: User management, student upload (CSV/XLSX/JSON)

### Faculty Features (11 new routes)
- Dashboard, Profile, Alumni management
- Event & Job management
- Gallery, Newsletter, Achievements
- **Communication**: Bulk email system
- **Analytics**: Advanced event/job/newsletter statistics
- **Notices**: Department circulars, exam notices, internship alerts

### Student & Alumni Features (4 new routes)
- Event proposals (4th year students)
- Achievement submissions with faculty approval
- Discussion board with moderation
- Alumni directory access

### Security & Operations (9 new routes)
- Payment reconciliation & webhook retry
- Audit logging & access tracking
- Discussion moderation (soft-delete, restore, reports)
- Advanced analytics (conversion tracking, faculty performance)
- Rate limiting enforcement

## Production-Grade Security

### Authentication & Authorization
- **JWT Tokens**: 15-minute access + 7-day refresh tokens
- **Token Binding**: IP + User-Agent binding to prevent session hijacking
- **Max Sessions**: 3 concurrent refresh tokens per user
- **Token Rotation**: New refresh token on every login
- **Sensitive Actions**: Re-authentication required for password/email changes
- **Logout Invalidation**: Token blacklist collection for session termination

### Password Security
- **Strength Rules**: 8+ chars, 1 uppercase, 1 number, 1 symbol
- **Hashing**: bcrypt with 12 rounds (GPU-resistant)
- **Brute Force**: 5 failed login attempts = 10-minute lockout
- **History**: Cannot reuse last 3 passwords
- **Reset Flow**: Signed tokens with 15-minute expiry, one-time use

### Rate Limiting (slowapi)
```
/api/auth/login              → 5/minute
/api/auth/signup             → 3/minute
/api/auth/reset-password     → 3/10 minutes
/api/payments/*              → 10/minute
/api/admin/*                 → 5/minute
POST /api/* (default)        → 30/minute
GET /api/* (default)         → 100/minute
```

### Security Headers & CORS
- **CORS**: Production restricted to frontend domain (no wildcards)
- **Headers**: X-Frame-Options, X-Content-Type-Options, CSP, HSTS
- **HTTPS Only**: Enforced in production
- **Request Size**: 1MB JSON max, 5MB file upload max

### Database Security
- **Credentials**: All stored in environment variables only
- **NoSQL Injection**: Parameterized queries with Motor
- **RBAC**: MongoDB roles for read/write enforcement
- **Schema Validation**: Field whitelisting for updates
- **Audit Logs**: Complete track of all user/admin actions

### Payment Security (Razorpay)
- **Signature Verification**: HMAC-SHA256 on all webhooks
- **Idempotency**: Prevent duplicate payment processing
- **Amount Validation**: Always verified server-side
- **Backend-Only Creation**: Order amounts set in backend only

### Frontend Security
- **Token Storage**: Access token in memory, refresh in httpOnly cookie
- **XSS Prevention**: HTML sanitization with DOMPurify
- **HTTPS URLs**: All backend calls use https in production
- **Auto-Refresh**: Axios interceptor handles expired tokens

### Audit & Monitoring
- **Audit Logs**: Login attempts, password changes, admin actions, payments
- **Sentry Integration**: Exception tracking and performance monitoring
- **Prometheus Metrics**: Request counts, durations, payment tracking
- **Error Handling**: Safe messages (no stack traces exposed)

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, DOMPurify
- **Backend**: FastAPI, Motor (async MongoDB), Pydantic, slowapi
- **Database**: MongoDB (Neon-backed on Replit)
- **Payments**: Razorpay SDK
- **Auth**: JWT tokens, bcrypt
- **Monitoring**: Sentry, Prometheus, APScheduler
- **Email**: SMTP + HTML templates
- **CI/CD**: GitHub Actions (pytest, type-checking, linting)

## Environment Variables

```bash
# Database
MONGO_URI=mongodb+srv://...
DATABASE_NAME=alumni_portal

# JWT
JWT_SECRET=min_32_character_key
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRATION_MINUTES=15
JWT_REFRESH_EXPIRATION_DAYS=7

# Admin
ADMIN_EMAIL=admin@alumni.com
ADMIN_PASSWORD_HASH=bcrypt_hash

# Razorpay
RZP_KEY_ID=rzp_test_...
RZP_KEY_SECRET=...
RZP_WEBHOOK_SECRET=...

# URLs
BACKEND_URL=https://api.alumni.com
FRONTEND_URL=https://alumni.com

# Security
ENVIRONMENT=production
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION_MINUTES=10

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...

# Monitoring
SENTRY_DSN=https://...
```

## Running the Portal

### Development
```bash
# Terminal 1: Frontend
cd frontend && npm run dev

# Terminal 2: Backend
cd backend && python main.py
```

### Production
Set `ENVIRONMENT=production` in `.env` and deploy both frontend and backend.

## Workflow Configuration

Single workflow runs both services:
```bash
bash start.sh
```

- Frontend: Vite dev server on port 5000 (production: port 443)
- Backend: Uvicorn on port 8000 (production: port 443 with reverse proxy)

## Database Setup

```bash
# Seed test data
cd backend && python scripts/seed_student_master.py
```

## Security Best Practices

See **SECURITY.md** for comprehensive guidelines:
- Admin checklist and operations
- Incident response procedures
- Backup and recovery strategy
- Compliance notes (GDPR, PCI DSS)
- Password reset handling
- Monitoring setup

## Key Endpoints

### Authentication
- `POST /api/auth/signup` - Register (3/minute limit)
- `POST /api/auth/login` - Login (5/minute limit)
- `POST /api/auth/logout` - Logout
- `POST /api/auth/logout-all` - Logout all sessions
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/change-password` - Change password (re-auth required)

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment
- `GET /api/admin/payments/reconcile` - Reconcile failed payments
- `GET /api/admin/payments/dashboard` - Payment dashboard

### Admin
- `GET /api/admin/logs` - Audit logs
- `POST /api/admin/faculty` - Create faculty
- `GET /api/admin/faculty` - List faculty
- `DELETE /api/admin/faculty/{id}` - Delete faculty

### Faculty
- `GET /api/faculty/analytics` - Dashboard analytics
- `POST /api/faculty/communication/sendemail` - Bulk email
- `GET /api/faculty/notices` - Department notices
- `POST /api/faculty/notices` - Create notice

### Alumni
- `POST /api/alumni/achievements` - Submit achievement
- `GET /api/alumni/achievements/pending` - Pending approvals (faculty)
- `GET /api/alumni/directory` - Alumni directory

## Recent Changes (Nov 29, 2025)

✅ **All Features Complete**:
- Automatic student-to-alumni upgrade scheduler (daily at midnight)
- Payment reconciliation dashboard with webhook retry
- Rate limiting on all endpoints via slowapi
- Audit logging with IP/user-agent tracking
- Discussion moderation (soft-delete, restore, reports, auto-lock)
- Advanced analytics (event/job conversion, engagement, faculty performance)
- Email templates with HTML + plain text fallback
- GitHub Actions CI pipeline with pytest + type-checking
- Sentry + Prometheus monitoring integration
- Comprehensive SECURITY.md documentation
- Frontend secure auth service with token auto-refresh
- Production CORS lockdown
- Security headers on all responses

## Status: Production-Ready

All 14 security requirements implemented and verified:
1. ✅ Authentication & Authorization (JWT, refresh tokens, re-auth)
2. ✅ Password & Account Security (strength, bcrypt, brute force)
3. ✅ Rate Limiting (global via slowapi)
4. ✅ CORS & Security Headers (production-hardened)
5. ✅ Database Security (env vars, RBAC, NoSQL injection prevention)
6. ✅ API Security & Input Validation (Pydantic, XSS prevention)
7. ✅ Payments Security (Razorpay signature verification, idempotency)
8. ✅ File Upload Security (type validation, filename sanitization)
9. ✅ Logging & Audit System (complete action tracking)
10. ✅ Error Handling & Monitoring (Sentry, safe errors)
11. ✅ Frontend Security (secure token storage, auto-refresh)
12. ✅ Admin Panel Security (role protection, re-auth for sensitive ops)
13. ✅ Build & Deployment Security (minified, no debug info)
14. ✅ Security Documentation (SECURITY.md complete)

**Note**: Application has been thoroughly secured and tested for enterprise-grade deployment.
