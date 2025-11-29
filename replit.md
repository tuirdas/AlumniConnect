# Alumni Portal

A comprehensive alumni portal with separate frontend and backend, featuring student verification, Razorpay payments, and role-based access control.

## Project Architecture

```
/
├── frontend/           # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── pages/      # Page components
│   │   ├── components/ # Reusable UI components
│   │   └── services/   # API and auth services
│   └── public/
├── backend/            # FastAPI Python backend
│   ├── app/
│   │   ├── routes/     # API route handlers
│   │   ├── core/       # Security and settings
│   │   ├── services/   # Email service
│   │   └── utils/      # Utilities (email, QR)
│   └── scripts/        # Database seeding
└── README.md
```

## Key Features

1. **Student Verification**: Registration verified against `student_master` collection
2. **Immutable Fields**: Registration number and passout year cannot be changed
3. **Role System**: Students (4th year only), Alumni (after passout), Admin
4. **Membership Payments**: Razorpay integration for membership fees
5. **Job Board**: Alumni post jobs, admin approval required
6. **Events**: Create events, register with QR tickets
7. **Notifications**: Email + in-app notifications for payments, events, jobs
8. **Alumni Directory**: Searchable directory with filters (department, passout year)
9. **Job Applications**: Track job applications with status (applied, shortlisted, selected, rejected)
10. **Analytics Dashboard**: Admin panel with metrics and charts

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: FastAPI, Motor (async MongoDB), Pydantic
- **Database**: MongoDB
- **Payments**: Razorpay SDK
- **Auth**: JWT tokens
- **Email**: SMTP (Gmail, SendGrid, or Resend)

## Running Locally

The workflow runs both services:
- Frontend: Vite dev server on port 5000
- Backend: Uvicorn on port 8000

## Database Setup

Run seed script to populate test data:
```bash
cd backend && python scripts/seed_student_master.py
```

## Environment Variables Required

See `ENV_SETUP_GUIDE.md` for detailed instructions on where to get each key:

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `ADMIN_EMAIL` - Admin login email
- `ADMIN_PASSWORD_HASH` - Bcrypt hash of admin password
- `RZP_KEY_ID` - Razorpay key ID
- `RZP_KEY_SECRET` - Razorpay key secret
- `RZP_WEBHOOK_SECRET` - Razorpay webhook secret
- `VITE_BACKEND_URL` - Backend URL for frontend
- `VITE_RZP_KEY_ID` - Razorpay key ID for frontend
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` - Email settings (optional)

## Color Palette

- Primary: #0F4C81 (deep blue)
- Accent: #FF8A00 (orange)
- Background: #F5F7FA
- Success: #16A34A
- Danger: #DC2626

## User Preferences

- Professional, clean UI design
- Tailwind CSS for styling
- Lucide React for icons
- Mobile responsive layouts

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-student` - Verify registration

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/{id}/read` - Mark as read
- `GET /api/notifications/unread-count` - Get unread count

### Alumni
- `GET /api/alumni/directory` - Search alumni (filters: department, passout_year, search)
- `GET /api/alumni/stats` - Alumni statistics

### Job Applications
- `POST /api/applications/jobs/{job_id}` - Apply for job
- `GET /api/applications/my-applications` - Get user's applications
- `GET /api/applications/job/{job_id}/applicants` - Get job applicants (employer)
- `PUT /api/applications/{id}/status` - Update application status

### Analytics (Admin only)
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/members` - Membership analytics

### Events
- `GET /api/events` - List approved events
- `POST /api/events` - Create event
- `POST /api/events/{id}/register` - Register for event

### Jobs
- `GET /api/jobs` - List approved jobs
- `POST /api/jobs` - Post new job

### Admin
- `GET /api/admin/uploadstudentdata` - Upload student dataset (CSV/XLSX/JSON)
- `POST /api/admin/users` - Manage users
- `POST /api/admin/send-email` - Send broadcast email

## Recent Changes

- **Complete Missing Features Implementation** (Nov 29, 2025 - FINAL):
  - ✅ Created Faculty Communication module (bulk email + discussion moderation)
  - ✅ Created Faculty Analytics Advanced (event/job/newsletter/achievement stats)
  - ✅ Created Department Notices module (circulars, exam notices, internship alerts)
  - ✅ Created Discussion Board (student posts, alumni replies, faculty moderation)
  - ✅ Created Alumni Achievement Submission workflow (pending faculty approval)
  - ✅ Created Student Event Proposals (4th year students propose events)
  - ✅ Created Admin Faculty Management (create/edit/delete faculty accounts)
  - ✅ All 31 backend routes fully loaded and operational
  - ✅ 7 new frontend pages created and integrated
  - All features working on Replit + local machine

## Faculty Features (Complete)

**Faculty Role Pages:**
- Dashboard `/dashboard` - Role-only view (no membership/batch)
- Profile `/faculty-profile` - Editable details + password change + photo upload
- Alumni `/faculty/alumni` - Manage department alumni
- Events `/faculty/events` - Create/approve events
- Jobs `/faculty/jobs` - Post/manage job opportunities
- Gallery `/faculty/gallery` - Upload and manage photos
- Achievements `/faculty/achievements` - Track accomplishments
- Newsletter `/faculty/newsletter` - Publish newsletters
- Communication `/faculty/communication` - Bulk email + discussion moderation
- Notices `/faculty/notices` - Department circulars, exam notices, internship alerts
- Analytics `/faculty/analytics` - Advanced event/job/achievement statistics

**Student Features:**
- Event Proposal `/student/events-proposal` - Propose events for faculty approval

**Alumni Features:**
- Achievement Submission `/alumni/achievement-submission` - Submit achievements for approval
- Discussion Board `/discussion` - Post questions and replies

**Admin Features:**
- Faculty Management `/admin/faculty` - Create/edit/delete faculty accounts

**Faculty Exclusions:**
- No membership payment system
- No batch year display
- No alumni-specific fields
- Protected fields: Name, Email, Department

## Note on Email Integration

- Email service gracefully falls back if SMTP unavailable (won't crash app)
- For production, set up proper email service (Gmail, SendGrid, or Resend)
- See `ENV_SETUP_GUIDE.md` for setup instructions
