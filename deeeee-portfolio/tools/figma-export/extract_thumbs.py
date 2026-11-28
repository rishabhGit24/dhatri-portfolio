"""Project thumbnails for the home page and the level-2 overview grids -> src/assets/thumbs/.

Overview tiles are 540x408 design px; files are written at 2x where the source allows.
Run from web/:  python tools/figma-export/extract_thumbs.py
"""
import os
import sys
from pathlib import Path

import fitz
from PIL import Image

from figlib import save

Image.MAX_IMAGE_PIXELS = None
SRC = Path(os.environ.get("FIGMA_SRC", "../design/raw"))
ROOT = SRC.parents[1]  # project folder holding the per-page export folders
OUT = Path("src/assets/thumbs")
TILE = (1080, 816)  # 2x of 540x408


def pdf_image(pdf: str, xref: int) -> Image.Image:
    """Embedded image with its soft mask composited on white."""
    doc = fitz.open(SRC / pdf)
    info = doc.extract_image(xref)
    pix = fitz.Pixmap(doc, xref)
    if pix.n - pix.alpha > 3:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    im = Image.frombytes("RGBA" if pix.alpha else "RGB", (pix.width, pix.height), pix.samples)
    if info.get("smask"):
        mask = fitz.Pixmap(doc, info["smask"])
        m = Image.frombytes("L", (mask.width, mask.height), mask.samples).resize(im.size)
        im = im.convert("RGB")
        im.putalpha(m)
    if im.mode == "RGBA":
        bg = Image.new("RGB", im.size, "white")
        bg.paste(im, mask=im.split()[3])
        im = bg
    return im


def pdf_region(pdf: str, rect, scale=3) -> Image.Image:
    page = fitz.open(SRC / pdf)[0]
    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), clip=fitz.Rect(rect))
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def png(path, rect=None) -> Image.Image:
    im = Image.open(path).convert("RGB")
    return im.crop(rect) if rect else im


def cover(im: Image.Image, size, focus=(0.5, 0.5)) -> Image.Image:
    """object-fit: cover with a focal point."""
    tw, th = size
    scale = max(tw / im.width, th / im.height)
    w, h = round(im.width * scale), round(im.height * scale)
    im = im.resize((w, h), Image.LANCZOS)
    x = min(max(round(w * focus[0] - tw / 2), 0), w - tw)
    y = min(max(round(h * focus[1] - th / 2), 0), h - th)
    return im.crop((x, y, x + tw, y + th))


def out(name, im, size=TILE, focus=(0.5, 0.5)):
    save(cover(im, size, focus), str(OUT / f"{name}.jpg"), 86)
    print(name)


oasis = png(ROOT / "oasis-detail-level-3/branding m.png")
out("oasis", oasis.crop((100, 735, 920, 1355)))
out("oasis-home", oasis.crop((100, 720, 900, 1398)), size=(530, 448))

out("tanishq", pdf_image("Advert j.pdf", 64), focus=(0.5, 0.0))
out("tanishq-home", pdf_image("Advert j.pdf", 64), size=(432, 454), focus=(0.5, 0.35))
out("dettol", pdf_image("Advert g-1.pdf", 1140))
out("dettol-home", pdf_image("Advert g-1.pdf", 966), size=(394, 338), focus=(0.5, 0.45))

out("leap", pdf_image("Advert g.pdf", 28), focus=(0.5, 0.5))
out("leap-home", pdf_region("Advert g.pdf", (744, 884, 924, 1082), scale=4), size=(338, 372))
out("memento-mori", pdf_image("illus 2 g.pdf", 16))

out("people", pdf_image("Experi pho g.pdf", 87), focus=(0.5, 0.55))
out("dahl", png(SRC / "illus 2 g-10.png", (108, 644, 703, 1536)), focus=(0.5, 0.55))
out("feed-the-fins", png(SRC / "illus 2 g-14.png", (160, 883, 552, 1150)))
# whole figure, stool included (same fit as the Me, twice tile)
sys.path.insert(0, str(Path(__file__).parent / "pages"))
from _png_series import fit_tile  # noqa: E402

fit_tile(24, (116, 639, 743, 1529), (116, 890, 743, 1490), "src/assets/thumbs/me-twice.jpg", TILE, fill="plain")
print("me-twice")
