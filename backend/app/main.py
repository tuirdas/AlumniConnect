from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .db import connect_to_mongo, close_mongo_connection
from .routes import auth, payments, webhooks, events, jobs, admin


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


@app.get("/")
async def root():
    return {
        "message": "Alumni Portal API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
