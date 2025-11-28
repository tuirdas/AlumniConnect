import asyncio
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DATABASE_NAME = "alumni_portal"

DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "CHEM"]

SAMPLE_STUDENTS = []

for dept_idx, dept in enumerate(DEPARTMENTS):
    for year in [2022, 2023, 2024, 2025, 2026]:
        for i in range(1, 4):
            reg_num = f"REG{year}{dept_idx+1:02d}{i:03d}"
            name = f"Student {dept} {year} {i}"
            SAMPLE_STUDENTS.append({
                "registration_number": reg_num,
                "name": name,
                "department": dept,
                "passout_year": year,
                "status": "active"
            })


async def seed_database():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DATABASE_NAME]
    
    await db.student_master.delete_many({})
    
    if SAMPLE_STUDENTS:
        result = await db.student_master.insert_many(SAMPLE_STUDENTS)
        print(f"Inserted {len(result.inserted_ids)} student records")
    
    await db.student_master.create_index("registration_number", unique=True)
    
    print("\nSample Registration Numbers for Testing:")
    print("-" * 50)
    for dept in DEPARTMENTS[:3]:
        for year in [2024, 2025, 2026]:
            sample = next((s for s in SAMPLE_STUDENTS 
                          if s["department"] == dept and s["passout_year"] == year), None)
            if sample:
                print(f"  {sample['registration_number']} - {dept} - {year}")
    
    print("\nDatabase seeded successfully!")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed_database())
