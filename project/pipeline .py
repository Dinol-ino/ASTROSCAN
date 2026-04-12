import numpy as np
import cv2
from astropy.io import fits
from scipy import ndimage


def load_sequence(frame_paths):
    return [fits.getdata(fp).astype(np.float32) for fp in frame_paths]


def normalize_frame(frame):
    flat     = frame.flatten()
    bg_level = np.median(flat[flat < np.percentile(flat, 40)])
    frame_bg = frame - bg_level
    mad      = np.median(np.abs(frame_bg - np.median(frame_bg)))
    scale    = max(mad * 1.4826, 1.0)
    return frame_bg / scale


def align_frames(frames):
    ref    = frames[0]
    ref_th = np.clip(ref - ref.mean(), 0, None)
    aligned = [ref]
    for frame in frames[1:]:
        frame_th = np.clip(frame - frame.mean(), 0, None)
        f1   = np.fft.fft2(ref_th)
        f2   = np.fft.fft2(frame_th)
        xcor = np.abs(np.fft.fftshift(np.fft.ifft2(f1 * np.conj(f2))))
        peak = np.unravel_index(xcor.argmax(), xcor.shape)
        dy   = peak[0] - xcor.shape[0] // 2
        dx   = peak[1] - xcor.shape[1] // 2
        aligned.append(ndimage.shift(frame, (-dy, -dx), mode='constant', cval=0))
    return aligned


def frame_difference(frames_norm):
    diffs = []
    for i in range(len(frames_norm) - 1):
        diff      = frames_norm[i + 1] - frames_norm[i]
        mad       = np.median(np.abs(diff - np.median(diff)))
        sigma     = mad * 1.4826
        threshold = 2.5 * sigma
        diff_pos  = np.where(diff >  threshold,  diff, 0).astype(np.float32)
        diff_neg  = np.where(diff < -threshold, -diff, 0).astype(np.float32)
        diffs.append(np.maximum(diff_pos, diff_neg))
    return diffs


def detect_blobs(diff_images, min_area=2, max_area=300):
    all_blobs = []
    for diff in diff_images:
        d_max = diff.max()
        if d_max < 1e-6:
            all_blobs.append([])
            continue
        d_u8 = (diff / d_max * 255).astype(np.uint8)
        _, binary = cv2.threshold(d_u8, 20, 255, cv2.THRESH_BINARY)
        kernel = np.ones((2, 2), np.uint8)
        binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel)
        n_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(
            binary, connectivity=8)
        blobs = []
        for j in range(1, n_labels):
            area = stats[j, cv2.CC_STAT_AREA]
            if min_area <= area <= max_area:
                mask = (labels == j)
                blobs.append({
                    'x'         : float(centroids[j][0]),
                    'y'         : float(centroids[j][1]),
                    'area'      : int(area),
                    'brightness': float(diff[mask].sum())
                })
        all_blobs.append(blobs)
    return all_blobs


def cross_match_blobs(blobs_list, max_dist=12.0, min_appearances=2):
    if not any(blobs_list):
        return []
    n_diffs    = len(blobs_list)
    confirmed  = []
    used_seeds = set()
    for d_start, blobs_start in enumerate(blobs_list):
        for b_idx, b0 in enumerate(blobs_start):
            seed_key = (d_start, b_idx)
            if seed_key in used_seeds:
                continue
            chain       = [(d_start, b0)]
            last_b      = b0
            appearances = 1
            for d_next in range(d_start + 1, n_diffs):
                best_match = None
                best_dist  = max_dist
                for b1 in blobs_list[d_next]:
                    dist = np.sqrt((b1['x'] - last_b['x'])**2 +
                                   (b1['y'] - last_b['y'])**2)
                    if dist < best_dist:
                        best_dist  = dist
                        best_match = b1
                if best_match:
                    chain.append((d_next, best_match))
                    last_b      = best_match
                    appearances += 1
            if appearances >= min_appearances:
                blobs_only = [b for _, b in chain]
                xs = [b['x'] for b in blobs_only]
                ys = [b['y'] for b in blobs_only]
                motion = np.sqrt(np.mean(np.diff(xs))**2 +
                                 np.mean(np.diff(ys))**2) if len(xs) > 1 else 0.0
                if motion < 0.05:
                    continue
                confirmed.append({
                    'chain'       : blobs_only,
                    'appearances' : appearances,
                    'mean_x'      : round(float(np.mean(xs)), 2),
                    'mean_y'      : round(float(np.mean(ys)), 2),
                    'motion_px'   : round(float(motion), 3),
                    'total_bright': round(sum(b['brightness'] for b in blobs_only), 1)
                })
                used_seeds.add(seed_key)
    confirmed.sort(key=lambda c: c['total_bright'], reverse=True)
    return confirmed


def run_pipeline(frame_paths):
    frames     = load_sequence(frame_paths)
    normalized = [normalize_frame(f) for f in frames]
    aligned    = align_frames(normalized)
    diffs      = frame_difference(aligned)
    blobs      = detect_blobs(diffs)
    candidates = cross_match_blobs(blobs)
    return candidates
