#!/usr/bin/env python3
"""Simple seed script that creates test admin user in MongoDB"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed():
    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    db_name = os.getenv("DATABASE_NAME", "alumni_portal")
    
    try:
        client = AsyncIOMotorClient(mongo_uri, serverSelectionTimeoutMS=5000)
        db = client[db_name]
        
        # Test connection
        await db.command("ping")
        print("✅ Connected to MongoDB")
        
        # Create admin user
        admin_user = {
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
        }
        
        await db.users.delete_one({"email": "admin@alumni.com"})
        result = await db.users.insert_one(admin_user)
        print(f"✅ Created admin user")
        
        # Create faculty user
        faculty_user = {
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
        }
        
        await db.users.delete_one({"email": "faculty@alumni.com"})
        await db.users.insert_one(faculty_user)
        print(f"✅ Created faculty user")
        
        # Create alumni user
        alumni_user = {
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
        }
        
        await db.users.delete_one({"email": "alumni@alumni.com"})
        await db.users.insert_one(alumni_user)
        print(f"✅ Created alumni user")
        
        # Create student user
        student_user = {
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
        
        await db.users.delete_one({"email": "student@alumni.com"})
        await db.users.insert_one(student_user)
        print(f"✅ Created student user")
        
        print("\n✅ Database seeded successfully!")
        print("\nTest Credentials:")
        print("Admin:   admin@alumni.com / admin123")
        print("Faculty: faculty@alumni.com / faculty123")
        print("Alumni:  alumni@alumni.com / alumni123")
        print("Student: student@alumni.com / student123")
        
        client.close()
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print("\nMake sure MONGO_URI is set correctly in your environment variables.")
        import sys
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(seed())
