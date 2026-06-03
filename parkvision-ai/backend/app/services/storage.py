import os, uuid, shutil
from fastapi import UploadFile
from app.core.config import settings

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.OUTPUT_DIR, exist_ok=True)

def save_upload(file: UploadFile, subdir: str = "") -> tuple[str, str]:
    folder = os.path.join(settings.UPLOAD_DIR, subdir) if subdir else settings.UPLOAD_DIR
    os.makedirs(folder, exist_ok=True)
    ext = os.path.splitext(file.filename or "")[1].lower()
    name = f"{uuid.uuid4().hex}{ext}"
    path = os.path.join(folder, name)
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return path, name

def output_path(original_name: str, suffix: str = "_out") -> str:
    base, ext = os.path.splitext(original_name)
    return os.path.join(settings.OUTPUT_DIR, f"{base}{suffix}{ext}")
