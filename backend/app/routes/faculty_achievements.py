from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from bson import ObjectId
from ..db import get_database
from ..deps import get_faculty_user

router = APIRouter(prefix="/api/faculty/achievements", tags=["faculty-achievements"])

class AchievementCreate(BaseModel):
    title: str
    description: str
    category: str
    image_url: Optional[str] = None

@router.get("")
async def get_faculty_achievements(current_user: dict = Depends(get_faculty_user)):
    """Get achievements for faculty's department"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    department = current_user.get("department")
    if not department:
        return []
    
    achievements = await db.achievements.find({
        "department": department,
        "created_by": str(current_user["_id"])
    }).sort("created_at", -1).to_list(None)
    
    return [
        {
            "id": str(a["_id"]),
            "title": a.get("title"),
            "description": a.get("description"),
            "category": a.get("category"),
            "image_url": a.get("image_url"),
            "created_at": a.get("created_at")
        }
        for a in achievements
    ]

@router.post("")
async def create_faculty_achievement(
    request: AchievementCreate,
    current_user: dict = Depends(get_faculty_user)
):
    """Create achievement for department"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    department = current_user.get("department")
    if not department:
        raise HTTPException(status_code=400, detail="Faculty department not set")
    
    achievement_doc = {
        "title": request.title,
        "description": request.description,
        "category": request.category,
        "image_url": request.image_url,
        "department": department,
        "created_by": str(current_user["_id"]),
        "created_by_name": current_user.get("name"),
        "created_at": datetime.utcnow(),
        "status": "published"
    }
    
    result = await db.achievements.insert_one(achievement_doc)
    return {
        "id": str(result.inserted_id),
        "message": "Achievement added successfully"
    }

@router.delete("/{achievement_id}")
async def delete_achievement(
    achievement_id: str,
    current_user: dict = Depends(get_faculty_user)
):
    """Delete faculty achievement"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    try:
        obj_id = ObjectId(achievement_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid achievement ID")
    
    achievement = await db.achievements.find_one({"_id": obj_id})
    if not achievement:
        raise HTTPException(status_code=404, detail="Achievement not found")
    
    if achievement.get("created_by") != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Not authorized to delete this achievement")
    
    await db.achievements.delete_one({"_id": obj_id})
    return {"message": "Achievement deleted successfully"}
