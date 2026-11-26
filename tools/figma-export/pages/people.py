"""People, mostly [and a cat] — overview (Experi pho g*.pdf) + photo detail frames (Pho g*.pdf).

Outputs src/assets/projects/people/: photos (detail + thumbnail sizes), hand-lettered
captions/titles as SVG, the "< >" bubble, and a generated manifest.ts with the layout.
"""
import json
import os
from pathlib import Path

import fitz
from PIL import Image

from figlib import vec_svg

SRC = os.environ.get("FIGMA_SRC", "../design/raw")
OUT = Path(__file__).resolve().parents[3] / "src/assets/projects/people"
OVERVIEW = f"{SRC}/Experi pho g.pdf"  # Grape
HEX = lambda c: "#%02x%02x%02x" % tuple(round(v * 255) for v in c)  # noqa: E731

# slug, caption, overview image xref, canonical detail frame (Moss unless it lacks the photo),
# overview caption rect, title follows the theme colour (else black as drawn)
PHOTOS = [
    ("rinse", "Rinse.", 169, "Pho g.pdf", (100, 1397, 208, 1444), True),
    ("green-meet-yellow", "Green, meet yellow.", 155, "Pho g-10.pdf", (527, 1395, 800, 1448), True),
    ("blue", "Blue.", 151, "Pho g-9.pdf", (955, 1395, 1064, 1445), True),
    ("two-moods", "Two moods.", 145, "Pho g-7.pdf", (114, 2281, 382, 2347), False),
    ("landlord", "Landlord.", 165, "Pho g-18.pdf", (960, 2277, 1143, 2348), False),
    ("blehhhhh", "Blehhhhh.", 127, "Pho g-15.pdf", (115, 3191, 308, 3252), False),
    ("we-meet-again", "We meet again.", 87, "Pho g-20.pdf", (536, 3197, 825, 3255), False),
    ("head-high", "Head high.", 101, "Pho g-21.pdf", (963, 3194, 1189, 3257), False),
    ("dont-step-on-it", "Don't step on it.", 141, "Pho g-26.pdf", (133, 4630, 612, 4723), False),
]
YEARS = {"dont-step-on-it": "2025"}


def mask_rects(page):
    """Figma soft-mask placeholders: plain black 4-segment fills that enclose other drawings."""
    dd = page.get_drawings()
    out = set()
    for d in dd:
        if d["type"] == "f" and d.get("fill") is not None and HEX(d["fill"]) == "#000000" \
                and len(d["items"]) == 4 and all(it[0] == "l" for it in d["items"]):
            inside = sum(1 for o in dd if o is not d and d["rect"].contains(o["rect"]))
            if inside >= 2:
                out.add(tuple(round(v, 2) for v in d["rect"]))
    return out


def glyph_box(pdf, rect, grow=(12, 10, 45, 10)):
    """Tight box around the hand-lettered glyphs near `rect` (catches trailing dots)."""
    page = fitz.open(pdf)[0]
    masks = mask_rects(page)
    x0, y0, x1, y1 = rect
    area = fitz.Rect(x0 - grow[0], y0 - grow[1], x1 + grow[2], y1 + grow[3])
    hits = [d["rect"] for d in page.get_drawings() if d.get("fill") is not None and area.contains(d["rect"])
            and tuple(round(v, 2) for v in d["rect"]) not in masks and d["rect"].width < area.width]
    return tuple(union(hits)) if hits else rect


def svg(pdf, rect, name, current=None, pad=2):
    page = fitz.open(pdf)[0]
    masks = mask_rects(page)
    keep = lambda d: tuple(round(v, 2) for v in d["rect"]) not in masks  # noqa: E731
    x0, y0, x1, y1 = rect
    vec_svg(pdf, (x0 - pad, y0 - pad, x1 + pad, y1 + pad), str(OUT / name), current=current,
            only=keep, exclude_mask_rects=False)
    return [round(x0 - pad, 1), round(y0 - pad, 1), round(x1 - x0 + 2 * pad, 1), round(y1 - y0 + 2 * pad, 1)]


def save_photo(doc, xref, name, edge, q):
    pix = fitz.Pixmap(doc, xref)
    if pix.alpha or pix.n > 3:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(OUT / name, quality=q, optimize=True, progressive=True)
    return im.size


def union(rects):
    r = fitz.Rect(rects[0])
    for o in rects[1:]:
        r |= o
    return r


def detail_layout(pdf):
    page = fitz.open(pdf)[0]
    dd = page.get_drawings()
    masks = mask_rects(page)
    img = page.get_image_info(xrefs=True)[0]
    ib = fitz.Rect(img["bbox"])
    pol = next(d["rect"] for d in dd if d.get("fill") and HEX(d["fill"]) == "#ffffff" and d["rect"].width > 500)
    ctrl = next(d for d in dd if d.get("fill") and HEX(d["fill"]) in ("#fff6ec", "#f4b7b9", "#f4b6b9", "#f6f4ed")
                and 150 < d["rect"].width < 200 and 70 < d["rect"].height < 100 and d["rect"].y0 > 400)
    glyphs = [d for d in dd if d.get("fill") and tuple(round(v, 2) for v in d["rect"]) not in masks]
    title = union([d["rect"] for d in glyphs if d["rect"].y0 > 420 and d["rect"].y1 < pol.y0 - 2
                   and d["rect"].x1 < ctrl["rect"].x0 - 5 and d["rect"].width < 500])
    below = [d["rect"] for d in glyphs if pol.contains(d["rect"]) and d["rect"].y0 > ib.y1 + 5]
    mid = (pol.x0 + pol.x1) / 2
    cap = union([r for r in below if r.x1 < mid + 120 and r.x0 < mid])
    year = union([r for r in below if r.x0 > mid + 100])
    return dict(img=ib, pol=pol, ctrl=ctrl["rect"], ctrl_fill=HEX(ctrl["fill"]), title=title, cap=cap, year=year)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in OUT.glob("*"):
        if f.suffix in (".jpg", ".svg", ".ts"):
            f.unlink()
    doc = fitz.open(OVERVIEW)

    imports, overview, details = [], [], []
    imports.append("import heading from './heading.svg?react';")
    hb = svg(OVERVIEW, glyph_box(OVERVIEW, (460, 420, 1005, 514), (2, 2, 2, 2)), "heading.svg", current="#f4b6b9")

    # Overview polaroids (frame rects + photo rects) from the Grape overview frame.
    page = doc[0]
    frames = sorted({tuple(round(v, 1) for v in d["rect"]) for d in page.get_drawings()
                     if d.get("fill") and HEX(d["fill"]) == "#ffffff" and d["rect"].width > 300},
                    key=lambda r: (r[1], r[0]))
    imgs = {}
    for info in page.get_image_info(xrefs=True):
        imgs.setdefault(info["xref"], [round(v, 1) for v in info["bbox"]])

    for i, (slug, caption, xref, frame_pdf, cap_rect, themed) in enumerate(PHOTOS):
        v = slug.replace("-", "_")
        save_photo(doc, xref, f"photo-{slug}.jpg", 2000, 85)
        save_photo(doc, xref, f"thumb-{slug}.jpg", 1000, 82)
        cap_box = svg(OVERVIEW, glyph_box(OVERVIEW, cap_rect), f"caption-{slug}.svg")
        ib = imgs[xref]
        fr = next(r for r in frames if r[0] - 1 <= ib[0] and r[2] + 1 >= ib[2] and r[1] - 1 <= ib[1] and r[3] + 1 >= ib[3])
        imports += [
            f"import photo_{v} from './photo-{slug}.jpg';",
            f"import thumb_{v} from './thumb-{slug}.jpg';",
            f"import caption_{v} from './caption-{slug}.svg';",
        ]
        overview.append(
            f"  {{ slug: '{slug}', caption: {json.dumps(caption)}, thumb: thumb_{v}, captionSvg: caption_{v}, "
            f"frame: {json.dumps(dict(x=fr[0], y=fr[1], w=round(fr[2]-fr[0], 1), h=round(fr[3]-fr[1], 1)))}, "
            f"photo: {json.dumps(dict(x=ib[0], y=ib[1], w=round(ib[2]-ib[0], 1), h=round(ib[3]-ib[1], 1)))}, "
            f"captionBox: {json.dumps(dict(x=cap_box[0], y=cap_box[1], w=cap_box[2], h=cap_box[3]))} }},"
        )

        pdf = f"{SRC}/{frame_pdf}"
        L = detail_layout(pdf)
        tcol = "#312722" if themed else None
        tb = svg(pdf, tuple(L["title"]), f"title-{slug}.svg", current=tcol)
        cb = svg(pdf, tuple(L["cap"]), f"detail-caption-{slug}.svg")
        yb = svg(pdf, tuple(L["year"]), f"year-{slug}.svg")
        imports += [
            f"import title_{v} from './title-{slug}.svg?react';",
            f"import dcap_{v} from './detail-caption-{slug}.svg';",
            f"import year_{v} from './year-{slug}.svg';",
        ]
        box = lambda r: dict(x=round(r.x0, 1), y=round(r.y0, 1), w=round(r.width, 1), h=round(r.height, 1))  # noqa: E731
        bx = lambda b: dict(x=b[0], y=b[1], w=b[2], h=b[3])  # noqa: E731
        details.append(
            f"  '{slug}': {{ photo: photo_{v}, Title: title_{v}, titleThemed: {str(themed).lower()}, "
            f"captionSvg: dcap_{v}, yearSvg: year_{v}, year: '{YEARS.get(slug, '2024')}', "
            f"layout: {json.dumps(dict(polaroid=box(L['pol']), photo=box(L['img']), control=box(L['ctrl']), title=bx(tb), caption=bx(cb), yearBox=bx(yb)))} }},"
        )
        if i == 0:
            # The "< >" bubble is the same in every frame; fill is themed via currentColor.
            svg(pdf, tuple(L["ctrl"]), "control.svg", current=L["ctrl_fill"], pad=10)
            imports.append("import Control from './control.svg?react';")

    ts = [
        "/* Generated by tools/figma-export/pages/people.py — do not edit by hand. */",
        "import type { PeopleManifest } from '@/features/projects/people/types';",
        *imports,
        "",
        "export const manifest: PeopleManifest = {",
        f"  heading: {{ Svg: heading, box: {json.dumps(dict(x=hb[0], y=hb[1], w=hb[2], h=hb[3]))} }},",
        "  Control,",
        "  overview: [",
        *overview,
        "  ],",
        "  details: {",
        *details,
        "  },",
        "};",
        "",
    ]
    (OUT / "manifest.ts").write_text("\n".join(ts))
    print("people: wrote", len(PHOTOS), "photos ->", OUT)


if __name__ == "__main__":
    main()
