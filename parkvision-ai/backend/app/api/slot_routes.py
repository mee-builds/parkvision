from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import ParkingSlot, User
from app.auth.security import get_current_user
from app.core.schemas import ParkingSlotIn

router = APIRouter(prefix="/slots", tags=["slots"])

@router.get("")
def list_slots(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(ParkingSlot).filter(ParkingSlot.user_id == user.id).all()

@router.post("")
def create_slot(payload: ParkingSlotIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    s = ParkingSlot(slot_name=payload.slot_name, coordinates=payload.coordinates,
                    camera_id=payload.camera_id, user_id=user.id)
    db.add(s); db.commit(); db.refresh(s)
    return s

@router.delete("/{slot_id}")
def delete_slot(slot_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    s = db.query(ParkingSlot).filter(ParkingSlot.id == slot_id, ParkingSlot.user_id == user.id).first()
    if not s: raise HTTPException(404, "Not found")
    db.delete(s); db.commit()
    return {"ok": True}
