import numpy as np
import cv2
from pathlib import Path


def check_jpeg_png(file_path):
    """ELA — Error Level Analysis for JPEG/PNG files."""
    img = cv2.imread(str(file_path))
    if img is None:
        return {"verdict": "Error", "confidence": 0.0,
                "reason": "Could not read image file"}

    # Re-save at quality 75 and measure difference
    encode_param = [cv2.IMWRITE_JPEG_QUALITY, 75]
    _, encoded = cv2.imencode('.jpg', img, encode_param)
    recompressed = cv2.imdecode(encoded, cv2.IMREAD_COLOR)

    diff = cv2.absdiff(img, recompressed).astype(np.float32)
    mean_diff = float(diff.mean())
    max_diff  = float(diff.max())

    # Threshold from empirical testing
    if mean_diff > 8.0:
        verdict    = "Likely Forged"
        confidence = min(0.99, mean_diff / 20.0)
    elif mean_diff > 4.0:
        verdict    = "Suspicious"
        confidence = 0.6
    else:
        verdict    = "Authentic"
        confidence = round(1.0 - mean_diff / 10.0, 2)

    return {
        "verdict"   : verdict,
        "confidence": round(confidence, 3),
        "mean_diff" : round(mean_diff, 3),
        "max_diff"  : round(max_diff, 3),
        "reason"    : None if verdict == "Authentic" else
                      f"ELA mean difference {mean_diff:.2f} exceeds threshold"
    }


def check_fits(file_path):
    """FITS header integrity check."""
    try:
        from astropy.io import fits
        with fits.open(str(file_path)) as hdul:
            header = hdul[0].header
            data   = hdul[0].data

            issues = []

            # Check mandatory fields
            for field in ['DATE-OBS', 'INSTRUME', 'EXPTIME']:
                if field not in header:
                    issues.append(f"Missing mandatory header field: {field}")

            # Check data is not empty
            if data is None or data.size == 0:
                issues.append("Image data block is empty")

            # Check pixel value range is physically plausible
            if data is not None:
                if data.max() == data.min():
                    issues.append("All pixels have identical value — likely corrupted")

            # Check CHECKSUM if present
            if 'CHECKSUM' in header:
                try:
                    fits.verify_checksum(hdul[0])
                except Exception:
                    issues.append("FITS checksum verification failed")

            if issues:
                return {
                    "verdict"   : "Suspicious",
                    "confidence": 0.55,
                    "reason"    : " | ".join(issues),
                    "issues"    : issues
                }
            return {
                "verdict"   : "Authentic",
                "confidence": 0.95,
                "reason"    : None,
                "issues"    : []
            }

    except Exception as e:
        return {
            "verdict"   : "Error",
            "confidence": 0.0,
            "reason"    : str(e),
            "issues"    : [str(e)]
        }


def check_noise_uniformity(file_path):
    """
    Check whether noise texture is uniform across the frame.
    Inconsistent noise in a region indicates pasted content.
    Works on JPEG, PNG, and FITS.
    """
    ext = Path(file_path).suffix.lower()
    try:
        if ext in ['.fits', '.fit']:
            from astropy.io import fits
            data = fits.getdata(str(file_path)).astype(np.float32)
        else:
            img  = cv2.imread(str(file_path), cv2.IMREAD_GRAYSCALE)
            data = img.astype(np.float32)

        if data is None:
            return {"uniform": True, "reason": None}

        # Split into 4 quadrants, compare local std deviation
        h, w   = data.shape[:2]
        quads  = [
            data[:h//2, :w//2],
            data[:h//2, w//2:],
            data[h//2:, :w//2],
            data[h//2:, w//2:]
        ]
        stds = [float(np.std(q)) for q in quads]
        mean_std = np.mean(stds)
        max_dev  = max(abs(s - mean_std) for s in stds)

        if mean_std < 1e-6:
            return {"uniform": True, "reason": None}

        ratio = max_dev / mean_std
        if ratio > 0.6:
            return {
                "uniform": False,
                "reason" : f"Noise std deviation varies {ratio*100:.0f}% across quadrants"
            }
        return {"uniform": True, "reason": None}

    except Exception as e:
        return {"uniform": True, "reason": None}


def run_authenticity_check(file_path):
    """
    Main entry point. Auto-detects file type and runs appropriate checks.
    Returns a single unified result dict.
    """
    file_path = str(file_path)
    ext       = Path(file_path).suffix.lower()

    if ext in ['.fits', '.fit']:
        result = check_fits(file_path)
    elif ext in ['.jpg', '.jpeg', '.png', '.tiff', '.tif']:
        result = check_jpeg_png(file_path)
    else:
        result = {"verdict": "Unsupported", "confidence": 0.0,
                  "reason": f"File type {ext} not supported"}

    # Always also run noise check
    noise = check_noise_uniformity(file_path)
    if not noise["uniform"]:
        if result["verdict"] == "Authentic":
            result["verdict"]    = "Suspicious"
            result["confidence"] = 0.5
        result["reason"] = (result.get("reason") or "") + \
                           " | Noise: " + noise["reason"]

    result["file_path"] = file_path
    result["is_valid"]  = result["verdict"] == "Authentic"
    return result