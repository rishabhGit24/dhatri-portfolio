"""Helpers to turn Figma PDF/PNG frame exports into web assets.

Coordinates are always in Figma design pixels (frames are 1440 wide).

- vec_svg(): rebuild the vector drawings inside a rect as a standalone SVG
             (optionally mapping one colour to `currentColor` so CSS can theme it).
- matte():   render any region (including soft-masked/textured strokes and images)
             as a transparent PNG/WebP using white/black difference matting.
- slice_png(): render/crop a region of a PDF or PNG frame as an opaque image.
"""
from __future__ import annotations

import re
from pathlib import Path

import fitz  # PyMuPDF
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None


def _hex(c) -> str:
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in c)


def _is_mask_rect(dr) -> bool:
    """Figma emits a plain black 4-segment rect for every soft-masked group; skip those."""
    fill = dr.get("fill")
    return dr["type"] == "f" and len(dr["items"]) in (1, 4) and fill is not None and _hex(fill) == "#000000" \
        and all(it[0] in ("l", "re") for it in dr["items"])


def vec_svg(pdf: str, rect, out: str, *, current: str | None = None, skip=(), pad: float = 0,
            only=None, exclude_mask_rects: bool = True) -> int:
    """Write the drawings fully inside `rect` as an SVG. `current` hex -> currentColor.
    `only(dr)` optional predicate to filter drawings. Returns number of paths."""
    x0, y0, x1, y1 = rect
    R = fitz.Rect(rect) + (-1, -1, 1, 1)
    page = fitz.open(pdf)[0]
    current = current.lower() if current else None
    skip = {s.lower() for s in skip}

    def P(pt):
        return f"{pt.x - x0 + pad:.2f} {pt.y - y0 + pad:.2f}"

    def col(c):
        h = _hex(c)
        return "currentColor" if current and h == current else h

    paths = []
    for dr in page.get_drawings():
        if not R.contains(dr["rect"]):
            continue
        if exclude_mask_rects and _is_mask_rect(dr):
            continue
        fill, stroke = dr.get("fill"), dr.get("color")
        if fill is not None and _hex(fill) in skip:
            continue
        if only and not only(dr):
            continue
        d, last = [], None
        for it in dr["items"]:
            k = it[0]
            if k in ("l", "c"):
                start = it[1]
                if last is None or abs(last.x - start.x) > 0.01 or abs(last.y - start.y) > 0.01:
                    d.append("M" + P(start))
                if k == "l":
                    d.append("L" + P(it[2]))
                    last = it[2]
                else:
                    d.append("C" + P(it[2]) + " " + P(it[3]) + " " + P(it[4]))
                    last = it[4]
            elif k == "re":
                q = it[1]
                d.append(f"M{P(q.tl)}L{P(q.tr)}L{P(q.br)}L{P(q.bl)}Z")
                last = None
            elif k == "qu":
                q = it[1]
                d.append(f"M{P(q.ul)}L{P(q.ur)}L{P(q.lr)}L{P(q.ll)}Z")
                last = None
        if dr.get("closePath") and d:
            d.append("Z")
        attrs = []
        if dr["type"] in ("f", "fs") and fill is not None:
            attrs.append(f'fill="{col(fill)}"')
            if dr.get("even_odd"):
                attrs.append('fill-rule="evenodd"')
            if (dr.get("fill_opacity") or 1) < 1:
                attrs.append(f'fill-opacity="{dr["fill_opacity"]:.3f}"')
        else:
            attrs.append('fill="none"')
        if dr["type"] in ("s", "fs") and stroke is not None:
            attrs.append(f'stroke="{col(stroke)}" stroke-width="{dr.get("width") or 1:.2f}" '
                         'stroke-linecap="round" stroke-linejoin="round"')
        paths.append(f'<path d="{"".join(d)}" {" ".join(attrs)}/>')
    w, h = x1 - x0 + 2 * pad, y1 - y0 + 2 * pad
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.0f}" height="{h:.0f}" '
        f'viewBox="0 0 {w:.2f} {h:.2f}" fill="none">' + "".join(paths) + "</svg>"
    )
    return len(paths)


def _render_with_bg(pdf: str, rect, scale: float, col: bytes, swap_bg: bool, swap_white: int):
    doc = fitz.open(pdf)
    page = doc[0]
    xref = page.get_contents()[0]
    s = doc.xref_stream(xref)
    ops = list(re.finditer(rb"\n([0-9.]+) ([0-9.]+) ([0-9.]+) scn\n", s))
    targets = []
    if swap_bg:
        targets.append(ops[0])
    if swap_white:
        whites = [m for m in ops[1:] if m.group(1) == m.group(2) == m.group(3) == b"1.000000"]
        targets += whites[:swap_white]
    for m in sorted(targets, key=lambda m: -m.start()):
        s = s[: m.start()] + b"\n%s %s %s scn\n" % ((col,) * 3) + s[m.end():]
    doc.update_stream(xref, s)
    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), clip=fitz.Rect(rect))
    return np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, pix.n)[..., :3].astype(np.float32) / 255


def matte(pdf: str, rect, out: str, *, scale: float = 3, swap_bg: bool = True, swap_white: int = 1,
          trim: bool = False, quality: int = 90) -> tuple[int, int]:
    """Transparent render of `rect`: page background + first `swap_white` white fills
    (the card) are rendered as white and as black, alpha is recovered from the difference."""
    w = _render_with_bg(pdf, rect, scale, b"1", swap_bg, swap_white)
    b = _render_with_bg(pdf, rect, scale, b"0", swap_bg, swap_white)
    al = np.clip(1 - (w - b).mean(axis=2), 0, 1)
    rgb = np.where(al[..., None] > 1e-3, np.clip(b / np.maximum(al[..., None], 1e-3), 0, 1), 0)
    im = Image.fromarray(np.dstack([rgb * 255, al * 255]).round().astype(np.uint8), "RGBA")
    if trim and im.getbbox():
        im = im.crop(im.getbbox())
    save(im, out, quality)
    return im.size


def key_out(img: Image.Image, bg: tuple[int, int, int], *, ink=(0, 0, 0)) -> Image.Image:
    """For single-colour line art on a flat background (PNG-only sources):
    alpha from distance to the background colour, colour forced to `ink`."""
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    bgv, inkv = np.array(bg, np.float32), np.array(ink, np.float32)
    denom = np.linalg.norm(inkv - bgv) or 1
    al = np.clip(np.linalg.norm(a - bgv, axis=2) / denom, 0, 1)
    out = np.dstack([np.broadcast_to(inkv, a.shape), al * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def slice_img(src: str, rect, scale: float = 2) -> Image.Image:
    """Opaque render/crop of a region from a PDF (vector, any scale) or PNG frame (1x)."""
    if src.lower().endswith(".pdf"):
        page = fitz.open(src)[0]
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), clip=fitz.Rect(rect))
        return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im = Image.open(src).convert("RGB")
    return im.crop(tuple(round(v) for v in rect))


def save(im: Image.Image, out: str, quality: int = 86):
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    if out.endswith(".webp"):
        im.save(out, quality=quality, method=6)
    elif out.endswith(".jpg"):
        im.convert("RGB").save(out, quality=quality, optimize=True, progressive=True)
    else:
        im.save(out, optimize=True)


def extract_images(pdf: str, outdir: str, prefix: str) -> list[dict]:
    """Save every embedded raster image at native resolution; returns bbox info."""
    doc = fitz.open(pdf)
    page = doc[0]
    res = []
    for i, info in enumerate(page.get_image_info(xrefs=True)):
        xref = info["xref"]
        if not xref:
            continue
        pix = fitz.Pixmap(doc, xref)
        if pix.alpha or pix.n > 3:
            pix = fitz.Pixmap(fitz.csRGB, pix)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        out = f"{outdir}/{prefix}-{i}.jpg"
        save(im, out, 88)
        res.append({"file": out, "bbox": [round(v, 1) for v in info["bbox"]], "size": im.size})
    return res
