from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from .db import connect_to_mongo, close_mongo_connection

# Import all routes
from .routes import (
    auth, payments, webhooks, events, jobs, admin, notifications, 
    alumni, applications, analytics, announcements, donations, 
    donations_admin, profile, faculty, content, faculty_admin, 
    faculty_dashboard, faculty_events, faculty_jobs, faculty_announcements,
    faculty_activity, faculty_newsletters, faculty_achievements
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_to_mongo()
    print("✅ Connected to MongoDB")
    yield
    # Shutdown
    await close_mongo_connection()
    print("✅ Disconnected from MongoDB")


app = FastAPI(
    title="Alumni Portal API",
    description="API for the Alumni Portal",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
static_dir = os.path.join(os.path.dirname(__file__), "../../frontend/dist")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Include routers
app.include_router(auth.router)
app.include_router(payments.router)
app.include_router(webhooks.router)
app.include_router(events.router)
app.include_router(jobs.router)
app.include_router(admin.router)
app.include_router(announcements.router)
app.include_router(donations.router)
app.include_router(donations_admin.router)
app.include_router(profile.router)
app.include_router(faculty.router)
app.include_router(faculty_admin.router)
app.include_router(faculty_dashboard.router)
app.include_router(faculty_events.router)
app.include_router(faculty_jobs.router)
app.include_router(faculty_announcements.router)
app.include_router(faculty_activity.router)
app.include_router(faculty_newsletters.router)
app.include_router(faculty_achievements.router)
app.include_router(notifications.router)
app.include_router(alumni.router)
app.include_router(applications.router)
app.include_router(analytics.router)
app.include_router(content.router)


@app.get("/")
async def root():
    return {"message": "Alumni Portal API"}


@app.get("/health")
async def health():
    return {"status": "ok"}
