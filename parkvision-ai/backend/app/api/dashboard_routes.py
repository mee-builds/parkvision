from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database.session import get_db
from app.models.models import Upload, Detection, User
from app.auth.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/stats")
def stats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(Upload).filter(Upload.user_id == user.id)
    total_uploads = q.count()
    images = q.filter(Upload.file_type == "image").count()
    videos = q.filter(Upload.file_type == "video").count()
    avg_occ = (db.query(func.avg(Detection.occupancy_rate))
               .join(Upload).filter(Upload.user_id == user.id).scalar() or 0.0)
    vacant = (db.query(func.sum(Detection.vacant_count))
              .join(Upload).filter(Upload.user_id == user.id).scalar() or 0)
    return {
        "total_uploads": total_uploads,
        "total_images": images,
        "total_videos": videos,
        "average_occupancy": round(float(avg_occ), 2),
        "vacant_detected": int(vacant),
    }
