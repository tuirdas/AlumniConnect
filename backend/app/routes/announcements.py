from fastapi import APIRouter
from ..db import get_database

router = APIRouter(prefix="/api/announcements", tags=["Announcements"])


@router.get("")
async def get_announcements():
    """Get all announcements - public endpoint"""
    db = get_database()
    announcements = await db.announcements.find({}).sort("created_at", -1).to_list(length=50)
    return [{
        "_id": str(a["_id"]),
        "title": a["title"],
        "content": a["content"],
        "created_at": a["created_at"]
    } for a in announcements]
