"""TEMPORARY home artwork (girl + strings) cut from a low-res screenshot of the home frames.

Replace with a proper export once available: girl body WITHOUT pupils (per theme), pupils,
and the strings as SVG. Output: src/assets/home/art-<theme>.webp covering design y 300..1235.
Run from web/:  python tools/figma-export/extract_home_art.py
"""
import os
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SHOT = Path(os.environ.get("FIGMA_SRC", "../design/raw")).parent / "home-screenshot.png"
OUT = Path("src/assets/home")
FRAMES = {"grape": (66, 79, 593, 573), "jam": (709, 87, 1236, 581), "moss": (1383, 87, 1911, 581)}
REGION = (0, 300, 1440, 1235)  # design px
# Per-theme layout (the three Figma frames differ slightly). Mirrored in src/features/home/layout.ts
TILES = {
    "grape": [(867, 361, 266, 230), (1136, 661, 218, 228), (474, 694, 204, 172), (81, 802, 176, 193)],
    "jam": [(868, 330, 265, 231), (1134, 634, 219, 228), (480, 695, 205, 172), (79, 811, 175, 194)],
    "moss": [(861, 352, 266, 232), (1134, 670, 220, 229), (473, 699, 203, 171), (80, 806, 171, 193)],
}
EYES = {  # visible eye-white ellipses: cx, cy, rx, ry (design px)
    "grape": [(929, 872, 40, 47), (1007, 874, 36, 41)],
    "jam": [(926, 862, 40, 47), (1003, 863, 36, 41)],
    "moss": [(913, 866, 41, 48), (990, 870, 37, 42)],
}

shot = Image.open(SHOT).convert("RGB")
for theme, box in FRAMES.items():
    frame = shot.crop(box).resize((1440, 1350), Image.LANCZOS)
    a = np.asarray(frame).astype(np.float32)
    bg = np.median(a[400:420, 10:40].reshape(-1, 3), axis=0)
    yy, xx = np.mgrid[0 : a.shape[0], 0 : a.shape[1]]
    # remove the drawn pupils so animated ones can replace them
    lum = a.mean(axis=2)
    for cx, cy, rx, ry in EYES[theme]:
        inside = ((xx - cx) / (rx * 0.92)) ** 2 + ((yy - cy) / (ry * 0.92)) ** 2 <= 1
        bright = inside & (lum > 175)
        white = np.median(a[bright], axis=0) if bright.any() else np.array([250, 248, 245])
        # the pupil = the biggest dark blob inside the eye (hair strokes are thin and get opened away)
        dark = ndimage.binary_opening(inside & (lum < 140), iterations=4)
        lab, n = ndimage.label(dark)
        if n:
            sizes = ndimage.sum(dark, lab, range(1, n + 1))
            pupil = ndimage.binary_dilation(lab == (int(np.argmax(sizes)) + 1), iterations=5) & inside
            a[pupil] = white
    # key out the theme background (skin is drawn in the background colour, so it stays themed)
    d = np.linalg.norm(a - bg, axis=2)
    al = np.clip((d - 22) / 50, 0, 1)
    rgb = np.where(al[..., None] > 0.01, np.clip((a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], 0.01), 0, 255), 0)
    for x, y, w, h in TILES[theme]:
        al[y - 6 : y + h + 6, x - 6 : x + w + 6] = 0
    # the screenshot crop can catch the neighbouring frame's edge as a 1-3px vertical line
    al[:, :6] = 0
    al[:, -6:] = 0
    im = Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), "RGBA").crop(REGION)
    im.save(OUT / f"art-{theme}.webp", quality=90, method=6)
    print(theme, im.size, "bg", "#%02x%02x%02x" % tuple(int(v) for v in bg))
