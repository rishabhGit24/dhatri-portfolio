"""Menu hand lettering -> src/components/layout/MenuOverlay/lettering.ts

The Figma "Menu g / j / m" frames are only available as a canvas screenshot (design/menu-frames.png, the three
frames side by side at ~0.38x). The words are hand drawn, so they are traced to filled outlines:
  1. sample all three frames at 8x (bicubic) and average them,
  2. erase the design's underline under "Branding" (the site draws its own under the current page),
  3. blur slightly, take the 50% contour, simplify, and write smooth cubic paths.
"Home" is a separate pill image (MenuOverlay/home-pill.png), as in the updated design.

Run from web/:  python tools/figma-export/extract_menu_lettering.py
"""
import os
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure
from skimage.registration import phase_cross_correlation

SRC = Path(os.environ.get("FIGMA_SRC", "../design/raw")).parent / "menu-frames.png"
OUT = Path("src/components/layout/MenuOverlay/lettering.ts")
FX, FY = [27, 690, 1385], 63  # frame origins in the screenshot
K = 1440 / 543.5  # design px per screenshot px
UP = 8
PER = K / UP  # design px per sample px

src = np.asarray(Image.open(SRC).convert("L")).astype(float)


def stack(box, invert=False):
    """Average of the three frames over a design-px box, sampled at UP x, normalised so ink = 1."""
    x0, y0, x1, y1 = box
    ys = np.arange(int((y1 - y0) / K * UP)) / UP + FY + y0 / K
    out = []
    for fx in FX:
        xs = np.arange(int((x1 - x0) / K * UP)) / UP + fx + x0 / K
        yy, xx = np.meshgrid(ys, xs, indexing="ij")
        a = ndi.map_coordinates(src, [yy, xx], order=3, mode="nearest")
        if out:
            sh, _, _ = phase_cross_correlation(out[0], a, upsample_factor=4)
            a = ndi.shift(a, sh, order=1, mode="nearest")
        out.append(a)
    a = np.mean(out, 0)
    if invert:
        a = a.max() - a
    lo, hi = np.percentile(a, 3), np.percentile(a, 99.8)
    return np.clip((a - lo) / (hi - lo), 0, 1)


def remove_underline(img, ox, oy):
    """Erase the underline under 'Branding' (x 105-332, y ~536-560) but keep the g's stem and tail."""
    img = img.copy()
    xs, ys = [], []
    for xd in np.arange(108, 292, 1.0):
        c = int(round((xd - ox) / PER))
        r0 = int((536 - oy) / PER)
        col = img[r0 : int((562 - oy) / PER), c]
        w = col > 0.45
        if w.any():
            idx = np.flatnonzero(w)
            xs.append(xd)
            ys.append(np.sum(col[w] * idx) / np.sum(col[w]) * PER + 536)
    p = np.polyfit(xs, ys, 3)
    for c in range(int((100 - ox) / PER), int((336 - ox) / PER)):
        xd = ox + c * PER
        if 315.2 <= xd <= 321.8:  # g stem
            continue
        if xd < 290:
            yc = np.polyval(p, xd)
            r0, r1 = int((yc - 5.5 - oy) / PER), int((yc + 5.5 - oy) / PER)
        else:  # around the g: wipe the band above its descender loop
            r0, r1 = int((533 - oy) / PER), int((551 - oy) / PER)
        img[r0:r1, c] = 0
    return img


def rdp(a, eps):
    if len(a) < 3:
        return a
    d = a[-1] - a[0]
    n = np.hypot(*d) or 1e-9
    v = a - a[0]
    dist = np.abs(d[0] * v[:, 1] - d[1] * v[:, 0]) / n
    i = int(np.argmax(dist))
    if dist[i] > eps:
        return np.vstack([rdp(a[: i + 1], eps)[:-1], rdp(a[i:], eps)])
    return np.vstack([a[0], a[-1]])


def outline(sub, ox, oy, level=0.5, minarea=3.0):
    """Filled outlines (design px, rows/cols) of the ink in `sub`; outers are +area, holes -area."""
    pad = np.pad(ndi.gaussian_filter(sub, 2.2), 4)
    out = []
    for c in measure.find_contours(pad, level):
        c = (c - 4) * PER + np.array([oy, ox])
        area = 0.5 * abs(np.dot(c[:, 0], np.roll(c[:, 1], 1)) - np.dot(c[:, 1], np.roll(c[:, 0], 1)))
        if len(c) < 8 or area < minarea:
            continue
        k = int(np.argmax(((c - c[0]) ** 2).sum(1)))
        out.append(np.vstack([rdp(c[: k + 1], 0.22)[:-1], rdp(c[k:], 0.22)]))
    return out


WORDS = {
    "work": (108, 358, 214, 402), "branding": (102, 468, 334, 568), "illustrations": (108, 568, 448, 644),
    "about": (864, 590, 1150, 660), "advertising": (108, 670, 368, 756), "music": (870, 712, 1080, 780),
    "experimental": (106, 746, 448, 837),
}
# baselines (design px) for the underline position
BASE = {"work": 389, "branding": 527, "illustrations": 633, "advertising": 717, "experimental": 812,
        "about": 652, "music": 771}

AREA = (60, 330, 1260, 1040)
img = remove_underline(stack(AREA), AREA[0], AREA[1])
res = {}
for name, (x0, y0, x1, y1) in WORDS.items():
    r0, r1 = int((y0 - AREA[1]) / PER), int((y1 - AREA[1]) / PER)
    c0, c1 = int((x0 - AREA[0]) / PER), int((x1 - AREA[0]) / PER)
    res[name] = outline(img[r0:r1, c0:c1], AREA[0] + c0 * PER, AREA[1] + r0 * PER)
res["experimental"] = [c for c in res["experimental"] if c[:, 0].max() > 752]  # Advertising's g tail



def fmt(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def to_d(a, ox, oy):
    """Closed Catmull-Rom spline through the outline points -> cubic path."""
    a = a - np.array([oy, ox])
    if np.allclose(a[0], a[-1]):
        a = a[:-1]
    n = len(a)
    d = f"M{fmt(a[0][1])} {fmt(a[0][0])}"
    for i in range(n):
        p0, p1, p2, p3 = a[i - 1], a[i], a[(i + 1) % n], a[(i + 2) % n]
        c1, c2 = p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6
        d += f"C{fmt(c1[1])} {fmt(c1[0])} {fmt(c2[1])} {fmt(c2[0])} {fmt(p2[1])} {fmt(p2[0])}"
    return d + "Z"


lines = [
    '/* Hand lettering from the Figma "Menu" frames, traced to outlines (tools/figma-export/extract_menu_lettering.py).',
    " * Coordinates are design px; x/y place the word on the 1440-wide menu frame, `base` is its baseline from the top. */",
    "export interface Lettering { x: number; y: number; w: number; h: number; base: number; d: string }",
    "",
    "export const lettering = {",
]
for name in ["work", "branding", "illustrations", "advertising", "experimental", "about", "music"]:
    cs = res[name]
    y0, x0 = min(c[:, 0].min() for c in cs) - 1, min(c[:, 1].min() for c in cs) - 1
    y1, x1 = max(c[:, 0].max() for c in cs) + 1, max(c[:, 1].max() for c in cs) + 1
    xp, yp = x0, y0
    d = "".join(to_d(c, x0, y0) for c in cs)
    lines.append(
        f"  {name}: {{ x: {fmt(xp)}, y: {fmt(yp)}, w: {fmt(x1 - x0)}, h: {fmt(y1 - y0)}, "
        f"base: {fmt(BASE[name] - y0)}, d: '{d}' }},"
    )
lines.append("} satisfies Record<string, Lettering>;")
OUT.write_text("\n".join(lines) + "\n")
print(OUT)
