from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File
from typing import List
from ..deps import get_current_user
from ..db import get_database
from ..models import UserUpdateRequest, Achievement, ProfileResponse
from bson import ObjectId
from datetime import datetime
import base64
import io

router = APIRouter(prefix="/api/profile", tags=["Profile"])

@router.get("", response_model=ProfileResponse)
async def get_profile(user: dict = Depends(get_current_user)):
    """Get user profile with professional info and achievements"""
    try:
        user_id = str(user.get('_id', ''))
        db = get_database()
        
        profile = await db.users.find_one({"_id": ObjectId(user_id)})
        
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found"
            )
        
        return ProfileResponse(
            id=str(profile["_id"]),
            name=profile["name"],
            dob=profile["dob"],
            email=profile["email"],
            phone=profile["phone"],
            registration_number=profile["registration_number"],
            passout_year=profile["passout_year"],
            department=profile["department"],
            role=profile["role"],
            membership_status=profile["membership_status"],
            profile_photo_url=profile.get("profile_photo_url"),
            professional=profile.get("professional"),
            achievements=profile.get("achievements", []),
            joined_at=profile["joined_at"]
        )
    except Exception as e:
        print(f"❌ Error fetching profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch profile")

@router.put("")
async def update_profile(request: UserUpdateRequest, user: dict = Depends(get_current_user)):
    """Update user profile"""
    try:
        user_id = str(user.get('_id', ''))
        db = get_database()
        
        update_data = {}
        
        if request.name:
            update_data["name"] = request.name
        if request.phone:
            update_data["phone"] = request.phone
        if request.dob:
            update_data["dob"] = request.dob
        if request.profile_photo_url:
            update_data["profile_photo_url"] = request.profile_photo_url
        
        if request.workplace or request.designation or request.industry or request.skills:
            update_data["professional"] = {
                "workplace": request.workplace or "",
                "designation": request.designation or "",
                "industry": request.industry or "",
                "skills": request.skills or []
            }
        
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        updated_profile = await db.users.find_one({"_id": ObjectId(user_id)})
        
        return {
            "success": True,
            "message": "Profile updated successfully",
            "user": {
                "id": str(updated_profile["_id"]),
                "name": updated_profile["name"],
                "email": updated_profile["email"],
                "phone": updated_profile["phone"],
                "profile_photo_url": updated_profile.get("profile_photo_url"),
                "professional": updated_profile.get("professional"),
                "achievements": updated_profile.get("achievements", [])
            }
        }
    except Exception as e:
        print(f"❌ Error updating profile: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update profile")

@router.post("/upload-photo")
async def upload_profile_photo(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    """Upload profile photo"""
    try:
        if not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File must be an image"
            )
        
        contents = await file.read()
        
        if len(contents) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Image size must be less than 5MB"
            )
        
        photo_data = base64.b64encode(contents).decode('utf-8')
        photo_url = f"data:{file.content_type};base64,{photo_data}"
        
        user_id = str(user.get('_id', ''))
        db = get_database()
        
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"profile_photo_url": photo_url}}
        )
        
        return {"success": True, "message": "Photo uploaded successfully"}
    except Exception as e:
        print(f"❌ Error uploading photo: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to upload photo")

@router.post("/achievement")
async def add_achievement(request: Achievement, user: dict = Depends(get_current_user)):
    """Add achievement/certification"""
    try:
        user_id = str(user.get('_id', ''))
        db = get_database()
        
        achievement = {
            "title": request.title,
            "description": request.description or "",
            "certification_url": request.certification_url or "",
            "date": request.date or datetime.utcnow()
        }
        
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$push": {"achievements": achievement}}
        )
        
        return {"success": True, "message": "Achievement added successfully"}
    except Exception as e:
        print(f"❌ Error adding achievement: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add achievement")

@router.delete("/achievement/{achievement_id}")
async def delete_achievement(achievement_id: str, user: dict = Depends(get_current_user)):
    """Delete achievement"""
    try:
        user_id = str(user.get('_id', ''))
        db = get_database()
        
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"achievements": {"_id": ObjectId(achievement_id) if ObjectId.is_valid(achievement_id) else None}}}
        )
        
        return {"success": True, "message": "Achievement deleted successfully"}
    except Exception as e:
        print(f"❌ Error deleting achievement: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete achievement")

@router.post("/upload-achievement-cert")
async def upload_achievement_cert(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    """Upload achievement certification file"""
    try:
        contents = await file.read()
        
        if len(contents) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File size must be less than 10MB"
            )
        
        cert_data = base64.b64encode(contents).decode('utf-8')
        cert_url = f"data:{file.content_type};base64,{cert_data}"
        
        return {"success": True, "url": cert_url}
    except Exception as e:
        print(f"❌ Error uploading certificate: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to upload certificate")
