from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File
from typing import List
from ..models import AdminLoginRequest, TokenResponse, UserResponse, EventResponse, JobResponse
from ..core.settings import settings
from ..core.security import verify_password, create_access_token
from ..deps import get_current_admin
from ..crud import (
    get_events, get_jobs, approve_event, approve_job,
    upgrade_students_to_alumni
)
from ..db import get_database
from datetime import datetime
import csv
import json
import io
import pandas as pd

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.post("/login")
async def admin_login(request: AdminLoginRequest):
    if request.email != settings.ADMIN_EMAIL:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    if not settings.ADMIN_PASSWORD_HASH:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin account not configured"
        )
    
    if not verify_password(request.password, settings.ADMIN_PASSWORD_HASH):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin credentials"
        )
    
    token = create_access_token(data={"sub": "admin", "role": "admin", "email": request.email})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": "admin",
            "email": settings.ADMIN_EMAIL,
            "role": "admin",
            "name": "Administrator"
        }
    }


@router.get("/dashboard")
async def admin_dashboard(admin: dict = Depends(get_current_admin)):
    db = get_database()
    
    total_users = await db.users.count_documents({})
    students_count = await db.users.count_documents({"role": "student"})
    alumni_count = await db.users.count_documents({"role": "alumni"})
    active_members = await db.users.count_documents({"membership_status": "active"})
    
    pending_events = await db.events.count_documents({"approved": False})
    pending_jobs = await db.jobs.count_documents({"approved": False})
    
    total_payments = await db.payments.count_documents({"status": "captured"})
    
    pipeline = [
        {"$match": {"status": "captured"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    revenue_result = await db.payments.aggregate(pipeline).to_list(length=1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    
    return {
        "stats": {
            "total_users": total_users,
            "students": students_count,
            "alumni": alumni_count,
            "active_members": active_members,
            "pending_events": pending_events,
            "pending_jobs": pending_jobs,
            "total_payments": total_payments,
            "total_revenue": total_revenue / 100
        }
    }


@router.get("/pending-events")
async def get_pending_events(admin: dict = Depends(get_current_admin)):
    events = await get_events(approved_only=False)
    pending = [e for e in events if not e.get("approved")]
    
    return [{
        "id": str(e["_id"]),
        "title": e["title"],
        "department": e["department"],
        "description": e["description"],
        "event_date": e["event_date"],
        "location": e["location"],
        "is_paid": e["is_paid"],
        "fee_amount": e["fee_amount"],
        "created_at": e["created_at"]
    } for e in pending]


@router.patch("/events/{event_id}/approve")
async def approve_event_admin(event_id: str, admin: dict = Depends(get_current_admin)):
    from ..crud import get_event_by_id
    
    event = await get_event_by_id(event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    await approve_event(event_id)
    return {"success": True, "message": "Event approved successfully"}


@router.get("/pending-jobs")
async def get_pending_jobs(admin: dict = Depends(get_current_admin)):
    jobs = await get_jobs(approved_only=False)
    pending = [j for j in jobs if not j.get("approved")]
    
    return [{
        "id": str(j["_id"]),
        "title": j["title"],
        "company": j["company"],
        "description": j["description"],
        "location": j["location"],
        "job_type": j["job_type"],
        "created_at": j["created_at"]
    } for j in pending]


@router.patch("/jobs/{job_id}/approve")
async def approve_job_admin(job_id: str, admin: dict = Depends(get_current_admin)):
    from ..crud import get_job_by_id
    
    job = await get_job_by_id(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    await approve_job(job_id)
    return {"success": True, "message": "Job approved successfully"}


@router.get("/users")
async def list_users(admin: dict = Depends(get_current_admin)):
    db = get_database()
    users = await db.users.find({}).sort("joined_at", -1).to_list(length=500)
    
    return [{
        "id": str(u["_id"]),
        "name": u["name"],
        "email": u["email"],
        "department": u["department"],
        "registration_number": u["registration_number"],
        "passout_year": u["passout_year"],
        "role": u["role"],
        "membership_status": u["membership_status"],
        "joined_at": u["joined_at"]
    } for u in users]


@router.get("/payments")
async def list_payments(admin: dict = Depends(get_current_admin)):
    db = get_database()
    payments = await db.payments.find({}).sort("created_at", -1).to_list(length=500)
    
    return [{
        "id": str(p["_id"]),
        "user_id": str(p["user_id"]),
        "order_id": p["order_id"],
        "payment_id": p.get("payment_id"),
        "amount": p["amount"] / 100,
        "currency": p.get("currency", "INR"),
        "purpose": p["purpose"],
        "status": p["status"],
        "created_at": p["created_at"]
    } for p in payments]


@router.post("/cron/upgrade-students")
async def run_upgrade_students(admin: dict = Depends(get_current_admin)):
    upgraded_count = await upgrade_students_to_alumni()
    return {
        "success": True,
        "message": f"Upgraded {upgraded_count} students to alumni status"
    }


@router.post("/uploadstudentdata")
async def upload_student_data(file: UploadFile = File(...), overwrite: bool = True, admin: dict = Depends(get_current_admin)):
    """Upload student master data from CSV/XLSX/JSON file"""
    allowed_extensions = {'.csv', '.xlsx', '.xls', '.svs', '.json'}
    file_ext = '.' + file.filename.split('.')[-1].lower() if '.' in file.filename else ''
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not supported. Allowed: {', '.join(allowed_extensions)}"
        )
    
    try:
        content = await file.read()
        db = get_database()
        errors = []
        records = []
        
        if file_ext in {'.csv', '.svs'}:
            text_content = content.decode('utf-8')
            reader = csv.DictReader(io.StringIO(text_content))
            records = list(reader)
        elif file_ext in {'.xlsx', '.xls'}:
            df = pd.read_excel(io.BytesIO(content))
            records = df.to_dict('records')
        elif file_ext == '.json':
            records = json.loads(content.decode('utf-8'))
        
        required_columns = {'registration_number', 'name', 'department', 'passout_year'}
        if records and isinstance(records[0], dict):
            missing = required_columns - set(records[0].keys())
            if missing:
                return {
                    "status": "error",
                    "errors": [f"Missing columns: {', '.join(missing)}"]
                }
        
        valid_records = []
        duplicate_count = 0
        allowed_departments = {'CSE', 'ECE', 'ME', 'EE', 'CE', 'BT'}
        
        for idx, record in enumerate(records, 1):
            try:
                reg_num = str(record.get('registration_number', '')).strip()
                name = str(record.get('name', '')).strip()
                dept = str(record.get('department', '')).strip().upper()
                year = int(record.get('passout_year', 0))
                
                if not all([reg_num, name, dept, year]):
                    errors.append(f"Row {idx}: Missing required fields")
                    continue
                
                if dept not in allowed_departments:
                    errors.append(f"Row {idx}: Invalid department '{dept}'")
                    continue
                
                if year < 2000 or year > 2050:
                    errors.append(f"Row {idx}: Invalid passout year '{year}'")
                    continue
                
                valid_records.append({
                    "registration_number": reg_num,
                    "name": name,
                    "department": dept,
                    "passout_year": year,
                    "status": "active",
                    "created_at": datetime.utcnow()
                })
            except Exception as e:
                errors.append(f"Row {idx}: {str(e)}")
        
        if overwrite:
            await db.student_master.delete_many({})
        
        imported_count = 0
        for record in valid_records:
            existing = await db.student_master.find_one({
                "registration_number": record["registration_number"]
            })
            if existing:
                duplicate_count += 1
            else:
                await db.student_master.insert_one(record)
                imported_count += 1
        
        return {
            "status": "success",
            "records_imported": imported_count,
            "duplicates_skipped": duplicate_count,
            "errors": errors
        }
    except Exception as e:
        return {
            "status": "error",
            "errors": [f"File processing error: {str(e)}"]
        }
