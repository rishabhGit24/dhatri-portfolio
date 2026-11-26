"""Oasis - Plant parenthood (Branding, level 3).

Source: the Moss PNG frame (1x). The Oasis card has no top border, the hero has rounded
corners over the page background and the closing hill spills past the card edges, so this
page is exported as one transparent "board" (x 30..1410) instead of an opaque card:
the page-background pixels are keyed out (flood fill from the edges + edge un-mixing),
so the board works on every theme.

Also produces: wiggle sprites (arrows, flowers), the ecosystem-map ring layers + hit map,
the themed title sticker (fill mask + ink), lightbox crops and icon hit boxes.
Requires scipy in addition to tools/figma-export/requirements.txt.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

from figlib import save

Image.MAX_IMAGE_PIXELS = None

SRC = os.environ.get("OASIS_SRC") or str(Path(os.environ.get("FIGMA_SRC", "../design/raw")).parent.parent / "oasis-detail-level-3")
FRAME = f"{SRC}/branding m.png"
OUT = Path(__file__).resolve().parents[3] / "src/assets/projects/oasis"

BG = np.array([166, 177, 0])            # Moss page background
BOARD = (30, 700, 1410, 18690)          # exported region (frame px)
FOOTER_TAB = (78, 18583, 626, 18690)    # replaced by <SiteFooter>
STICKER = (415, 528, 1032, 698)
SLICE_H = 1100
WHITE = (255, 255, 255)

# Generous boxes; each is tightened to its ink automatically.
ARROWS = {
    "inquiry": (340, 2380, 500, 2545),
    "ecosystem": (944, 4470, 1130, 4735),
    "persona": (530, 5776, 707, 5925),
    "logo": (290, 7108, 474, 7245),
    "sribbles": (862, 7872, 1045, 8132),
    "homepage": (426, 13975, 475, 14014),
    "subscriptions": (968, 14076, 1030, 14122),
    "plant-profile": (425, 14774, 486, 14818),
    "shop": (1010, 14882, 1075, 14932),
    "seed": (378, 15762, 436, 15815),
    "gardening": (200, 16478, 269, 16558),
    "pot": (425, 17280, 488, 17342),
    "brand-book": (432, 17582, 588, 17748),
}
# Arrows that start/end on a neighbouring panel or photo: keep ink touching the box edge.
KEEP_EDGE = {"persona", "logo", "homepage", "plant-profile", "seed", "gardening", "pot"}
FLOWER_BAR = (112, 1872, 1330, 1990)
ECO = (240, 3730, 1150, 4560)
ICON_AREA = (120, 9800, 1320, 10440)
ICON_NAMES = [
    "Home", "Cart", "Growth chart", "Glasses", "Plant search",
    "Home", "Cart", "Growth chart", "Glasses", "Plant search",
    "Potted plant", "Flower", "Location", "Clock", "Mail", "Trowel & rake", "Pencil", "Candle",
    "Spiral", "Camera", "Add a plant",
    "Gallery", "Paintbrush", "Plus", "Potting soil", "Heart", "Community", "Water drops", "Plant notes",
    "Reminder bell", "Leaf",
    "Bin", "Chevron up", "Filter", "Help", "Add", "Cursor", "Sparkle",
]
IMAGES = {
    "bus": ((84, 5975, 1356, 6566), "Oasis advert on a city bus"),
    "logo": ((84, 6560, 1356, 7106), "Oasis logo, the green escape"),
    "sketch-1": ((250, 7380, 470, 7712), "Logo exploration sketch"),
    "sketch-2": ((586, 7380, 984, 7892), "Logo exploration sketch on grid paper"),
    "sketch-3": ((260, 7728, 556, 8160), "Flower logo sketches"),
    "concept": ((255, 8288, 1175, 8436), "Concept: flower + oasis"),
    "sign": ((96, 9118, 926, 9674), "Oasis shop sign mockup"),
    "plant": ((924, 9118, 1344, 9674), "Oasis plant pot packaging"),
    "poster": ((84, 12794, 724, 13226), "Nature, wherever you are poster"),
    "banner": ((716, 12794, 1356, 13226), "Street banner mockup"),
    "stickers": ((84, 13218, 724, 13654), "Oasis sticker set"),
    "app-icon": ((716, 13218, 1356, 13654), "Oasis app icon on a phone dock"),
    "phones-home": ((430, 13712, 1010, 14392), "Homepage and subscriptions screens"),
    "phones-profile": ((430, 14440, 1046, 15140), "Plant profile and cart screens"),
    "seed-front": ((262, 15806, 722, 16268), "Lemon seed packaging"),
    "seed-back": ((722, 15806, 1182, 16268), "Seed packet back"),
    "kit": ((262, 16266, 1182, 16862), "The garden party kit"),
    "pot-1": ((262, 16856, 754, 17288), "Plant pot packaging"),
    "pot-2": ((746, 16856, 1178, 17288), "Plant pot packaging, Oasis side"),
}
LINK = (238, 17845, 790, 17895)   # heyzine URL text
# The two hand-drawn ovals around the link: traced to SVG so they can be re-drawn on hover.
OVAL_AREA = (130, 17750, 880, 18015)
OVAL_TEXT = (245, 17855, 785, 17895)   # link text + underline (not part of the ovals)
OVAL_INIT = [(485, 17862, 335, 95), (510, 17885, 322, 112)]  # rough cx, cy, rx, ry per oval
OVAL_START_X = 555                     # both strokes start/end at the top, near here
OVAL_HARMONICS = 8


def dist(a, c):
    return np.abs(a.astype(np.int32) - np.asarray(c, np.int32)).sum(-1)


def dominant(crop: np.ndarray):
    edge = np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]])
    vals, counts = np.unique(edge, axis=0, return_counts=True)
    return vals[counts.argmax()]


def flood_alpha(rgb: np.ndarray, bg, tol: int = 24, band: int = 1, seeds: np.ndarray | None = None):
    """Transparent where `bg` is connected to the crop border (or to `seeds`); edge pixels un-mixed."""
    near = dist(rgb, bg) < tol
    lab, _ = nd.label(near)
    if seeds is None:
        ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    else:
        ids = np.unique(lab[seeds])
    outside = np.isin(lab, ids[ids > 0])
    edge = nd.binary_dilation(outside, iterations=band) & ~outside
    interior = ~(outside | edge)
    alpha = np.where(outside, 0.0, 1.0)
    out = rgb.astype(np.float32).copy()
    if interior.any() and edge.any():
        _, (iy, ix) = nd.distance_transform_edt(~interior, return_indices=True)
        F = rgb[iy, ix].astype(np.float32)
        B = np.asarray(bg, np.float32)
        c = rgb.astype(np.float32)
        den = ((F - B) ** 2).sum(-1)
        a = np.where(den > 300, ((c - B) * (F - B)).sum(-1) / np.maximum(den, 1), 1.0)
        a = np.clip(a, 0, 1)
        alpha = np.where(edge, a, alpha)
        out = np.where(edge[..., None], F, out)
    return np.dstack([out, alpha * 255]).round().astype(np.uint8), outside


def tighten(frame: np.ndarray, rect, bg=None, tol=40, pad=3):
    x0, y0, x1, y1 = rect
    crop = frame[y0:y1, x0:x1]
    bg = dominant(crop) if bg is None else bg
    ys, xs = np.where(dist(crop, bg) > tol)
    if not len(ys):
        return rect, bg
    return (max(x0, x0 + xs.min() - pad), max(y0, y0 + ys.min() - pad),
            min(x1, x0 + xs.max() + 1 + pad), min(y1, y0 + ys.max() + 1 + pad)), bg


def _basis(t, k_max=OVAL_HARMONICS):
    cols = [np.ones_like(t)]
    for k in range(1, k_max + 1):
        cols += [np.cos(k * t), np.sin(k * t)]
    return np.stack(cols, 1)


def trace_ovals(frame: np.ndarray):
    """Fit each hand-drawn oval as a smooth closed curve r(theta) (Fourier series in the oval's
    normalised frame). Ink pixels are assigned to the nearest curve and refitted (EM style).
    Returns (curves as point-functions, ink mask to erase, pointer-arrow mask, stroke colour, width)."""
    from scipy.spatial import cKDTree

    x0, y0, x1, y1 = OVAL_AREA
    reg = frame[y0:y1, x0:x1].astype(np.float32)
    lum = reg.mean(-1)
    dark = lum < 150
    thick = nd.binary_opening(dark, structure=np.ones((5, 5)))   # the cursor-arrow drawing
    lab, n = nd.label(thick)
    sizes = nd.sum(thick, lab, range(1, n + 1))
    arrow = nd.binary_fill_holes(nd.binary_dilation(lab == (int(np.argmax(sizes)) + 1), iterations=3))
    text = np.zeros_like(dark)
    tx0, ty0, tx1, ty1 = OVAL_TEXT
    text[ty0 - y0:ty1 - y0, tx0 - x0:tx1 - x0] = True
    ink = dark & ~arrow & ~text
    py, px = np.where(ink)
    P = np.stack([px + x0, py + y0], 1).astype(np.float64)
    W = (150 - lum[py, px]) / 150

    curves = []
    for cx, cy, a, b in OVAL_INIT:
        coef = np.zeros(2 * OVAL_HARMONICS + 1)
        coef[0] = 1
        curves.append(dict(c=np.array([cx, cy], float), ab=np.array([a, b], float), coef=coef))

    def pts(cv, t):
        r = _basis(t) @ cv["coef"]
        return cv["c"] + cv["ab"] * np.stack([r * np.cos(t), r * np.sin(t)], 1)

    lam = 1e-3 * np.diag([0] + [k ** 2 for k in range(1, OVAL_HARMONICS + 1) for _ in (0, 1)])
    dense = np.linspace(-np.pi, np.pi, 4000, endpoint=False)
    for it in range(20):
        D = np.stack([cKDTree(pts(cv, dense)).query(P)[0] for cv in curves], 1)
        owner, md = D.argmin(1), D.min(1)
        for k, cv in enumerate(curves):
            sel = (owner == k) & (md < (12 if it < 8 else 5))
            d = (P[sel] - cv["c"]) / cv["ab"]
            t, r = np.arctan2(d[:, 1], d[:, 0]), np.hypot(d[:, 0], d[:, 1])
            w = np.sqrt(W[sel])
            B = _basis(t) * w[:, None]
            cv["coef"] = np.linalg.solve(B.T @ B + lam, B.T @ (r * w))
    fit_err = float(np.median(md))

    # erase mask (frame-sized): ink + anti-aliased fringe close to either curve
    near = np.zeros_like(dark)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    G = np.stack([xx.ravel(), yy.ravel()], 1).astype(np.float64)
    dmin = np.min([cKDTree(pts(cv, dense)).query(G)[0] for cv in curves], 0).reshape(dark.shape)
    near = (dmin < 4.5) & (lum < 252) & ~text & ~arrow
    core = ink & (dmin < 2)
    colour = np.median(reg[core], 0).round().astype(int)
    length = sum(np.hypot(*np.diff(pts(cv, dense), axis=0).T).sum() for cv in curves)
    width = float(((255 - lum[near]) / (255 - colour.mean())).clip(0, 1).sum() / length)
    print(f"ovals: median fit error {fit_err:.2f}px, stroke {width:.2f}px, colour {colour}")
    return curves, pts, near, arrow, colour, width


def oval_path(cv, pts, start_x: float, ox: float, oy: float, n: int = 160, overshoot: float = 0.12) -> str:
    """SVG path following the drawn stroke: starts at the top near `start_x` and runs
    anticlockwise once around (plus a short overshoot, like a pen closing the loop)."""
    tt = np.linspace(-np.pi, np.pi, 2000, endpoint=False)
    P = pts(cv, tt)
    top = P[:, 1] < cv["c"][1]
    t0 = tt[top][np.argmin(np.abs(P[top, 0] - start_x))]
    t = t0 - np.linspace(0, 2 * np.pi + overshoot, n)
    Q = pts(cv, t) - [ox, oy]
    f = lambda v: f"{v:.1f}"
    d = f"M{f(Q[0, 0])} {f(Q[0, 1])}"
    for i in range(len(Q) - 1):        # Catmull-Rom -> cubic Bezier
        p0, p1, p2 = Q[max(i - 1, 0)], Q[i], Q[i + 1]
        p3 = Q[min(i + 2, len(Q) - 1)]
        c1, c2 = p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.glob("*"):
        if f.suffix in (".webp", ".jpg", ".png"):
            f.unlink()
    frame = np.asarray(Image.open(FRAME).convert("RGB"))
    work = frame.copy()          # what goes into the slices (sprites erased)
    bx0, by0, bx1, by1 = BOARD
    local = lambda r: dict(x=int(r[0]) - bx0, y=int(r[1]) - by0, w=int(r[2]) - int(r[0]), h=int(r[3]) - int(r[1]))
    imports: list[str] = []
    var_i = [0]

    def emit(path: Path, im: Image.Image, quality=86) -> str:
        save(im, str(path), quality)
        var_i[0] += 1
        v = f"a{var_i[0]}"
        imports.append(f"import {v} from './{path.name}';")
        return v

    def sprite(name, rect, tol=40, drop_edge=True):
        """Isolate the ink inside `rect`: pieces touching the box edge (neighbouring photos,
        labels, the map ring) are dropped; every background-coloured pixel becomes transparent."""
        x0, y0, x1, y1 = rect
        crop = frame[y0:y1, x0:x1]
        bg = dominant(crop)
        fg = dist(crop, bg) > tol
        lab, _ = nd.label(nd.binary_dilation(fg, iterations=2))
        edge_ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        junk = np.isin(lab, edge_ids[edge_ids > 0]) if drop_edge else np.zeros_like(fg)
        keep = fg & ~junk
        ys, xs = np.where(keep)
        assert len(ys), f'sprite {name}: no ink left inside {rect}'
        pad = 3
        r = (x0 + max(0, xs.min() - pad), y0 + max(0, ys.min() - pad),
             x0 + min(crop.shape[1], xs.max() + 1 + pad), y0 + min(crop.shape[0], ys.max() + 1 + pad))
        sub = (slice(r[1] - y0, r[3] - y0), slice(r[0] - x0, r[2] - x0))
        rgba, _ = flood_alpha(crop[sub], bg, seeds=dist(crop[sub], bg) < 24)
        ink = nd.binary_dilation(keep[sub], iterations=2)
        rgba[..., 3] = np.where(ink, rgba[..., 3], 0)
        region = work[r[1]:r[3], r[0]:r[2]]
        region[ink] = bg
        v = emit(OUT / f"sprite-{name}.webp", Image.fromarray(rgba, "RGBA"), 92)
        return v, r

    # --- arrows -------------------------------------------------------
    arrows = []
    for name, rect in ARROWS.items():
        v, r = sprite(f"arrow-{name}", rect, drop_edge=name not in KEEP_EDGE)
        arrows.append(f"  {json.dumps(name)}: {{ src: {v}, ...{json.dumps(local(r))} }},")

    # --- flowers on the cream bar --------------------------------------
    fx0, fy0, fx1, fy1 = FLOWER_BAR
    bar = frame[fy0:fy1, fx0:fx1]
    cream = dominant(bar)
    fg = nd.binary_dilation(dist(bar, cream) > 40, iterations=6)
    lab, _ = nd.label(fg)
    flowers = []
    for sl in sorted(nd.find_objects(lab), key=lambda s: s[1].start):
        if (sl[0].stop - sl[0].start) < 30:
            continue
        r = (fx0 + sl[1].start - 10, fy0 + sl[0].start - 10, fx0 + sl[1].stop + 10, fy0 + sl[0].stop + 10)
        v, r = sprite(f"flower-{len(flowers)}", r)
        flowers.append(f"  {{ src: {v}, ...{json.dumps(local(r))} }},")

    # --- ecosystem map layers -----------------------------------------
    ex0, ey0, ex1, ey1 = ECO
    eco = frame[ey0:ey1, ex0:ex1]
    panel = dominant(eco)
    near = dist(eco, panel) < 14
    lab, _ = nd.label(~near)
    sizes = nd.sum(np.ones_like(lab), lab, index=range(1, lab.max() + 1))
    shape = nd.binary_fill_holes(lab == (int(np.argmax(sizes)) + 1))
    dark = eco.sum(-1) < 200
    lab_d, _ = nd.label(dark)
    inner = nd.binary_fill_holes(lab_d == lab_d[4127 - ey0, 652 - ex0])
    lab_c, _ = nd.label(dist(eco, (255, 250, 221)) < 90)
    middle_disk = nd.binary_fill_holes(lab_c == lab_c[4127 - ey0, 600 - ex0])
    ring = nd.binary_dilation(middle_disk, iterations=22) & shape & ~middle_disk
    middle = (nd.binary_fill_holes(middle_disk) | (ring & dark)) & ~inner
    outer = shape & ~middle & ~inner
    ys, xs = np.where(shape)
    mb = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    eco_layers = []
    labels = np.zeros(shape.shape, np.uint8)
    for idx, (name, m) in enumerate((("outer", outer), ("middle", middle), ("inner", inner)), start=1):
        labels[m] = idx
        rgba = np.dstack([eco, (m * 255).astype(np.uint8)])[mb[1]:mb[3], mb[0]:mb[2]]
        v = emit(OUT / f"eco-{name}.webp", Image.fromarray(rgba, "RGBA"), 92)
        my, mx = np.where(m)
        eco_layers.append(
            f"  {{ id: {json.dumps(name)}, src: {v}, cx: {round((mx.mean() - mb[0]) / (mb[2] - mb[0]), 4)}, "
            f"cy: {round((my.mean() - mb[1]) / (mb[3] - mb[1]), 4)} }},")
    sub = labels[mb[1]:mb[3], mb[0]:mb[2]]
    step = 4
    grid = sub[::step, ::step]
    hit_rows = ["".join(str(int(v)) for v in row) for row in grid]
    work[ey0:ey1, ex0:ex1][shape] = panel
    eco_rect = (ex0 + mb[0], ey0 + mb[1], ex0 + mb[2], ey0 + mb[3])

    # --- icon hit boxes ------------------------------------------------
    ix0, iy0, ix1, iy1 = ICON_AREA
    area = frame[iy0:iy1, ix0:ix1]
    ibg = dominant(area)
    fg = dist(area, ibg) > 30
    lab, _ = nd.label(nd.binary_dilation(fg, iterations=7))
    boxes = []
    for i, sl in enumerate(nd.find_objects(lab)):
        if ((lab[sl] == i + 1) & fg[sl]).sum() < 40:
            continue
        boxes.append((ix0 + sl[1].start, iy0 + sl[0].start, ix0 + sl[1].stop, iy0 + sl[0].stop))
    boxes.sort(key=lambda b: (round((b[1] + b[3]) / 2 / 150), b[0]))
    assert len(boxes) == len(ICON_NAMES), f"found {len(boxes)} icons"
    icons = [f"  {{ name: {json.dumps(n)}, ...{json.dumps(local(b))} }}," for n, b in zip(ICON_NAMES, boxes)]

    # --- brochure ovals (SVG, drawn on hover) + the cursor drawing above them ---
    curves, curve_pts, oval_ink, arrow, colour, width = trace_ovals(frame)
    ax0, ay0, ax1, ay1 = OVAL_AREA
    work[ay0:ay1, ax0:ax1][oval_ink] = WHITE
    ys, xs = np.where(arrow)
    pr = (ax0 + xs.min() - 14, ay0 + ys.min() - 14, ax0 + xs.max() + 6, ay0 + ys.max() + 6)
    v_pointer = emit(OUT / "pointer.png", Image.fromarray(work[pr[1]:pr[3], pr[0]:pr[2]]))
    ob = (ax0, ay0 - 10, ax1 - 40, ay1)   # svg box (frame px), a little air for the stroke
    oval_paths = [oval_path(cv, curve_pts, OVAL_START_X, ob[0], ob[1]) for cv in curves]
    stroke_hex = "#%02x%02x%02x" % tuple(int(v) for v in colour)

    # --- lightbox crops (taken before erasing) -------------------------
    images = []
    for name, (rect, alt) in IMAGES.items():
        x0, y0, x1, y1 = rect
        v = emit(OUT / f"image-{name}.jpg", Image.fromarray(frame[y0:y1, x0:x1]), 90)
        images.append(f"  {json.dumps(name)}: {{ full: {v}, alt: {json.dumps(alt)}, ...{json.dumps(local(rect))} }},")

    # --- title sticker (themed fill + ink) -----------------------------
    sx0, sy0, sx1, sy1 = STICKER
    st = frame[sy0:sy1, sx0:sx1]
    rgba, outside = flood_alpha(st, BG)
    alpha = rgba[..., 3].astype(np.float32) / 255
    fill_col = np.array([255, 246, 236], np.float32)
    ink_col = np.array([35, 31, 32], np.float32)
    c = rgba[..., :3].astype(np.float32)
    t = np.clip(((c - fill_col) * (ink_col - fill_col)).sum(-1) / ((ink_col - fill_col) ** 2).sum(), 0, 1)
    fill_mask = np.dstack([np.full(alpha.shape + (3,), 255, np.uint8)[..., 0:3], (alpha * 255).astype(np.uint8)])
    ink = np.dstack([np.broadcast_to(ink_col.astype(np.uint8), c.shape), (alpha * t * 255).astype(np.uint8)])
    v_fill = emit(OUT / "sticker-fill.png", Image.fromarray(fill_mask, "RGBA"))
    v_ink = emit(OUT / "sticker-ink.webp", Image.fromarray(ink, "RGBA"), 95)

    # --- board slices (transparent outside the card) -------------------
    board = work[by0:by1, bx0:bx1]
    rgba, _ = flood_alpha(board, BG, tol=20)
    tx0, ty0, tx1, ty1 = FOOTER_TAB
    rgba[ty0 - by0:ty1 - by0, tx0 - bx0:tx1 - bx0, 3] = 0
    slices = []
    H = by1 - by0
    for i, y in enumerate(range(0, H, SLICE_H)):
        h = min(SLICE_H, H - y)
        v = emit(OUT / f"slice-{i:02d}.webp", Image.fromarray(rgba[y:y + h], "RGBA"), 84)
        slices.append(f"  {{ src: {v}, y: {y}, h: {h} }},")

    ts = [
        "/* Generated by tools/figma-export/pages/oasis.py — do not edit by hand. */",
        "import type { ArtBox, ArtImage, ArtSlice, ArtSprite } from '@/components/artboard/types';",
        *imports,
        "",
        "/** Board origin in frame px (top-left of the exported region). */",
        f"export const origin = {{ x: {bx0}, y: {by0} }};",
        f"export const size = {{ width: {bx1 - bx0}, height: {by1 - by0} }};",
        f"export const footerTab = {json.dumps(local(FOOTER_TAB))};",
        f"export const sticker = {{ fill: {v_fill}, ink: {v_ink}, ...{json.dumps(dict(x=sx0, y=sy0, w=sx1 - sx0, h=sy1 - sy0))} }};",
        f"export const link = {json.dumps(local(LINK))};",
        "/** Hand-drawn ovals around the link, as the strokes were drawn (outer first). */",
        "export const brochure = {",
        f"  box: {json.dumps(local(ob))},",
        f"  stroke: {json.dumps(stroke_hex)},",
        f"  strokeWidth: {round(width, 2)},",
        "  paths: [", *[f"    {json.dumps(d)}," for d in oval_paths], "  ],",
        f"  pointer: {{ src: {v_pointer}, ...{json.dumps(local(pr))} }},",
        "};",
        "",
        "export const slices: ArtSlice[] = [", *slices, "];",
        "",
        "export const arrows: Record<string, ArtSprite> = {", *arrows, "};",
        "",
        "export const flowers: ArtSprite[] = [", *flowers, "];",
        "",
        "export const images: Record<string, ArtImage> = {", *images, "};",
        "",
        "export const icons: (ArtBox & { name: string })[] = [", *icons, "];",
        "",
        "export type RingId = 'outer' | 'middle' | 'inner';",
        f"export const ecosystem = {{",
        f"  box: {json.dumps(local(eco_rect))},",
        "  layers: [", *[f"  {l}" for l in eco_layers], "  ] as { id: RingId; src: string; cx: number; cy: number }[],",
        f"  /** Ring id per {step}px cell (0 none, 1 outer, 2 middle, 3 inner). */",
        f"  hitStep: {step},",
        "  hit: [", *[f"    '{r}'," for r in hit_rows], "  ],",
        "};",
        "",
    ]
    (OUT / "manifest.ts").write_text("\n".join(ts))
    print(f"oasis: {len(slices)} slices, {len(arrows)} arrows, {len(flowers)} flowers, {len(icons)} icons, "
          f"{len(images)} images, eco box {eco_rect}")


if __name__ == "__main__":
    main()
