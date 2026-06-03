import os
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Upload, Detection, ParkingSlot
from app.auth.security import get_current_user
from app.services.storage import save_upload, output_path
from app.detection.yolo_detector import detect_image, detect_video
from app.core.schemas import DetectionOut

router = APIRouter(prefix="/detect", tags=["detect"])

IMG_EXT = {".jpg", ".jpeg", ".png"}
VID_EXT = {".mp4", ".avi", ".mov"}

def _user_slots(db: Session, user_id: int):
    rows = db.query(ParkingSlot).filter(ParkingSlot.user_id == user_id).all()
    return [{"id": r.id, "slot_name": r.slot_name, "coordinates": r.coordinates} for r in rows]

@router.post("/image", response_model=DetectionOut)
def detect_image_route(file: UploadFile = File(...), db: Session = Depends(get_db),
                       user: User = Depends(get_current_user)):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in IMG_EXT: raise HTTPException(400, "Unsupported image type")
    path, name = save_upload(file, "images")
    up = Upload(user_id=user.id, filename=file.filename or name,
                file_type="image", file_path=path)
    db.add(up); db.commit(); db.refresh(up)
    out_path = output_path(name)
    result = detect_image(path, out_path, _user_slots(db, user.id))
    det = Detection(upload_id=up.id, occupied_count=result["occupied_count"],
                    vacant_count=result["vacant_count"],
                    occupancy_rate=result["occupancy_rate"],
                    processed_file_path=out_path,
                    details={"detections": result["detections"]})
    db.add(det); db.commit(); db.refresh(det)
    return det

@router.post("/video", response_model=DetectionOut)
def detect_video_route(file: UploadFile = File(...), db: Session = Depends(get_db),
                       user: User = Depends(get_current_user)):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in VID_EXT: raise HTTPException(400, "Unsupported video type")
    path, name = save_upload(file, "videos")
    up = Upload(user_id=user.id, filename=file.filename or name,
                file_type="video", file_path=path)
    db.add(up); db.commit(); db.refresh(up)
    base, _ = os.path.splitext(name)
    out_path = output_path(base + ".mp4")
    result = detect_video(path, out_path, _user_slots(db, user.id))
    det = Detection(upload_id=up.id, occupied_count=result["occupied_count"],
                    vacant_count=result["vacant_count"],
                    occupancy_rate=result["occupancy_rate"],
                    processed_file_path=out_path,
                    details={"frames_processed": result.get("frames_processed", 0)})
    db.add(det); db.commit(); db.refresh(det)
    return det
