from __future__ import annotations
import os
import cv2
import numpy as np
from typing import List, Tuple, Optional
from ultralytics import YOLO
from app.core.config import settings

VEHICLE_CLASSES = {2, 3, 5, 7}   # Car, motorcycle, bus, truck (COCO)
COLOR_OCCUPIED  = (0, 0, 255)     # Red
COLOR_VACANT    = (0, 210, 60)    # Green

# Typical hex background values extracted from UI vector parking assets
ASPHALT_COLOR_BGR = [83, 89, 92] 

_model: Optional[YOLO] = None

def get_model() -> YOLO:
    global _model
    if _model is None:
        try:
            _model = YOLO(settings.YOLO_MODEL)
        except Exception:
            # Safe fallback if configuration settings are missing locally
            _model = YOLO("yolov8n.pt")
    return _model

def _dynamic_imgsz(img: np.ndarray) -> int:
    max_dim = max(img.shape[:2])
    if max_dim >= 2000: return 1280
    if max_dim >= 1000: return 960
    return 640

def _check_slot_occupancy_yolo(poly: List[List[float]], vehicle_boxes: List[Tuple[int, int, int, int, float]]) -> Tuple[bool, float]:
    """Calculates polygon intersections for real photorealistic tracking feeds."""
    slot_pts = np.array(poly, dtype=np.int32)
    sx, sy, sw, sh = cv2.boundingRect(slot_pts)
    if sw <= 0 or sh <= 0: return False, 0.0
        
    slot_mask = np.zeros((sh, sw), dtype=np.uint8)
    cv2.fillPoly(slot_mask, [slot_pts - [sx, sy]], 255)
    slot_area = np.count_nonzero(slot_mask)
    if slot_area == 0: return False, 0.0

    max_overlap_ratio = 0.0
    best_conf = 0.0

    for vx1, vy1, vx2, vy2, conf in vehicle_boxes:
        ix1 = max(sx, vx1)
        iy1 = max(sy, vy1)
        ix2 = min(sx + sw, vx2)
        iy2 = min(sy + sh, vy2)
        
        if ix2 > ix1 and iy2 > iy1:
            intersect_mask = slot_mask[iy1 - sy : iy2 - sy, ix1 - sx : ix2 - sx]
            overlap_px = np.count_nonzero(intersect_mask)
            overlap_ratio = overlap_px / slot_area
            
            if overlap_ratio > max_overlap_ratio:
                max_overlap_ratio = overlap_ratio
                best_conf = conf

    return (max_overlap_ratio > 0.30), round(best_conf, 3)

def _check_slot_occupancy_vector(img_bgr: np.ndarray, poly: List[List[float]]) -> Tuple[bool, float]:
    """Fallback engine designed to accurately measure flat vector illustrations."""
    pts = np.array(poly, dtype=np.int32)
    x, y, w, h = cv2.boundingRect(pts)
    
    x, y = max(0, x), max(0, y)
    x2, y2 = min(img_bgr.shape[1], x + w), min(img_bgr.shape[0], y + h)
    if x2 <= x or y2 <= y: return False, 0.0

    roi_bgr = img_bgr[y:y2, x:x2]
    shifted = pts - np.array([x, y])
    mask = np.zeros(roi_bgr.shape[:2], dtype=np.uint8)
    cv2.fillPoly(mask, [shifted], 255)
    
    total_px = int(np.count_nonzero(mask))
    if total_px == 0: return False, 0.0

    # Match against background canvas color variations
    pixels = roi_bgr[mask > 0]
    bg_color = np.array(ASPHALT_COLOR_BGR, dtype=np.float32)
    distances = np.linalg.norm(pixels - bg_color, axis=1)
    
    # Identify non-gray asset items inside the bounding coordinates
    non_bg_pixels = np.sum(distances > 15.0)
    non_bg_ratio = float(non_bg_pixels) / total_px

    # Text filter to ignore flat UI signs ("P", Handicap)
    roi_gray = cv2.cvtColor(roi_bgr, cv2.COLOR_BGR2GRAY)
    white_ratio = np.sum(roi_gray > 220) / max(roi_gray.size, 1)
    
    if white_ratio > 0.18: 
        return False, 1.0  # It's an empty slot containing a text overlay graphics icon

    is_occupied = non_bg_ratio > 0.08
    return is_occupied, round(min(non_bg_ratio / 0.30, 1.0), 3)


# ─────────────────────────────────────────────────────────────────────────────
# Public Core API Interfacing
# ─────────────────────────────────────────────────────────────────────────────
def detect_frame(img: np.ndarray, slots: Optional[List[dict]] = None) -> Tuple[np.ndarray, dict]:
    """Process a single image frame using an adaptive hybrid approach."""
    model = get_model()
    imgsz = _dynamic_imgsz(img)
    
    # Run YOLO inference
    results = model(img, imgsz=imgsz, conf=0.25, verbose=False)[0]
    
    vehicle_boxes = []
    for box in results.boxes:
        if int(box.cls[0]) in VEHICLE_CLASSES:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            conf = float(box.conf[0])
            vehicle_boxes.append((x1, y1, x2, y2, conf))

    # Determine asset category: Fallback to vector tracking if no real cars found
    is_vector_graphic = len(vehicle_boxes) == 0 and slots is not None

    detections: List[dict] = []
    annotated_img = img.copy()

    # ── CASE 1: COORDINATES PROVIDED ──────────────────────────────────────────
    if slots:
        for s in slots:
            poly = s["coordinates"]
            
            if is_vector_graphic:
                is_occupied, confidence = _check_slot_occupancy_vector(img, poly)
            else:
                is_occupied, confidence = _check_slot_occupancy_yolo(poly, vehicle_boxes)

            color = COLOR_OCCUPIED if is_occupied else COLOR_VACANT
            pts = np.array(poly, dtype=np.int32)

            # Mask transparency composition
            overlay = annotated_img.copy()
            cv2.fillPoly(overlay, [pts], color)
            cv2.addWeighted(overlay, 0.25, annotated_img, 0.75, 0, annotated_img)
            cv2.polylines(annotated_img, [pts], True, color, 2)

            cx = int(np.mean(pts[:, 0]))
            cy = int(np.mean(pts[:, 1]))
            label = f"{s['slot_name']}: {'OCC' if is_occupied else 'VAC'}"
            cv2.putText(annotated_img, label, (cx - 25, cy), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1, cv2.LINE_AA)

            detections.append({
                "slot_id": s.get("id"),
                "slot_name": s["slot_name"],
                "status": "occupied" if is_occupied else "vacant",
                "confidence": confidence,
            })

    # ── CASE 2: RAW CAD ENGINES / NO DEFINED SLOTS ───────────────────────────
    else:
        for idx, (x1, y1, x2, y2, conf) in enumerate(vehicle_boxes):
            cv2.rectangle(annotated_img, (x1, y1), (x2, y2), COLOR_OCCUPIED, 2)
            detections.append({
                "slot_id": idx + 1, "slot_name": f"V{idx+1}",
                "status": "occupied", "confidence": round(conf, 3)
            })

    occupied_count = sum(1 for d in detections if d["status"] == "occupied")
    vacant_count = sum(1 for d in detections if d["status"] == "vacant")
    total = occupied_count + vacant_count
    rate = (occupied_count / total * 100.0) if total else 0.0

    return annotated_img, {
        "occupied_count": occupied_count,
        "vacant_count": vacant_count,
        "occupancy_rate": round(rate, 2),
        "detections": detections,
    }

def detect_image(image_path: str, output_path: str, slots: Optional[List[dict]] = None) -> dict:
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")
    annotated_img, summary = detect_frame(img, slots)
    cv2.imwrite(output_path, annotated_img)
    return summary

def detect_video(video_path: str, output_path: str, slots: Optional[List[dict]] = None, sample_every: int = 5) -> dict:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Could not open video stream source target.")

    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(output_path, fourcc, fps, (w, h))

    occ_acc = vac_acc = frames_done = frame_idx = 0
    last_annotated_frame = None

    while True:
        ok, frame = cap.read()
        if not ok: break

        if frame_idx % sample_every == 0:
            # Fixed: Directly passing the frame matrix instead of path strings
            annotated_frame, res = detect_frame(frame, slots)
            occ_acc += res["occupied_count"]
            vac_acc += res["vacant_count"]
            frames_done += 1
            last_annotated_frame = annotated_frame

        out.write(last_annotated_frame if last_annotated_frame is not None else frame)
        frame_idx += 1

    cap.release()
    out.release()
    
    total = occ_acc + vac_acc
    return {
        "occupied_count": int(round(occ_acc / max(frames_done, 1))),
        "vacant_count": int(round(vac_acc / max(frames_done, 1))),
        "occupancy_rate": round((occ_acc / total * 100.0) if total else 0.0, 2),
        "detections": [],
        "frames_processed": frames_done,
    }