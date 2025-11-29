from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from .db import connect_to_mongo, close_mongo_connection

# Import route modules - with fallback for missing modules
import importlib
import sys

def safe_import(module_name):
    """Safely import route modules, skip if not found"""
    try:
        return importlib.import_module(f".routes.{module_name}", package="app")
    except ImportError:
        print(f"⚠️  Warning: {module_name} module not found")
        return None

# Core routes (should always exist)
core_routes = [
    'auth', 'payments', 'webhooks', 'events', 'jobs', 'admin', 
    'notifications', 'alumni', 'applications', 'analytics', 
    'announcements', 'donations', 'donations_admin', 'profile', 
    'faculty', 'content'
]

# Faculty routes (may or may not exist)
faculty_routes = [
    'faculty_admin', 'faculty_dashboard', 'faculty_events', 'faculty_jobs',
    'faculty_announcements', 'faculty_activity', 'faculty_newsletters', 
    'faculty_achievements', 'faculty_communication', 'faculty_analytics_advanced',
    'department_notices', 'discussion', 'student_events', 'admin_faculty',
    'alumni_achievements'
]

# Import all modules
routes = {}
for route_name in core_routes + faculty_routes:
    module = safe_import(route_name)
    if module:
        routes[route_name] = module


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
for route_name, module in routes.items():
    if module and hasattr(module, 'router'):
        app.include_router(module.router)
        print(f"✅ Loaded route: {route_name}")


@app.get("/")
async def root():
    return {"message": "Alumni Portal API"}


@app.get("/health")
async def health():
    return {"status": "ok"}
