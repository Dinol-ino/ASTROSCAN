"""
Generate synthetic astronomical test frames for AstroScan.

Creates 5 PNG frames simulating a night sky with:
- ~200 fixed background stars (consistent across frames)
- 1 moving asteroid that shifts position between frames
- Gaussian noise to simulate CCD sensor noise
- Slight brightness variations to simulate atmospheric effects

Usage:
    python generate_test_frames.py

Output:
    test_data/frame_001.png ... frame_005.png
"""

import numpy as np
import os

try:
    import cv2
except ImportError:
    print("Installing opencv-python...")
    os.system("pip install opencv-python")
    import cv2

# ── Config ────────────────────────────────────────────────────────────────
OUTPUT_DIR = "test_data"
NUM_FRAMES = 5
WIDTH, HEIGHT = 1024, 1024
NUM_STARS = 200
NOISE_LEVEL = 8           # Gaussian noise sigma
ASTEROID_BRIGHTNESS = 180  # 0-255
STAR_MIN_BRIGHTNESS = 60
STAR_MAX_BRIGHTNESS = 255

# Asteroid motion: starts at (300, 700), moves ~15px/frame diagonally
ASTEROID_START = (300, 700)
ASTEROID_VELOCITY = (18, -12)  # pixels per frame (x, y)
ASTEROID_RADIUS = 3

# ── Generate consistent starfield ────────────────────────────────────────
np.random.seed(42)  # Reproducible

star_positions = np.random.randint(20, min(WIDTH, HEIGHT) - 20, size=(NUM_STARS, 2))
star_brightnesses = np.random.randint(STAR_MIN_BRIGHTNESS, STAR_MAX_BRIGHTNESS, size=NUM_STARS)
star_sizes = np.random.choice([1, 1, 1, 2, 2, 3], size=NUM_STARS)  # mostly small

# A few bright stars get a glow
bright_mask = star_brightnesses > 200

def draw_star(img, x, y, brightness, size):
    """Draw a star with optional glow for bright ones."""
    # Core
    cv2.circle(img, (int(x), int(y)), size, int(brightness), -1)
    # Glow for bright stars
    if brightness > 200 and size >= 2:
        cv2.circle(img, (int(x), int(y)), size + 2, int(brightness * 0.3), -1)
        cv2.circle(img, (int(x), int(y)), size + 4, int(brightness * 0.1), -1)

def draw_asteroid(img, x, y, brightness, radius):
    """Draw the asteroid as a slightly fuzzy dot."""
    cv2.circle(img, (int(x), int(y)), radius, int(brightness), -1)
    # Slight glow
    cv2.circle(img, (int(x), int(y)), radius + 1, int(brightness * 0.5), -1)
    cv2.circle(img, (int(x), int(y)), radius + 2, int(brightness * 0.15), -1)

def generate_frame(frame_idx):
    """Generate a single astronomical frame."""
    # Dark sky background with slight gradient
    img = np.zeros((HEIGHT, WIDTH), dtype=np.float32)
    
    # Add very subtle sky background gradient (simulates light pollution)
    for row in range(HEIGHT):
        img[row, :] += 5 + 3 * np.sin(row / HEIGHT * np.pi)
    
    # Draw fixed stars with slight twinkling (brightness variation per frame)
    for i in range(NUM_STARS):
        x, y = star_positions[i]
        # Twinkle: vary brightness by ±10%
        twinkle = 1.0 + np.random.uniform(-0.1, 0.1)
        b = np.clip(star_brightnesses[i] * twinkle, 0, 255)
        draw_star(img, x, y, b, star_sizes[i])
    
    # Draw the moving asteroid
    ax = ASTEROID_START[0] + ASTEROID_VELOCITY[0] * frame_idx
    ay = ASTEROID_START[1] + ASTEROID_VELOCITY[1] * frame_idx
    draw_asteroid(img, ax, ay, ASTEROID_BRIGHTNESS, ASTEROID_RADIUS)
    
    # Add Gaussian noise (CCD sensor noise)
    noise = np.random.normal(0, NOISE_LEVEL, (HEIGHT, WIDTH)).astype(np.float32)
    img = img + noise
    
    # Add a few hot pixels (common CCD artifact)
    n_hot = np.random.randint(3, 8)
    for _ in range(n_hot):
        hx, hy = np.random.randint(0, WIDTH), np.random.randint(0, HEIGHT)
        img[hy, hx] = np.random.randint(200, 255)
    
    # Clip and convert
    img = np.clip(img, 0, 255).astype(np.uint8)
    
    return img, (ax, ay)

# ── Main ──────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    print("=" * 50)
    print("  AstroScan - Synthetic Test Frame Generator")
    print("=" * 50)
    print(f"\n  Output:    {OUTPUT_DIR}/")
    print(f"  Frames:    {NUM_FRAMES}")
    print(f"  Size:      {WIDTH}x{HEIGHT}px")
    print(f"  Stars:     {NUM_STARS}")
    print(f"  Asteroid:  starts at {ASTEROID_START}")
    print(f"  Velocity:  {ASTEROID_VELOCITY} px/frame")
    print()
    
    for i in range(NUM_FRAMES):
        frame, asteroid_pos = generate_frame(i)
        filename = f"frame_{i+1:03d}.png"
        filepath = os.path.join(OUTPUT_DIR, filename)
        cv2.imwrite(filepath, frame)
        print(f"  [OK] {filename}  -  asteroid at ({asteroid_pos[0]:.0f}, {asteroid_pos[1]:.0f})")
    
    print(f"\n  Done! {NUM_FRAMES} frames saved to {OUTPUT_DIR}/")
    print(f"  Upload these to AstroScan to test the pipeline.")
    print("=" * 50)
