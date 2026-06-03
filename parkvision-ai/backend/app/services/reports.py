import csv, io, os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from app.models.models import Detection, Upload

def build_csv(detections: list[Detection]) -> bytes:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Date", "File", "Occupied", "Vacant", "Occupancy %"])
    for d in detections:
        up = d.upload
        w.writerow([up.upload_time.isoformat(), up.filename,
                    d.occupied_count, d.vacant_count, d.occupancy_rate])
    return buf.getvalue().encode()

def build_pdf(detection: Detection) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    W, H = A4
    c.setFont("Helvetica-Bold", 18)
    c.drawString(40, H-50, "ParkVision AI — Detection Report")
    c.setFont("Helvetica", 11)
    up = detection.upload
    y = H-90
    for line in [
        f"File: {up.filename}",
        f"Type: {up.file_type}",
        f"Uploaded: {up.upload_time.isoformat()}",
        f"Occupied: {detection.occupied_count}",
        f"Vacant: {detection.vacant_count}",
        f"Occupancy rate: {detection.occupancy_rate}%",
    ]:
        c.drawString(40, y, line); y -= 18
    img_path = detection.processed_file_path
    if img_path and os.path.exists(img_path) and img_path.lower().endswith((".jpg",".jpeg",".png")):
        try:
            c.drawImage(ImageReader(img_path), 40, 120, width=W-80, height=y-160,
                        preserveAspectRatio=True, anchor='n')
        except Exception:
            pass
    c.showPage(); c.save()
    return buf.getvalue()
