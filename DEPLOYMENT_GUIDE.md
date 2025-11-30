# Alumni Portal - Deployment Environment Variables Guide

## 🔐 BACKEND SECRETS (MUST UPDATE FOR PRODUCTION)

### Critical Secrets (Required)
These MUST be set for the backend to work:

```
MONGO_URI                 → MongoDB Atlas connection string (keep secret!)
                           Format: mongodb+srv://username:password@cluster.mongodb.net/
                           Get from: MongoDB Atlas dashboard

JWT_SECRET                → Random secure string (min 32 characters)
                           Generate: openssl rand -hex 32
                           Use: For signing JWT tokens (NEVER change after production!)

ADMIN_EMAIL              → Email for admin login
                           Example: admin@alumni.com
                           Keep consistent with MongoDB user records

ADMIN_PASSWORD_HASH      → Bcrypt hash of admin password
                           Format: $2b$12$... (starts with $2b$12$)
                           Must match actual admin password in MongoDB
```

### Payment Integration (Razorpay) - Optional but Recommended
```
RZP_KEY_ID               → Your Razorpay Key ID
                           Get from: https://dashboard.razorpay.com/app/keys

RZP_KEY_SECRET           → Your Razorpay Secret Key (VERY SECRET!)
                           Get from: https://dashboard.razorpay.com/app/keys
                           NEVER share this publicly!

RZP_WEBHOOK_SECRET       → Webhook signing secret from Razorpay
                           Get from: Razorpay Dashboard → Webhooks
```

### URLs
```
BACKEND_URL              → Your backend public URL
                           Development: http://localhost:8000
                           Production: https://api.yourdomain.com

FRONTEND_URL             → Your frontend public URL
                           Development: http://localhost:5000
                           Production: https://yourdomain.com
```

### Security Settings
```
ENVIRONMENT              → deployment environment
                           Values: "development" or "production"
                           MUST be "production" for live deployment!
```

### Optional Settings
```
DATABASE_NAME            → MongoDB database name
                           Default: alumni_portal

JWT_ACCESS_EXPIRATION_MINUTES    → Token expiry (default: 15 minutes)
JWT_REFRESH_EXPIRATION_DAYS       → Refresh token expiry (default: 7 days)
MAX_LOGIN_ATTEMPTS                → Failed login attempts before lockout (default: 5)
LOCKOUT_DURATION_MINUTES          → Lockout duration (default: 10 minutes)
BCRYPT_ROUNDS                     → Password hashing rounds (default: 12)
```

---

## 🎨 FRONTEND ENVIRONMENT VARIABLES

### Critical Variables (Required)
```
VITE_BACKEND_URL         → Your backend API URL
                           Development: http://localhost:8000
                           Production: https://api.yourdomain.com
                           
                           Location: frontend/.env or frontend/.env.production
                           Format: VITE_BACKEND_URL=https://api.yourdomain.com
```

### Optional Frontend Variables
```
VITE_APP_TITLE           → Portal title (default: Alumni Portal)
VITE_LOG_LEVEL           → Console log level (development/production)
VITE_ENABLE_ANALYTICS    → Enable analytics (true/false)
```

---

## 📋 DEPLOYMENT CHECKLIST

### Before Deploying to Production:

- [ ] **Backend - Set ENVIRONMENT=production**
- [ ] **Backend - Set valid MONGO_URI** (MongoDB Atlas or your DB provider)
- [ ] **Backend - Set JWT_SECRET** (min 32 random characters)
- [ ] **Backend - Set ADMIN_EMAIL & ADMIN_PASSWORD_HASH** (synced with DB)
- [ ] **Backend - Set BACKEND_URL** (your actual backend domain)
- [ ] **Backend - Set FRONTEND_URL** (your actual frontend domain)
- [ ] **Backend - (Optional) Set Razorpay keys** if using payments
- [ ] **Frontend - Build with VITE_BACKEND_URL=<production-backend-url>**
- [ ] **Frontend - Set VITE_BACKEND_URL** in production environment
- [ ] **Test login** with admin credentials
- [ ] **Test payments** (if Razorpay integrated)
- [ ] **Test file uploads** work correctly
- [ ] **Check CORS** allows your frontend domain

---

## 🚀 DEPLOYMENT PLATFORMS - WHERE TO SET SECRETS

### Replit
- Use: Secrets tab (lock icon on left sidebar)
- Format: `KEY=VALUE`
- Available as: Environment variables in backend

### Heroku
```bash
heroku config:set MONGO_URI=mongodb+srv://...
heroku config:set JWT_SECRET=your-random-secret
heroku config:set ENVIRONMENT=production
# etc...
```

### AWS (Lambda/EC2)
- Use: AWS Systems Manager Parameter Store or Secrets Manager
- Or: Create `.env` file (NEVER commit to git!)

### Google Cloud
- Use: Cloud Secret Manager
- Deploy: Set via environment variables

### Docker/Any VPS
Create `.env` file in backend root:
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-random-secret
ADMIN_EMAIL=admin@alumni.com
ADMIN_PASSWORD_HASH=$2b$12$...
RZP_KEY_ID=rzp_live_...
RZP_KEY_SECRET=...
RZP_WEBHOOK_SECRET=...
BACKEND_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com
ENVIRONMENT=production
```

---

## ⚠️ SECURITY BEST PRACTICES

1. **NEVER commit .env files to git** ← Use .gitignore
2. **NEVER hardcode secrets** in source code
3. **NEVER share JWT_SECRET** - regenerate if compromised
4. **ROTATE passwords regularly** - change ADMIN_PASSWORD_HASH quarterly
5. **Use HTTPS only** in production
6. **Keep Razorpay keys secret** - never log them
7. **Change JWT_SECRET immediately** if leaked

---

## 🔄 Quick Production Setup Example

### Step 1: Generate Secrets
```bash
# Generate JWT secret (on your local machine)
openssl rand -hex 32

# Generate admin password hash (min 8 chars, 1 uppercase, 1 number, 1 symbol)
# Then bcrypt hash it (use MongoDB or python bcrypt)
```

### Step 2: Configure Backend
```
MONGO_URI=mongodb+srv://user:pass@cluster.abc.mongodb.net/alumni_portal
JWT_SECRET=<your-generated-secret>
ADMIN_EMAIL=admin@youralumni.com
ADMIN_PASSWORD_HASH=<bcrypt-hash-of-password>
BACKEND_URL=https://api.youralumni.com
FRONTEND_URL=https://youralumni.com
ENVIRONMENT=production
RZP_KEY_ID=rzp_live_xxx
RZP_KEY_SECRET=xxx
RZP_WEBHOOK_SECRET=xxx
```

### Step 3: Configure Frontend
```
VITE_BACKEND_URL=https://api.youralumni.com
```

### Step 4: Deploy Both
- Deploy backend to your server
- Build frontend: `npm run build`
- Deploy frontend to CDN or static server

### Step 5: Test
- Try login with admin credentials
- Verify payments work (if enabled)
- Check all API routes respond

---

## 📞 Troubleshooting

**Login fails?**
- Check ADMIN_PASSWORD_HASH matches database
- Verify MONGO_URI is correct

**Frontend can't reach backend?**
- Check VITE_BACKEND_URL is set correctly
- Verify CORS is enabled on backend
- Check firewall allows connection

**Payments fail?**
- Verify RZP_KEY_ID and RZP_KEY_SECRET are set
- Check Razorpay webhook URL is configured
- Verify RZP_WEBHOOK_SECRET matches in Dashboard

**JWT errors?**
- Don't change JWT_SECRET after going live (will logout all users)
- Regenerate only if compromised
