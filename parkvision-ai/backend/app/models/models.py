from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    uploads = relationship("Upload", back_populates="user", cascade="all, delete-orphan")

class Upload(Base):
    __tablename__ = "uploads"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    filename = Column(String(500), nullable=False)
    file_type = Column(String(20), nullable=False)  # image|video
    file_path = Column(String(1000), nullable=False)
    upload_time = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="uploads")
    detection = relationship("Detection", back_populates="upload", uselist=False, cascade="all, delete-orphan")

class Detection(Base):
    __tablename__ = "detections"
    id = Column(Integer, primary_key=True)
    upload_id = Column(Integer, ForeignKey("uploads.id", ondelete="CASCADE"))
    occupied_count = Column(Integer, default=0)
    vacant_count = Column(Integer, default=0)
    occupancy_rate = Column(Float, default=0.0)
    processed_file_path = Column(String(1000))
    details = Column(JSON, default=dict)
    upload = relationship("Upload", back_populates="detection")

class ParkingSlot(Base):
    __tablename__ = "parking_slots"
    id = Column(Integer, primary_key=True)
    slot_name = Column(String(120), nullable=False)
    coordinates = Column(JSON, nullable=False)  # [[x,y],...]
    camera_id = Column(String(120), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
