from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DATABASE_NAME: str = "alumni_portal"
    JWT_SECRET: str = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_HOURS: int = 24
    
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@college.edu")
    ADMIN_PASSWORD_HASH: str = os.getenv("ADMIN_PASSWORD_HASH", "")
    
    RZP_KEY_ID: str = os.getenv("RZP_KEY_ID", "")
    RZP_KEY_SECRET: str = os.getenv("RZP_KEY_SECRET", "")
    RZP_WEBHOOK_SECRET: str = os.getenv("RZP_WEBHOOK_SECRET", "")
    
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:8000")
    
    MEMBERSHIP_AMOUNT: int = 50000
    
    class Config:
        env_file = ".env"
        extra = "allow"


settings = Settings()
