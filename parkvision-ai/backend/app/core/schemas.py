from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_admin: bool
    created_at: datetime
    class Config: from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class DetectionOut(BaseModel):
    id: int
    upload_id: int
    occupied_count: int
    vacant_count: int
    occupancy_rate: float
    processed_file_path: str
    class Config: from_attributes = True

class UploadOut(BaseModel):
    id: int
    filename: str
    file_type: str
    upload_time: datetime
    detection: Optional[DetectionOut] = None
    class Config: from_attributes = True

class ParkingSlotIn(BaseModel):
    slot_name: str
    coordinates: List[List[float]]
    camera_id: Optional[str] = None
