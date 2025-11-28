from fastapi import APIRouter, HTTPException, status, Depends
from typing import Optional
from ..db import get_database
from ..deps import get_current_user

router = APIRouter(prefix="/api/faculty", tags=["faculty"])

@router.get("")
async def get_faculty(
    department: Optional[str] = None,
    search: Optional[str] = None,
    current_user = Depends(get_current_user)
):
    """Get faculty members with filters"""
    try:
        db = get_database()
        if not db:
            raise HTTPException(status_code=500, detail="Database unavailable")

        query = {"role": "faculty"}

        if department:
            query["department"] = department

        if search:
            query["$or"] = [
                {"name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]

        faculty = await db.users.find(query).sort("name", 1).to_list(None)

        return [
            {
                "id": str(f["_id"]),
                "_id": str(f["_id"]),
                "name": f["name"],
                "department": f["department"],
                "email": f["email"],
                "phone": f.get("phone"),
                "profile_photo_url": f.get("profile_photo_url"),
                "professional": f.get("professional"),
                "designation": f.get("professional", {}).get("designation") if f.get("professional") else None
            }
            for f in faculty
        ]
    except Exception as e:
        print(f"❌ Error fetching faculty: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch faculty")
