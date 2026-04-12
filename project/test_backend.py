import requests
import os
import json
BASE = "http://127.0.0.1:8000"

# ── Test 1: Health ────────────────────────────────────────────────────────
r = requests.get(f"{BASE}/health")
print(f"[1] Health: {r.json()}")

import glob

fits_files = glob.glob("try/*.fits")

print("Found FITS:", len(fits_files))
print("Files:", fits_files)

# Ensure exactly 3 files
fits_files = fits_files[:3]

files = [("files", (os.path.basename(f), open(f, "rb"))) for f in fits_files]
r = requests.post(f"{BASE}/upload", files=files)
print(f"[2] Upload status: {r.status_code}")
upload_result = r.json()
print(f"    session_id : {upload_result.get('session_id')}")
print(f"    file_count : {upload_result.get('file_count')}")
file_paths  = upload_result.get("file_paths", [])
session_id  = upload_result.get("session_id")

# ── Test 3: Authenticity ──────────────────────────────────────────────────
if file_paths:
    r = requests.post(f"{BASE}/authenticity",
                      json={"file_path": file_paths[0]})
    print(f"[3] Authenticity status: {r.status_code}")
    print(f"    {r.json()}")

# ── Test 4: Detect ────────────────────────────────────────────────────────
if file_paths:
    r = requests.post(f"{BASE}/detect", json={"file_paths": file_paths})
    print(f"[4] Detect status: {r.status_code}")
    detect_result = r.json()
    print(f"    n_candidates: {detect_result.get('n_candidates')}")
    if detect_result.get('candidates'):
        print(f"    first candidate: {detect_result['candidates'][0]}")

# ── Test 5: Trajectory ────────────────────────────────────────────────────
detections = [
    {"t_sec": 0,   "ra_deg": 246.587, "dec_deg": -32.215},
    {"t_sec": 30,  "ra_deg": 246.596, "dec_deg": -32.212},
    {"t_sec": 60,  "ra_deg": 246.605, "dec_deg": -32.209},
    {"t_sec": 90,  "ra_deg": 246.614, "dec_deg": -32.206},
    {"t_sec": 120, "ra_deg": 246.623, "dec_deg": -32.203},
]
r = requests.post(f"{BASE}/trajectory", json={"detections": detections})
print(f"[5] Trajectory status: {r.status_code}")
traj = r.json()
print(f"    velocity_total  : {traj.get('velocity_total')}")
print(f"    converged       : {traj.get('converged')}")
print(f"    trajectory pts  : {len(traj.get('trajectory', []))}")

# ── Test 6: Explain ───────────────────────────────────────────────────────
explain_input = {
    "result": {
        "label": "asteroid",
        "confidence": 0.91,
        "velocity_total": traj.get("velocity_total"),
        "converged": traj.get("converged"),
    }
}
r = requests.post(f"{BASE}/explain", json=explain_input)
print(f"[6] Explain status: {r.status_code}")
if r.status_code == 200:
    explanation = r.json().get("explanation", "")
    print(f"    First 200 chars: {explanation[:200]}")
else:
    print(f"    Error: {r.text[:300]}")

# ── Test 7: Export CSV ────────────────────────────────────────────────────
if session_id:
    r = requests.get(f"{BASE}/export/csv", params={"session_id": session_id})
    print(f"[7] Export CSV status: {r.status_code}")
    if r.status_code == 200:
        with open("test_export.csv", "wb") as f:
            f.write(r.content)
        print(f"    Saved to test_export.csv")
print("Found FITS:", len(fits_files))
print("Files:", fits_files)
print("\n✓ All tests complete")