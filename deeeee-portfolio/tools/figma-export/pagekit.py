"""Build a level-3 project page's assets + a typed manifest from a Figma frame export.

    page = Page("memento-mori", "illus 2 g.pdf", card=(80, 538, 1359, 2025))
    page.sprite("arrow", (x0, y0, x1, y1))          # transparent, interactive overlay
    page.image("poster", (x0, y0, x1, y1), full=...)  # clickable -> lightbox (full-res)
    page.build()

Coordinates are design px of the frame. In the manifest everything is converted to
card-local coordinates (origin = inner top-left of the white card).
Outputs: src/assets/projects/<slug>/*.webp and manifest.ts
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import fitz
from PIL import Image, ImageDraw

from figlib import key_out, matte, save, slice_img

SRC = os.environ.get("FIGMA_SRC", "../design/raw")
ROOT = Path(__file__).resolve().parents[2]  # web/


def _camel(name: str) -> str:
    parts = name.replace("-", " ").replace("_", " ").split()
    return parts[0] + "".join(p.title() for p in parts[1:])


class Page:
    def __init__(self, slug: str, source: str, card: tuple[float, float, float, float], *, scale: float = 2,
                 slice_height: int = 1100, card_bg=(255, 255, 255), src_dir: str | None = None):
        self.slug = slug
        base = src_dir or SRC
        self.source = source if os.path.isabs(source) else f"{base}/{source}"
        self.is_pdf = self.source.lower().endswith(".pdf")
        self.card = card
        self.scale = scale if self.is_pdf else 1
        self.slice_height = slice_height
        self.card_bg = card_bg
        self.out = ROOT / "src/assets/projects" / slug
        self.sprites: list[dict] = []
        self.images: list[dict] = []
        self.erases: list[tuple] = []

    # ---- declarations -------------------------------------------------
    def erase(self, rect, color=None):
        """Paint a region of the slices flat (use under overlays that animate)."""
        self.erases.append((rect, color or self.card_bg))

    def sprite(self, name: str, rect, *, mode: str = "auto", erase: bool = True, ink=(0, 0, 0), bg=None,
               swap_white: int = 1):
        """Transparent overlay. mode: 'matte' (PDF, exact), 'key' (flat-bg line art, PNG sources),
        'crop' (opaque crop)."""
        if mode == "auto":
            mode = "matte" if self.is_pdf else "key"
        self.sprites.append(dict(name=name, rect=rect, mode=mode, ink=ink, bg=bg or self.card_bg,
                                 swap_white=swap_white))
        if erase:
            self.erase(rect, bg)

    def image(self, name: str, rect, *, full: str | None = None, full_rect=None, alt: str = ""):
        """Clickable image region. `full` = path of a higher-res file (e.g. extracted original);
        otherwise the region is rendered at 3x (PDF) or cropped (PNG)."""
        self.images.append(dict(name=name, rect=rect, full=full, full_rect=full_rect, alt=alt))

    # ---- build --------------------------------------------------------
    def _local(self, rect):
        x0, y0, x1, y1 = rect
        cx, cy = self.card[0], self.card[1]
        return dict(x=round(x0 - cx, 2), y=round(y0 - cy, 2), w=round(x1 - x0, 2), h=round(y1 - y0, 2))

    def build(self):
        self.out.mkdir(parents=True, exist_ok=True)
        for f in self.out.glob("*"):
            if f.suffix in (".webp", ".jpg", ".png"):
                f.unlink()
        cx0, cy0, cx1, cy1 = self.card
        sc = self.scale
        whole = slice_img(self.source, self.card, sc)
        draw = ImageDraw.Draw(whole)
        for rect, color in self.erases:
            x0, y0, x1, y1 = rect
            draw.rectangle([(x0 - cx0) * sc, (y0 - cy0) * sc, (x1 - cx0) * sc, (y1 - cy0) * sc], fill=tuple(color))

        imports, slices = [], []
        total_h = cy1 - cy0
        y, i = 0.0, 0
        while y < total_h - 0.5:
            h = min(self.slice_height, total_h - y)
            crop = whole.crop((0, round(y * sc), whole.width, round((y + h) * sc)))
            fn = f"slice-{i:02d}.webp"
            save(crop, str(self.out / fn), 84)
            imports.append(f"import slice{i} from './{fn}';")
            slices.append(f"  {{ src: slice{i}, y: {round(y, 2)}, h: {round(h, 2)} }},")
            y += h
            i += 1

        sprite_lines = []
        for s in self.sprites:
            fn = f"sprite-{s['name']}.webp"
            if s["mode"] == "matte":
                matte(self.source, s["rect"], str(self.out / fn), scale=max(sc, 3), swap_white=s["swap_white"])
            else:
                crop_scale = 3 if self.is_pdf and s["mode"] == "crop" else 1
                crop = slice_img(self.source, s["rect"], crop_scale)
                im = key_out(crop, s["bg"], ink=s["ink"]) if s["mode"] == "key" else crop
                save(im, str(self.out / fn), 90)
            var = "sprite" + _camel(s["name"]).title().replace(" ", "")
            imports.append(f"import {var} from './{fn}';")
            sprite_lines.append(f"  {json.dumps(s['name'])}: {{ src: {var}, ...{json.dumps(self._local(s['rect']))} }},")

        image_lines = []
        for im in self.images:
            fn = f"image-{im['name']}.jpg"
            if im["full"]:
                src = Image.open(im["full"])
                save(src.convert("RGB"), str(self.out / fn), 88)
            else:
                rect = im["full_rect"] or im["rect"]
                save(slice_img(self.source, rect, 3 if self.is_pdf else 1), str(self.out / fn), 88)
            var = "image" + _camel(im["name"]).title().replace(" ", "")
            imports.append(f"import {var} from './{fn}';")
            image_lines.append(
                f"  {json.dumps(im['name'])}: {{ full: {var}, alt: {json.dumps(im['alt'])}, ...{json.dumps(self._local(im['rect']))} }},")

        ts = [
            "/* Generated by tools/figma-export — do not edit by hand. */",
            "import type { ArtImage, ArtSlice, ArtSprite } from '@/components/artboard/types';",
            *imports,
            "",
            f"export const size = {{ width: {round(cx1 - cx0, 2)}, height: {round(total_h, 2)} }};",
            "",
            "export const slices: ArtSlice[] = [",
            *slices,
            "];",
            "",
            "export const sprites: Record<string, ArtSprite> = {",
            *sprite_lines,
            "};",
            "",
            "export const images: Record<string, ArtImage> = {",
            *image_lines,
            "};",
            "",
        ]
        (self.out / "manifest.ts").write_text("\n".join(ts))
        print(f"{self.slug}: {len(slices)} slices, {len(self.sprites)} sprites, {len(self.images)} images -> {self.out}")


def pdf_images(source: str) -> list[dict]:
    """List embedded images (xref, bbox, native size) of a PDF frame — handy for `image(full=...)`."""
    path = source if os.path.isabs(source) else f"{SRC}/{source}"
    doc = fitz.open(path)
    out = []
    for info in doc[0].get_image_info(xrefs=True):
        out.append(dict(xref=info["xref"], bbox=[round(v, 1) for v in info["bbox"]], size=(info["width"], info["height"])))
    return out


def export_pdf_image(source: str, xref: int, dest: str) -> str:
    path = source if os.path.isabs(source) else f"{SRC}/{source}"
    doc = fitz.open(path)
    pix = fitz.Pixmap(doc, xref)
    if pix.alpha or pix.n > 3:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(dest, quality=92)
    return dest
