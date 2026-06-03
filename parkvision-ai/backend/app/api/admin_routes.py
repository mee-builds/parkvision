from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.models import User, Upload, Detection
from app.auth.security import require_admin
from app.core.schemas import UserOut

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/users", response_model=list[UserOut])
def users(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return db.query(User).order_by(User.created_at.desc()).all()

@router.get("/analytics")
def analytics(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    total_users = db.query(func.count(User.id)).scalar()
    total_uploads = db.query(func.count(Upload.id)).scalar()
    total_images = db.query(func.count(Upload.id)).filter(Upload.file_type == "image").scalar()
    total_videos = db.query(func.count(Upload.id)).filter(Upload.file_type == "video").scalar()
    avg_occ = db.query(func.avg(Detection.occupancy_rate)).scalar() or 0.0
    return {
        "total_users": total_users,
        "total_uploads": total_uploads,
        "total_images": total_images,
        "total_videos": total_videos,
        "average_occupancy": round(float(avg_occ), 2),
    }

@router.delete("/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    u = db.query(User).get(user_id)
    if u:
        db.delete(u); db.commit()
    return {"ok": True}
