# main.py
import os, json, uuid, shutil
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List

app = FastAPI(title="AstroScan API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# ── Request/Response models ───────────────────────────────────────────────
class AuthenticityRequest(BaseModel):
    file_path: str

class DetectRequest(BaseModel):
    file_paths: List[str]

class TrajectoryRequest(BaseModel):
    detections: List[dict]

class ExplainRequest(BaseModel):
    result: dict

# ── POST /upload ──────────────────────────────────────────────────────────
@app.post("/upload")
async def upload(files: List[UploadFile] = File(...)):
    if len(files) < 3:
        raise HTTPException(400, "Minimum 3 frames required")

    session_id = str(uuid.uuid4())[:8]
    session_dir = UPLOAD_DIR / session_id
    session_dir.mkdir()

    saved = []
    for f in files:
        ext = Path(f.filename).suffix.lower()
        if ext not in ['.fits', '.fit', '.tiff', '.tif', '.png', '.jpg', '.jpeg']:
            raise HTTPException(400, f"Unsupported file type: {ext}")
        dest = session_dir / f.filename
        with open(dest, "wb") as out:
            shutil.copyfileobj(f.file, out)
        saved.append(str(dest))

    return {
        "session_id" : session_id,
        "file_paths" : saved,
        "file_count" : len(saved),
        "message"    : "Upload successful"
    }

# ── POST /authenticity ────────────────────────────────────────────────────
@app.post("/authenticity")
async def authenticity(req: AuthenticityRequest):
    if not Path(req.file_path).exists():
        raise HTTPException(404, "File not found")
    # Stub — real logic in Step 16
    return {
        "file_path"  : req.file_path,
        "is_valid"   : True,
        "verdict"    : "Authentic",
        "confidence" : 0.95,
        "reason"     : None
    }

# ── POST /detect ──────────────────────────────────────────────────────────
@app.post("/detect")
async def detect(req: DetectRequest):
    if len(req.file_paths) < 3:
        raise HTTPException(400, "Minimum 3 frames required")
    for fp in req.file_paths:
        if not Path(fp).exists():
            raise HTTPException(404, f"File not found: {fp}")
    # Stub — real logic in Step 17
    return {
        "file_paths"  : req.file_paths,
        "candidates"  : [],
        "n_candidates": 0,
        "message"     : "Detection stub — pipeline not yet wired"
    }

# ── POST /trajectory ──────────────────────────────────────────────────────
@app.post("/trajectory")
async def trajectory(req: TrajectoryRequest):
    if not req.detections:
        raise HTTPException(400, "No detections provided")
    # Stub — real logic in Step 18
    return {
        "detections"      : req.detections,
        "trajectory"      : [],
        "velocity_arcsec" : None,
        "orbital_family"  : None,
        "message"         : "Trajectory stub — PINN not yet wired"
    }

# ── POST /explain ─────────────────────────────────────────────────────────
@app.post("/explain")
async def explain(req: ExplainRequest):
    # Stub — Claude API wired in Step 19
    return {
        "explanation": "AI explanation stub — Claude API not yet wired",
        "result"     : req.result
    }

# ── GET /export/pdf ───────────────────────────────────────────────────────
@app.get("/export/pdf")
async def export_pdf():
    # Stub — Step 20
    raise HTTPException(501, "PDF export not yet implemented")

# ── GET /export/csv ───────────────────────────────────────────────────────
@app.get("/export/csv")
async def export_csv():
    # Stub — Step 20
    raise HTTPException(501, "CSV export not yet implemented")

# ── Health check ──────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0"}