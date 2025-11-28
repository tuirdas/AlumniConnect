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

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: FastAPI, Motor (async MongoDB), Pydantic
- **Database**: MongoDB
- **Payments**: Razorpay SDK
- **Auth**: JWT tokens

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

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT signing
- `ADMIN_EMAIL` - Admin login email
- `ADMIN_PASSWORD_HASH` - Bcrypt hash of admin password
- `RZP_KEY_ID` - Razorpay key ID
- `RZP_KEY_SECRET` - Razorpay key secret
- `RZP_WEBHOOK_SECRET` - Razorpay webhook secret
- `VITE_BACKEND_URL` - Backend URL for frontend
- `VITE_RZP_KEY_ID` - Razorpay key ID for frontend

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
