# 🔑 Environment Variables & API Keys Setup Guide

## 1. **MongoDB URI** 
### Get it from: MongoDB Atlas (Free)
- **URL**: https://www.mongodb.com/cloud/atlas
- **Steps**:
  1. Sign up (free account)
  2. Create a new cluster (free tier)
  3. Go to "Cluster" → Click "Connect"
  4. Choose "Drivers" → Select "Node.js"
  5. Copy connection string
  6. Replace `<password>` with your database password
  7. Replace `<cluster-name>` if needed

**Example**:
```
MONGO_URI=mongodb+srv://username:password@cluster-name.mongodb.net/alumni_portal?retryWrites=true&w=majority
```

---

## 2. **Razorpay API Keys** 
### Get it from: Razorpay Dashboard
- **URL**: https://razorpay.com (Sign up free)
- **Steps**:
  1. Sign up for Razorpay account
  2. Go to Dashboard → Settings → API Keys
  3. You'll see two tabs: "Live Keys" and "Test Keys"
  4. Use **Test Keys** for development
  5. Copy both `Key ID` and `Key Secret`

**Example**:
```
RZP_KEY_ID=rzp_test_1234567890abcd
RZP_KEY_SECRET=your_secret_key_here
```

### Get Webhook Secret:
- Dashboard → Webhooks → Create New Webhook
- Set URL: `https://yourdomain.com/api/webhooks/razorpay`
- Select events: `payment.authorized`, `payment.failed`
- Copy Webhook Secret

**Example**:
```
RZP_WEBHOOK_SECRET=whsec_your_webhook_secret
```

---

## 3. **JWT Secret**
### Generate it yourself (ANY random string)
```
JWT_SECRET=your-super-secret-key-change-this-in-production-12345
```

**Or generate a secure one**:
```bash
# Linux/Mac:
openssl rand -hex 32

# Windows PowerShell:
[System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString()))
```

---

## 4. **Admin Email & Password Hash**
### Email - Your choice
```
ADMIN_EMAIL=admin@youruniversity.edu
```

### Password Hash - Generate with Python
```bash
python -c "from passlib.context import CryptContext; pwd_context = CryptContext(schemes=['bcrypt']); print(pwd_context.hash('your-admin-password'))"
```

**Example**:
```
ADMIN_PASSWORD_HASH=$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5YmMxSUExMA4i
```

---

## 5. **SMTP Settings** (Optional - for email)
### Option A: Gmail SMTP (Free)
- **SMTP Host**: `smtp.gmail.com`
- **SMTP Port**: `587`
- **Username**: your-email@gmail.com
- **Password**: [Google App Password](https://myaccount.google.com/apppasswords)
  
**Steps for Gmail**:
1. Enable 2-factor authentication
2. Go to myaccount.google.com → Security
3. Search for "App passwords"
4. Select "Mail" and "Windows Computer"
5. Copy the 16-character password

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password-16-chars
SMTP_FROM_EMAIL=noreply@alumni.com
SMTP_TLS=True
```

### Option B: Use Resend (Email Service)
- **URL**: https://resend.com
- Get free API key
- Already integrated with Replit

---

## 6. **Database Name**
```
DATABASE_NAME=alumni_portal
```

---

## 7. **Frontend URLs**
```
VITE_BACKEND_URL=http://localhost:8000  # (development)
VITE_RZP_KEY_ID=rzp_test_1234567890abcd  # (same as backend)
```

---

# 📝 Complete .env File Example (Development)

Save as `backend/.env`:

```env
# Database
MONGO_URI=mongodb+srv://username:password@cluster-name.mongodb.net/alumni_portal
DATABASE_NAME=alumni_portal

# JWT
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Admin
ADMIN_EMAIL=admin@youruniversity.edu
ADMIN_PASSWORD_HASH=$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5YmMxSUExMA4i

# Razorpay (Test Keys)
RZP_KEY_ID=rzp_test_1234567890abcd
RZP_KEY_SECRET=your_secret_key_here
RZP_WEBHOOK_SECRET=whsec_your_webhook_secret

# URLs
BACKEND_URL=http://localhost:8000
VITE_BACKEND_URL=http://localhost:8000

# Payment
MEMBERSHIP_AMOUNT=50000  # in paise (₹500)

# Optional: Email (Gmail or Resend)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
SMTP_FROM_EMAIL=noreply@alumni.com
SMTP_TLS=True
```

Save as `frontend/.env.local`:

```env
VITE_BACKEND_URL=http://localhost:8000
VITE_RZP_KEY_ID=rzp_test_1234567890abcd
```

---

# ✅ Checklist

- [ ] Create MongoDB Atlas account & get connection string
- [ ] Sign up for Razorpay & copy Test Keys
- [ ] Create Webhook & get webhook secret
- [ ] Generate JWT secret
- [ ] Generate bcrypt hash for admin password
- [ ] (Optional) Set up Gmail App Password for emails
- [ ] Fill in `.env` files
- [ ] Test by logging in with admin account

---

# 🚀 Production Deployment

When deploying to production:

1. **Use Razorpay LIVE Keys** (not test keys)
2. **Change JWT_SECRET** to a new secure value
3. **Use strong ADMIN_PASSWORD_HASH**
4. **Set production URLs** in VITE_BACKEND_URL
5. **Configure production MongoDB** connection
6. **Set up real email service** (Gmail, SendGrid, Resend)
7. **Enable HTTPS** for webhooks

---

## Need Help?

- MongoDB Atlas: https://docs.atlas.mongodb.com
- Razorpay API: https://razorpay.com/docs
- Gmail App Passwords: https://support.google.com/accounts/answer/185833
