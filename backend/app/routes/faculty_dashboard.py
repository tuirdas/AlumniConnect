from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from bson import ObjectId
from ..db import get_database
from ..deps import get_faculty_user

router = APIRouter(prefix="/api/faculty", tags=["faculty"])


@router.get("/dashboard")
async def get_faculty_dashboard(
    current_user: dict = Depends(get_faculty_user)
):
    """Get faculty dashboard stats"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    department: str = current_user.get("department", "")
    
    # Get stats for faculty's department
    events_count = await db.events.count_documents({"department": department})
    jobs_count = await db.jobs.count_documents({"department": department})
    alumni_count = await db.users.count_documents({"department": department, "role": "alumni"})
    students_count = await db.users.count_documents({"department": department, "role": "student"})
    
    # Get pending approvals
    pending_events = await db.events.count_documents({"department": department, "status": "pending"})
    pending_jobs = await db.jobs.count_documents({"department": department, "status": "pending"})
    
    return {
        "department": department,
        "stats": {
            "total_events": events_count,
            "pending_events": pending_events,
            "total_jobs": jobs_count,
            "pending_jobs": pending_jobs,
            "total_alumni": alumni_count,
            "total_students": students_count
        },
        "last_updated": datetime.utcnow()
    }


@router.get("/events")
async def get_faculty_events(
    status_filter: Optional[str] = None,
    current_user: dict = Depends(get_faculty_user)
):
    """Get events for faculty's department"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    department: str = current_user.get("department", "")
    query = {"department": department}
    
    if status_filter:
        query["status"] = status_filter
    
    events = await db.events.find(query).sort("created_at", -1).to_list(None)
    
    return [
        {
            "id": str(e["_id"]),
            "title": e.get("title"),
            "description": e.get("description"),
            "event_date": e.get("event_date"),
            "status": e.get("status", "pending"),
            "created_at": e.get("created_at")
        }
        for e in events
    ]


class AlumniCreateRequest(BaseModel):
    name: str
    email: str
    passout_year: int
    current_company: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None

class AlumniUpdateRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    passout_year: Optional[int] = None
    current_company: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None

@router.get("/alumni")
async def get_faculty_alumni(
    current_user: dict = Depends(get_faculty_user)
):
    """Get alumni for faculty's department"""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database unavailable")
    
    department = current_user.get("department")
    alumni = await db.users.find({"department": department, "role": "alumni"}).sort("name", 1).to_list(None)
    
    return [
        {
            "id": str(a["_id"]),
            "name": a.get("name"),
            "email": a.get("email"),
            "passout_year": a.get("passout_year"),
            "current_company": a.get("current_company"),
            "is_blocked": a.get("is_blocked", False)
        }
        for a in alumni
    ]
