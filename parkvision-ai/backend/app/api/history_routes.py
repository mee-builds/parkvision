from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse
import os
from app.database.session import get_db
from app.models.models import Upload, Detection, User
from app.auth.security import get_current_user
from app.core.schemas import UploadOut

router = APIRouter(prefix="/history", tags=["history"])

@router.get("", response_model=list[UploadOut])
def list_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Upload).filter(Upload.user_id == user.id).order_by(Upload.upload_time.desc()).all()

@router.get("/{upload_id}", response_model=UploadOut)
def get_one(upload_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    up = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == user.id).first()
    if not up: raise HTTPException(404, "Not found")
    return up

@router.delete("/{upload_id}")
def delete_one(upload_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    up = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == user.id).first()
    if not up: raise HTTPException(404, "Not found")
    db.delete(up); db.commit()
    return {"ok": True}

@router.get("/{upload_id}/file")
def download_processed(upload_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    up = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == user.id).first()
    if not up or not up.detection: raise HTTPException(404, "Not found")
    path = up.detection.processed_file_path
    if not path or not os.path.exists(path): raise HTTPException(404, "File missing")
    return FileResponse(path)
