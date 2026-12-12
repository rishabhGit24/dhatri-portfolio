"""Hand-drawn pieces of the About and Designer & Developer pages -> src/features/about/lettering.ts and MenuOverlay/menuWords.ts

There is no Figma export for these pages, only screenshots (design/pages/*.png):
  designer-jam-grape.png, designer-moss.png   1440x3538 frame at ~0.43x / ~0.48x
  about-jam-grape.png, about-moss.png         1440x1645 frame at ~0.90x
The lettering, the pencil and the arrows are traced to filled outlines, like the menu
(extract_menu_lettering.py): both screenshots of a page are sampled on a design-px grid,
aligned, averaged, blurred a little, and the 50% contour becomes smooth cubic paths.

The menu item "Design & Dev" is traced from its own lettering, design/pages/menu-design-dev.png.

Run from the project root:  python tools/figma-export/extract_page_lettering.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure
from skimage.registration import phase_cross_correlation

DESIGN = Path("design/pages")
OUT = Path("src/features/about/lettering.ts")
MENU_OUT = Path("src/components/layout/MenuOverlay/menuWords.ts")

# screenshot -> (frame origin x, y in screenshot px, screenshot px per design px)
SHOTS = {
    "designer-jam-grape.png": (13, 13, 0.4347),
    "designer-moss.png": (11, 9, 0.4778),
    "about-jam-grape.png": (14, 12, 0.8965),
    "about-moss.png": (13, 14, 0.8965),
}
_cache = {}


def src(name):
    if name not in _cache:
        _cache[name] = np.asarray(Image.open(DESIGN / name).convert("L")).astype(float)
    return _cache[name]


def stack(names, box, per, light_ink):
    """Average of the screenshots over a design-px box, `per` samples per design px, ink = 1."""
    x0, y0, x1, y1 = box
    out = []
    for name in names:
        fx, fy, s = SHOTS[name]
        ys = fy + (y0 + np.arange(int((y1 - y0) * per)) / per) * s
        xs = fx + (x0 + np.arange(int((x1 - x0) * per)) / per) * s
        yy, xx = np.meshgrid(ys, xs, indexing="ij")
        a = ndi.map_coordinates(src(name), [yy, xx], order=3, mode="nearest")
        lo, hi = np.percentile(a, 2), np.percentile(a, 99.8)
        a = np.clip((a - lo) / (hi - lo), 0, 1)
        if not light_ink:
            a = 1 - a
        if out:
            sh, _, _ = phase_cross_correlation(out[0], a, upsample_factor=4)
            a = ndi.shift(a, sh, order=1, mode="nearest")
        out.append(a)
    return np.mean(out, 0)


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


def outline(img, box, per, sigma, level=0.5, minarea=4.0):
    """Filled outlines in design px (row, col); outers +area, holes -area."""
    pad = np.pad(ndi.gaussian_filter(img, sigma), 4)
    res = []
    for c in measure.find_contours(pad, level):
        c = (c - 4) / per + np.array([box[1], box[0]])
        area = 0.5 * abs(np.dot(c[:, 0], np.roll(c[:, 1], 1)) - np.dot(c[:, 1], np.roll(c[:, 0], 1)))
        if len(c) < 8 or area < minarea:
            continue
        k = int(np.argmax(((c - c[0]) ** 2).sum(1)))
        res.append(np.vstack([rdp(c[: k + 1], 0.25)[:-1], rdp(c[k:], 0.25)]))
    return res


def fmt(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def to_d(a, ox, oy, k=1.0):
    """Closed Catmull-Rom spline through the outline points -> cubic path (scaled by k)."""
    a = (a - np.array([oy, ox])) * k
    if np.allclose(a[0], a[-1]):
        a = a[:-1]
    n = len(a)
    d = f"M{fmt(a[0][1])} {fmt(a[0][0])}"
    for i in range(n):
        p0, p1, p2, p3 = a[i - 1], a[i], a[(i + 1) % n], a[(i + 2) % n]
        c1, c2 = p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6
        d += f"C{fmt(c1[1])} {fmt(c1[0])} {fmt(c2[1])} {fmt(c2[0])} {fmt(p2[1])} {fmt(p2[0])}"
    return d + "Z"


def piece(cs, k=1.0):
    y0 = min(c[:, 0].min() for c in cs) - 1
    x0 = min(c[:, 1].min() for c in cs) - 1
    y1 = max(c[:, 0].max() for c in cs) + 1
    x1 = max(c[:, 1].max() for c in cs) + 1
    return dict(x=x0, y=y0, w=(x1 - x0) * k, h=(y1 - y0) * k, d="".join(to_d(c, x0, y0, k) for c in cs))


DESIGNER = ["designer-moss.png", "designer-jam-grape.png"]  # moss first: positions follow it
ABOUT = ["about-jam-grape.png", "about-moss.png"]

# design-px boxes
HEADING_BOX = (255, 350, 1160, 515)  # pencil + "Designer & Develober's page"
ABOUT_BOX = (525, 405, 890, 510)  # "About me"
ARROW_BOXES = {"arrowUp": (535, 1255, 866, 1475), "arrowBack": (636, 2568, 908, 2830)}

pieces = {}
heading = stack(DESIGNER, HEADING_BOX, 2.5, True)
hc = outline(heading, HEADING_BOX, 2.5, sigma=1.1)
cx = lambda c: c[:, 1].mean()  # noqa: E731
cy = lambda c: c[:, 0].mean()  # noqa: E731
is_pencil = lambda c: cx(c) < 390 or (cx(c) < 410 and cy(c) > 480)  # noqa: E731  (its scribble ends in a dot)
pieces["pencil"] = piece([c for c in hc if is_pencil(c)])
pieces["designerHeading"] = piece([c for c in hc if not is_pencil(c)])
about = stack(ABOUT, ABOUT_BOX, 3, True)
pieces["aboutHeading"] = piece(outline(about, ABOUT_BOX, 3, sigma=1.0))
for name, box in ARROW_BOXES.items():
    img = stack(DESIGNER[:1], box, 2.5, False)  # the two screenshots place the arrows differently
    cs = outline(img, box, 2.5, sigma=1.1, minarea=40)
    pieces[name] = piece(cs)

# Menu item "Design & Dev": its own lettering (design/pages/menu-design-dev.png, cream on the night
# background), scaled so its D is as tall as the menu's "Music" M (cap ~55 design px).
dd_src = np.asarray(Image.open(DESIGN / "menu-design-dev.png").convert("L")).astype(float)
dd_ink = np.clip((dd_src - np.percentile(dd_src, 5)) / (np.percentile(dd_src, 99.8) - np.percentile(dd_src, 5)), 0, 1)
DD_BOX = (0, 0, dd_src.shape[1], dd_src.shape[0])
dd = outline(dd_ink, DD_BOX, 1.0, sigma=1.0, minarea=20)
dx0 = min(c[:, 1].min() for c in dd)
d_letter = [c for c in dd if c[:, 1].mean() < dx0 + 90]  # the D
D_H = max(c[:, 0].max() for c in d_letter) - min(c[:, 0].min() for c in d_letter)
MENU_K = 55 / D_H
p = piece(dd, MENU_K)
p["base"] = (max(c[:, 0].max() for c in d_letter) + 1 - p["y"]) * MENU_K
menu = {"designDev": p}
print("design & dev: scale %.3f" % MENU_K, {k: round(v, 1) for k, v in p.items() if k != "d"})

lines = [
    "/* Hand-drawn pieces of the About and Designer & Developer pages, traced from the design screenshots",
    " * (tools/figma-export/extract_page_lettering.py). Design px; x/y place them on the 1440-wide frame. */",
    "export interface Drawn { x: number; y: number; w: number; h: number; d: string }",
    "",
    "export const drawn = {",
]
for name, p in pieces.items():
    lines.append(f"  {name}: {{ x: {fmt(p['x'])}, y: {fmt(p['y'])}, w: {fmt(p['w'])}, h: {fmt(p['h'])}, d: '{p['d']}' }},")
lines.append("} satisfies Record<string, Drawn>;")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("\n".join(lines) + "\n")
print("wrote", OUT, sum(len(l) for l in lines) // 1024, "KiB")

menu_lines = [
    '/* The menu\'s "Design & Dev" lettering (design/pages/menu-design-dev.png), traced by',
    " * tools/figma-export/extract_page_lettering.py and scaled for the menu. Design px. */",
    "export const menuWords = {",
]
for name, p in menu.items():
    menu_lines.append(f"  {name}: {{ w: {fmt(p['w'])}, h: {fmt(p['h'])}, base: {fmt(p['base'])}, d: '{p['d']}' }},")
menu_lines.append("};")
MENU_OUT.write_text("\n".join(menu_lines) + "\n")
print("wrote", MENU_OUT)
