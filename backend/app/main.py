from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from .db import connect_to_mongo, close_mongo_connection
from .routes import auth, payments, webhooks, events, jobs, admin, notifications, alumni, applications, analytics, announcements, donations, donations_admin, profile


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(
    title="Alumni Portal API",
    description="Backend API for Alumni Portal with student verification, payments, and role-based access",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
app.include_router(notifications.router)
app.include_router(alumni.router)
app.include_router(applications.router)
app.include_router(analytics.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.get("/api/health")
async def api_health():
    return {"status": "ok"}


@app.get("/")
async def root():
    return {
        "message": "Alumni Portal API",
        "version": "1.0.0",
        "docs": "/docs"
    }


frontend_dist = os.path.join(os.path.dirname(__file__), "../../frontend/dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
