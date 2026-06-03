import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.database.session import Base, engine
from app.models import models  # noqa: register
from app.api import (auth_routes, detect_routes, history_routes,
                     report_routes, slot_routes, admin_routes, dashboard_routes)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="ParkVision AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",")],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
app.mount("/outputs", StaticFiles(directory=settings.OUTPUT_DIR), name="outputs")

for r in [auth_routes.router, detect_routes.router, history_routes.router,
          report_routes.router, slot_routes.router, admin_routes.router,
          dashboard_routes.router]:
    app.include_router(r)

@app.get("/health")
def health(): return {"status": "ok"}

# ── Debug endpoint: test edge-density analysis on a specific output image ──────
# GET /debug/slots-test?image=<filename_in_outputs>
# Returns raw edge density scores for up to 3 hardcoded test polygons.
# Useful for verifying the detector works before annotating real slots.
@app.get("/debug/slots-test")
def debug_slots_test(image: str = ""):
    import cv2, numpy as np, os
    from app.detection.yolo_detector import _analyse_slot, _run_yolo, _dynamic_imgsz
    path = os.path.join(settings.OUTPUT_DIR, image) if image else None
    # Fall back to first available output image
    if not path or not os.path.exists(path):
        files = [f for f in os.listdir(settings.OUTPUT_DIR) if f.endswith((".jpg",".png"))]
        if not files:
            return {"error": "No output images found. Run a detection first."}
        path = os.path.join(settings.OUTPUT_DIR, files[0])
    img = cv2.imread(path)
    if img is None:
        return {"error": f"Cannot read {path}"}
    h, w = img.shape[:2]
    # Build 3 test slots across the image (top-left, centre, bottom-right)
    dw, dh = w // 6, h // 6
    test_polys = [
        [[dw, dh], [dw*2, dh], [dw*2, dh*2], [dw, dh*2]],
        [[w//2 - dw, h//2 - dh], [w//2 + dw, h//2 - dh], [w//2 + dw, h//2 + dh], [w//2 - dw, h//2 + dh]],
        [[w - dw*2, h - dh*2], [w - dw, h - dh*2], [w - dw, h - dh], [w - dw*2, h - dh]],
    ]
    results = []
    for i, poly in enumerate(test_polys):
        is_occ, score = _analyse_slot(img, poly)
        results.append({"test_slot": i+1, "is_occupied": is_occ, "score": score})
    # Also test raw YOLO count
    try:
        vehicles = _run_yolo(img)
        yolo_count = len(vehicles)
        yolo_boxes = [{"x1":x1,"y1":y1,"x2":x2,"y2":y2,"conf":round(c,3)} for x1,y1,x2,y2,c,_ in vehicles]
    except Exception as ex:
        yolo_count = -1; yolo_boxes = [str(ex)]
    return {
        "image": os.path.basename(path),
        "resolution": f"{w}x{h}",
        "edge_analysis_test_slots": results,
        "yolo_vehicle_count": yolo_count,
        "yolo_boxes": yolo_boxes,
    }
