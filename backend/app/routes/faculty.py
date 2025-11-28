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
        
        # Build query
        query = {"role": "faculty"}
        
        if department is not None and len(department) > 0:
            query["department"] = department
        
        if search is not None and len(search) > 0:
            query["$or"] = [
                {"name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}}
            ]
        
        # Fetch faculty from database
        faculty_list = await db.users.find(query).sort("name", 1).to_list(None)
        
        # Format response
        result = []
        for f in faculty_list:
            prof_data = f.get("professional", {})
            result.append({
                "id": str(f["_id"]),
                "name": f["name"],
                "department": f["department"],
                "email": f["email"],
                "phone": f.get("phone"),
                "profile_photo_url": f.get("profile_photo_url"),
                "professional": prof_data,
                "designation": prof_data.get("designation") if prof_data else None
            })
        
        return result
        
    except Exception as e:
        print(f"❌ Error fetching faculty: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch faculty: {str(e)}")
