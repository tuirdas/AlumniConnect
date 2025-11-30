"""Seeding endpoint for development/testing"""
from fastapi import APIRouter, HTTPException
from passlib.context import CryptContext
from motor.motor_asyncio import AsyncIOMotorClient
import os

router = APIRouter(prefix="/api", tags=["seed"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

@router.post("/seed/init")
async def seed_database():
    """Initialize database with test users - DEVELOPMENT ONLY"""
    if os.getenv("ENVIRONMENT") == "production":
        raise HTTPException(status_code=403, detail="Seeding not allowed in production")
    
    mongo_uri = os.getenv("MONGO_URI")
    if not mongo_uri:
        raise HTTPException(status_code=500, detail="MONGO_URI not configured")
    
    client = AsyncIOMotorClient(mongo_uri)
    db = client[os.getenv("DATABASE_NAME", "alumni_portal")]
    
    try:
        # Create test users
        test_users = [
            {
                "email": "admin@alumni.com",
                "password": pwd_context.hash("admin123"),
                "name": "Admin",
                "role": "admin",
                "department": "Administration",
                "phone": "9999999999",
                "registration_number": "ADMIN001",
                "passout_year": 2020,
                "dob": "1990-01-01",
                "membership_status": "active"
            },
            {
                "email": "faculty@alumni.com",
                "password": pwd_context.hash("faculty123"),
                "name": "Dr. Faculty",
                "role": "faculty",
                "department": "Computer Science",
                "phone": "8888888888",
                "registration_number": "FAC001",
                "passout_year": 2010,
                "dob": "1985-05-15",
                "membership_status": "active"
            },
            {
                "email": "alumni@alumni.com",
                "password": pwd_context.hash("alumni123"),
                "name": "Alumni Member",
                "role": "alumni",
                "department": "Computer Science",
                "phone": "7777777777",
                "registration_number": "ALM001",
                "passout_year": 2015,
                "dob": "1994-03-20",
                "membership_status": "active"
            },
            {
                "email": "student@alumni.com",
                "password": pwd_context.hash("student123"),
                "name": "Student",
                "role": "student",
                "department": "Computer Science",
                "phone": "6666666666",
                "registration_number": "STU001",
                "passout_year": 2025,
                "dob": "2003-08-10",
                "membership_status": "unpaid"
            }
        ]
        
        # Delete existing users
        await db.users.delete_many({"email": {"$in": [u["email"] for u in test_users]}})
        
        # Insert new users
        result = await db.users.insert_many(test_users)
        
        client.close()
        return {
            "status": "success",
            "message": f"Created {len(result.inserted_ids)} test users",
            "credentials": {
                "admin": "admin@alumni.com / admin123",
                "faculty": "faculty@alumni.com / faculty123",
                "alumni": "alumni@alumni.com / alumni123",
                "student": "student@alumni.com / student123"
            }
        }
    except Exception as e:
        client.close()
        raise HTTPException(status_code=500, detail=f"Seeding failed: {str(e)}")
