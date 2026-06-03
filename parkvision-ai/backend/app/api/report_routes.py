from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Upload, Detection
from app.auth.security import get_current_user
from app.services.reports import build_pdf, build_csv

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/pdf/{upload_id}")
def pdf(upload_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    up = db.query(Upload).filter(Upload.id == upload_id, Upload.user_id == user.id).first()
    if not up or not up.detection: raise HTTPException(404, "Not found")
    data = build_pdf(up.detection)
    return Response(content=data, media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="report_{upload_id}.pdf"'})

@router.get("/csv")
def csv_all(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    dets = db.query(Detection).join(Upload).filter(Upload.user_id == user.id).all()
    data = build_csv(dets)
    return Response(content=data, media_type="text/csv",
                    headers={"Content-Disposition": 'attachment; filename="detections.csv"'})
