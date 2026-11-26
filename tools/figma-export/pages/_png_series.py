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
