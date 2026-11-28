"""Shared helpers for the PNG-only (1x) experimental frames: Dahl, Me twice, Feed the fins."""
import os

from PIL import Image

from figlib import key_out, save
from pagekit import ROOT, SRC, Page

# Card geometry of these frames: outer border 80..1358 x 538..2024, inner 86..1352 x 544..2018.
# The design's footer tab starts at y=1925 and is drawn by <SiteFooter>.
DETAIL_CARD = (86, 544, 1352, 1925)
PINK = (244, 182, 185)


def frame(n: int) -> str:
    return f"{SRC}/illus 2 g-{n}.png"


def detail(slug: str, n: int, image_rect, alt: str) -> Page:
    page = Page(slug, f"illus 2 g-{n}.png", card=DETAIL_CARD)
    page.image("artwork", image_rect, alt=alt)
    page.build()
    return page


def heading_mask(n: int, rect, out: str):
    """Hand-lettered heading on the page background -> alpha mask (coloured in CSS)."""
    im = Image.open(frame(n)).convert("RGB")
    bg = im.getpixel((5, 5))
    crop = im.crop(tuple(rect))
    save(key_out(crop, bg, ink=PINK), str(ROOT / out))


def crop(n: int, rect, out: str, size=None, quality=88):
    im = Image.open(frame(n)).convert("RGB").crop(tuple(rect))
    if size:
        im = im.resize(size, Image.LANCZOS)
    path = ROOT / out
    os.makedirs(path.parent, exist_ok=True)
    save(im, str(path), quality)


def fit_tile(n: int, art_rect, keep, out: str, size, quality=88, trim=(4, 4), fill="mirror"):
    """Whole-figure tile: crop the artwork to `keep` (frame px, must fit the figure head to toe) and widen it
    to the tile's aspect so nothing of the figure is cut off. The added sides either mirror the background
    (`fill="mirror"`) or repeat each row's plain background colour taken from the right edge (`fill="plain"`)."""
    import numpy as np

    tw, th = size
    im = np.asarray(Image.open(frame(n)).convert("RGB").crop(tuple(art_rect))).astype(np.uint8)
    im = im[:, trim[0] : im.shape[1] - trim[1]]  # drop the anti-aliased card edge
    ax0 = art_rect[0] + trim[0]
    y0, y1 = keep[1] - art_rect[1], keep[3] - art_rect[1]
    band = im[y0:y1]
    need_w = round(band.shape[0] * tw / th)
    pad = max(0, need_w - band.shape[1])
    if pad and fill == "mirror":
        band = np.pad(band, ((0, 0), (pad // 2, pad - pad // 2), (0, 0)), mode="symmetric")
    elif pad:
        from scipy.ndimage import uniform_filter1d

        row = uniform_filter1d(np.median(band[:, -12:], axis=1), 9, axis=0).astype(np.uint8)
        side = lambda w: np.repeat(row[:, None, :], w, axis=1)
        band = np.concatenate([side(pad // 2), band, side(pad - pad // 2)], axis=1)
    else:  # wider than needed: centre on the figure
        cx = (keep[0] + keep[2]) / 2 - ax0
        x = int(min(max(cx - need_w / 2, 0), band.shape[1] - need_w))
        band = band[:, x : x + need_w]
    tile = Image.fromarray(band).resize(size, Image.LANCZOS)
    path = ROOT / out
    os.makedirs(path.parent, exist_ok=True)
    save(tile, str(path), quality)
    return tile
