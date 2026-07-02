# AstroScan

AstroScan is a full-stack pipeline for detecting and analyzing moving objects (asteroids, meteors, satellites) in sequences of astronomical images. It combines classical image-differencing with a CNN classifier and a physics-informed neural network (PINN) for trajectory estimation, plus an image-authenticity checker and a React-based dashboard.

## Features

- **Multi-frame detection pipeline** — background normalization, FFT-based frame alignment, and frame-differencing to isolate moving-object candidates from FITS/image sequences.
- **CNN classification** — a custom `AstroCNNv2` PyTorch model classifies each candidate as `asteroid`, `meteor`, `satellite`, or `noise` with a confidence score.
- **Trajectory analysis (PINN)** — a physics-informed neural network fits right ascension/declination over time to estimate angular velocity and a smooth predicted trajectory.
- **Authenticity / tamper check** — Error Level Analysis (ELA) on JPEG/PNG frames to flag likely-forged or suspicious images.
- **Natural-language explanations** — human-readable summaries of detection and trajectory results.
- **Report export** — download results as CSV or PDF.
- **Web dashboard** — a React + Vite + Tailwind frontend for upload, detection review, trajectory visualization, and reporting.
- **User accounts** — simple email/password registration and login (bcrypt-hashed, JSON-backed store).

## Architecture

```
astroscan/
├── project/              # FastAPI backend
│   ├── main.py            # API routes, sessions, auth
│   ├── pipeline.py        # frame loading, alignment, differencing
│   ├── cnn_inference.py   # AstroCNNv2 model + inference
│   ├── pinn_inference.py  # PINN trajectory fitting
│   ├── authenticity.py    # ELA-based tamper detection
│   ├── explain.py         # natural-language explanations
│   ├── export.py          # CSV / PDF report generation
│   ├── models/            # trained model weights (astrocnn_v2.pth)
│   └── test_data/         # sample frames
└── frontend/              # React + Vite dashboard
    └── src/
        ├── pages/          # Upload, Detection, Trajectory, Authenticity, Report, Auth
        ├── components/     # UI components (e.g. Galaxy background)
        ├── layouts/        # dashboard layout
        └── context/        # session state
```

## Tech Stack

**Backend:** Python, FastAPI, PyTorch, Astropy, OpenCV, SciPy, ReportLab, bcrypt
**Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, OGL

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+

### Backend setup

```bash
cd project
pip install -r requirements.txt
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`. Uploaded frames are stored in `project/uploads/`, and generated reports in `project/exports/`.

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Backend health/status check |
| `POST` | `/register` | Create a user account |
| `POST` | `/login` | Authenticate a user |
| `POST` | `/upload` | Upload 3+ frames (FITS/TIFF/PNG/JPEG) |
| `POST` | `/detect` | Run the detection pipeline on uploaded frames |
| `POST` | `/trajectory` | Fit a trajectory (RA/Dec vs. time) via PINN |
| `POST` | `/explain` | Generate a natural-language explanation of a result |
| `GET` | `/export/csv` | Download results as CSV |
| `GET` | `/export/pdf` | Download results as PDF |

### Example flow

1. `POST /upload` with 3+ frames → returns `session_id` and `file_paths`.
2. `POST /detect` with those `file_paths` → returns candidate detections with labels and confidence.
3. `POST /trajectory` with detection points → returns angular velocity and predicted path.
4. `POST /explain` with any result payload → returns a plain-language summary.
5. `GET /export/csv` or `/export/pdf` with `session_id` → downloads the report.

Full endpoint request/response details are documented in [`project/frontend.md`](project/frontend.md).

## Detection Pipeline

1. **Load** — read FITS/image frames into arrays.
2. **Normalize** — subtract background level (median of low-percentile pixels) and scale by MAD-based noise estimate.
3. **Align** — register frames to a reference frame using FFT cross-correlation.
4. **Difference** — compute frame-to-frame differences to isolate moving sources.
5. **Classify** — pass candidate patches through `AstroCNNv2` to label and score each detection.

## Trajectory Estimation

The PINN takes a sequence of `(t, RA, Dec)` observations and fits a small feed-forward network to the motion, producing angular velocity components and a smooth interpolated trajectory suitable for plotting or further analysis.

## Authenticity Check

For JPEG/PNG inputs, AstroScan re-compresses the image and measures the pixel-level difference from the original (Error Level Analysis). Frames with anomalously high difference are flagged as `Suspicious` or `Likely Forged`, helping catch edited or synthetic imagery before it reaches analysis.

## Testing

```bash
cd project
python test_backend.py
```

Sample test frames can be generated with `generate_test_frames.py`.

## License

Add your license of choice here.
