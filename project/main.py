import os
import uuid
import json
import shutil
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import bcrypt

from pipeline import run_pipeline
from cnn_inference import load_model, predict_patch
from pinn_inference import run_pinn
from authenticity import run_authenticity_check
from explain import run_explanation
from export import export_csv, export_pdf
from astropy.io import fits
import numpy as np

app = FastAPI(title="AstroScan API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR  = Path("uploads")
EXPORT_DIR  = Path("exports")
UPLOAD_DIR.mkdir(exist_ok=True)
EXPORT_DIR.mkdir(exist_ok=True)

# Load CNN model once at startup
cnn_model, cnn_device = load_model("models/astrocnn_v2.pth")
# In-memory session store
sessions = {}

# ── User store (JSON file) ────────────────────────────────────────────────
USERS_FILE = Path("users.json")

def _load_users():
    if USERS_FILE.exists():
        with open(USERS_FILE, "r") as f:
            return json.load(f)
    return {}

def _save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=2)

# ── Request models ────────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class AuthenticityRequest(BaseModel):
    file_path: str

class DetectRequest(BaseModel):
    file_paths: List[str]

class TrajectoryRequest(BaseModel):
    detections: List[dict]

class ExplainRequest(BaseModel):
    result: dict

# ── POST /register ────────────────────────────────────────────────────────
@app.post("/register")
async def register(req: RegisterRequest):
    if not req.name or len(req.name.strip()) < 2:
        raise HTTPException(400, "Name must be at least 2 characters")
    if not req.email or "@" not in req.email:
        raise HTTPException(400, "Invalid email address")
    if not req.password or len(req.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")

    users = _load_users()
    email_lower = req.email.lower().strip()

    if email_lower in users:
        raise HTTPException(409, "An account with this email already exists")

    hashed = bcrypt.hashpw(req.password.encode("utf-8"), bcrypt.gensalt())
    users[email_lower] = {
        "name": req.name.strip(),
        "email": email_lower,
        "password_hash": hashed.decode("utf-8"),
    }
    _save_users(users)

    return {
        "message": "Account created successfully",
        "user": {"name": req.name.strip(), "email": email_lower},
    }

# ── POST /login ───────────────────────────────────────────────────────────
@app.post("/login")
async def login(req: LoginRequest):
    if not req.email or not req.password:
        raise HTTPException(400, "Email and password are required")

    users = _load_users()
    email_lower = req.email.lower().strip()

    user = users.get(email_lower)
    if not user:
        raise HTTPException(401, "Invalid email or password")

    if not bcrypt.checkpw(req.password.encode("utf-8"), user["password_hash"].encode("utf-8")):
        raise HTTPException(401, "Invalid email or password")

    return {
        "message": "Login successful",
        "user": {"name": user["name"], "email": user["email"]},
    }

# ── POST /upload ──────────────────────────────────────────────────────────
@app.post("/upload")
async def upload(files: List[UploadFile] = File(...)):
    if len(files) < 3:
        raise HTTPException(400, "Minimum 3 frames required")

    session_id  = str(uuid.uuid4())[:8]
    session_dir = UPLOAD_DIR / session_id
    session_dir.mkdir(exist_ok = True)

    saved = []
    for f in files:
        ext = Path(f.filename).suffix.lower()
        if ext not in ['.fits', '.fit', '.tiff', '.tif', '.png', '.jpg', '.jpeg']:
            raise HTTPException(400, f"Unsupported file type: {ext}")
        dest = session_dir / f.filename
        with open(dest, "wb") as out:
            shutil.copyfileobj(f.file, out)
        saved.append(str(dest))

    sessions[session_id] = {"file_paths": saved}

    return {
        "session_id": session_id,
        "file_paths": saved,
        "file_count": len(saved),
        "message"   : "Upload successful"
    }

# ── POST /authenticity ────────────────────────────────────────────────────
@app.post("/authenticity")
async def authenticity(req: AuthenticityRequest):
    if not Path(req.file_path).exists():
        raise HTTPException(404, "File not found")

    result = run_authenticity_check(req.file_path)
    return result

# ── POST /detect ──────────────────────────────────────────────────────────
@app.post("/detect")
async def detect(req: DetectRequest):
    if len(req.file_paths) < 3:
        raise HTTPException(400, "Minimum 3 frames required")
    for fp in req.file_paths:
        if not Path(fp).exists():
            raise HTTPException(404, f"File not found: {fp}")

    # Run DIP pipeline
    candidates = run_pipeline(req.file_paths)

    # Run CNN on each candidate using middle frame
    mid_frame_path = req.file_paths[len(req.file_paths) // 2]
    try:
        frame_data = fits.getdata(mid_frame_path).astype(np.float32)
    except Exception:
        import cv2
        frame_data = cv2.imread(mid_frame_path, cv2.IMREAD_GRAYSCALE).astype(np.float32)

    enriched = []
    for c in candidates:
        label, confidence = predict_patch(
            frame_data, c["mean_x"], c["mean_y"], cnn_model, cnn_device)
        enriched.append({**c, "label": label, "confidence": confidence})

    return {
        "file_paths"  : req.file_paths,
        "candidates"  : enriched,
        "n_candidates": len(enriched)
    }

# ── POST /trajectory ──────────────────────────────────────────────────────
@app.post("/trajectory")
async def trajectory(req: TrajectoryRequest):
    if not req.detections:
        raise HTTPException(400, "No detections provided")

    # Expect each detection to have t_sec, ra_deg, dec_deg
    try:
        ts   = [d["t_sec"]  for d in req.detections]
        ras  = [d["ra_deg"] for d in req.detections]
        decs = [d["dec_deg"] for d in req.detections]
    except KeyError as e:
        raise HTTPException(400, f"Missing field in detection: {e}")

    result = run_pinn(ts, ras, decs)
    return result

# ── POST /explain ─────────────────────────────────────────────────────────
@app.post("/explain")
async def explain(req: ExplainRequest):
    try:
        explanation = run_explanation(req.result)
    except Exception as e:
        raise HTTPException(500, f"LLM API error: {str(e)}")
    return {"explanation": explanation}

# ── GET /export/csv ───────────────────────────────────────────────────────
@app.get("/export/csv")
async def get_csv(session_id: str):
    out_path = str(EXPORT_DIR / f"{session_id}_results.csv")
    session  = sessions.get(session_id, {})
    export_csv(session, out_path)
    return FileResponse(out_path, media_type="text/csv",
                        filename="astroscan_results.csv")

# ── GET /export/pdf ───────────────────────────────────────────────────────
@app.get("/export/pdf")
async def get_pdf(session_id: str):
    out_path = str(EXPORT_DIR / f"{session_id}_report.pdf")
    session  = sessions.get(session_id, {})
    export_pdf(session, out_path)
    return FileResponse(out_path, media_type="application/pdf",
                        filename="astroscan_report.pdf")

# ── GET /health ───────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0", "cnn": "loaded"}