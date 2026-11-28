"""Dettol spec campaign — Jam frame (Advert g-1.pdf, 1440x12750).

The soap bubbles are instances of a few vector templates (rotated / flipped / scaled).
Each template is exported once as SVG; every bubble becomes {template, affine matrix}
so the page can push bubbles around individually (BubbleField).
Arrows are vector sprites; bubbles + arrows are redacted out of the slices.
"""
from __future__ import annotations

import json
from pathlib import Path

import fitz
import numpy as np

from figlib import vec_svg
from pagekit import SRC, Page, export_pdf_image
from dettol_hover import PUMP_ERASE
from tanishq import TMP, redacted_copy, svg_of, ts_box, vector_group, write_extras, _key

CARD = (79, 703, 1358, 12645)

BUBBLE_REGIONS = [  # the three bubble areas (+ two strays next to the social posts / metro panel)
    (70, 1860, 1375, 2300),
    (70, 6435, 430, 6760),
    (905, 11395, 1120, 11590),
    (125, 11540, 235, 11640),
    (70, 11670, 1375, 12700),
]
BLOB_OPACITY = 0.3  # each blue blob sits in its own 30% opacity group; highlights are opaque

ARROW_AREAS = [(279, 3095, 377, 3260), (383, 4778, 531, 4955), (261, 7762, 518, 7903), (839, 10621, 885, 10733)]

IMAGES = [  # name, xref, visible rect (clipped to the card), alt
    ("logo", 1036, (85.6, 703, 1354.4, 1662), "Dettol logo"),
    ("magazine-1", 1276, (87, 2605.8, 486.7, 3091.2), "Magazine ad: Goes to bed with them too"),
    ("magazine-2", 966, (486.7, 2606, 926.3, 3091), "Magazine ad: The shield that beats every mess"),
    ("magazine-3", 1120, (932, 2606, 1351, 3090), "Magazine ad: Protected before every bite"),
    ("hands", 1256, (454, 3527.8, 1350, 4464.2), "Hand-drawn hands holding a ball"),
    ("social-1", 1330, (121.6, 5024, 716.2, 5964.6), "Social post: I wash before snack timeee!"),
    ("social-2", 888, (836.7, 5102, 1270.8, 5788.8), "Social post: Can I wash again??"),
    ("social-3", 86, (747.7, 5837, 1229.1, 6598.6), "Social post: I like the green bottle!"),
    ("poster-photo", 1236, (105, 7044.7, 778, 7711.3), "Poster mock-up: I look clean but... am I really?"),
    ("poster-flat", 1176, (815, 7044.5, 1326, 7711.5), "Poster artwork"),
    ("banner", 1164, (95.8, 8265, 1343.2, 8967), "Website banner"),
    ("laptop", 1144, (243, 9391, 1236, 10384), "Website banner on a laptop"),
    ("metro", 1140, (93.8, 10775, 1344.2, 11448), "Metro panel"),
]


def is_mask(dr) -> bool:
    f = dr.get("fill")
    return dr["type"] == "f" and len(dr["items"]) == 4 and f is not None and max(f) < 0.01


def bubble_groups(page) -> list[list[dict]]:
    regions = [fitz.Rect(r) for r in BUBBLE_REGIONS]
    groups, cur, mask = [], None, None
    for dr in page.get_drawings():
        if not any(R.contains(dr["rect"]) for R in regions):
            cur = None
            continue
        if is_mask(dr):
            cur, mask = [], fitz.Rect(dr["rect"]) + (-12, -12, 12, 12)
            groups.append(cur)
            continue
        if cur is not None and mask.contains(dr["rect"]):
            cur.append(dr)
    # keep only bubbles (footer controls also start with a mask rect)
    return [g for g in groups if g and len(g[0]["items"]) == 8 and g[0].get("fill")
            and "%02x%02x%02x" % tuple(round(c * 255) for c in g[0]["fill"]) == "bcd7e5"]


def points(drs) -> np.ndarray:
    pts = []
    for d in drs:
        for it in d["items"]:
            for v in it[1:]:
                if isinstance(v, fitz.Point):
                    pts.append((v.x, v.y))
                elif isinstance(v, fitz.Rect):
                    pts += [(v.x0, v.y0), (v.x1, v.y1)]
                elif isinstance(v, fitz.Quad):
                    pts += [(q.x, q.y) for q in (v.ul, v.ur, v.ll, v.lr)]
    return np.array(pts, float)


def main():
    pdf = f"{SRC}/Advert g-1.pdf"
    page = fitz.open(pdf)[0]
    out = Path(__file__).resolve().parents[3] / "src/assets/projects/dettol"
    out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.svg"):
        f.unlink()

    groups = bubble_groups(page)
    arrows = [vector_group(page, a) for a in ARROW_AREAS]
    assert all(arrows), "missing arrow"

    # Redact whole bubble areas: per-bubble rects miss copies nested in form XObjects.
    redact = [fitz.Rect(r) for r in BUBBLE_REGIONS]
    redact += [fitz.Rect(d["rect"]) + (-1, -1, 1, 1) for drs in arrows for d in drs]
    clean = redacted_copy(pdf, redact, "dettol-clean")

    p = Page("dettol", clean, card=CARD)
    p.erase((79, 703, 86, 12645))      # baked outline (the shared card draws its own)
    p.erase((1351, 703, 1358, 12645))
    p.erase((79, 703, 190, 800))       # top corners (outside the rounded white fill)
    p.erase((1250, 703, 1358, 800))
    p.erase((79, 12540, 640, 12645))   # footer tab (shared footer sits here)
    p.erase((1250, 12540, 1358, 12645))
    for rect in PUMP_ERASE:            # banner pump heads: drawn by the page so they can be pressed
        p.erase(rect)
    for name, xref, rect, alt in IMAGES:
        full = export_pdf_image(pdf, xref, f"{TMP}/{name}.jpg")
        p.image(name, rect, full=full, alt=alt)
    p.build()

    # --- bubbles: templates + per-instance affine transforms -------------------
    templates: dict[tuple, dict] = {}
    instances = []
    for g in groups:
        sig = tuple(len(d["items"]) for d in g)
        if sig not in templates:
            idx = len(templates)
            fn = f"bubble-{idx}.svg"
            keys = {_key(d) for d in g}
            u = fitz.Rect(g[0]["rect"])
            for d in g[1:]:
                u |= d["rect"]
            rect = (u.x0 - 1, u.y0 - 1, u.x1 + 1, u.y1 + 1)
            vec_svg(pdf, rect, str(out / fn), only=lambda d, k=keys: _key(d) in k, exclude_mask_rects=False)
            svg = (out / fn).read_text().replace('fill="#bcd7e5"', f'fill="#bcd7e5" fill-opacity="{BLOB_OPACITY}"')
            head, *parts = svg.split("<path")
            uniq = list(dict.fromkeys(parts))  # the duplicate copy has identical geometry: keep one
            uniq[-1] = uniq[-1].replace("</svg>", "")
            (out / fn).write_text(head + "".join("<path" + x for x in uniq) + "</svg>")
            templates[sig] = {"idx": idx, "fn": fn, "rect": rect, "pts": points(g)}
        t = templates[sig]
        src, dst = t["pts"], points(g)
        A = np.hstack([src, np.ones((len(src), 1))])
        M, *_ = np.linalg.lstsq(A, dst, rcond=None)          # [x y 1] @ M = [x' y']
        err = np.abs(A @ M - dst).max()
        assert err < 0.6, f"bubble fit error {err}"
        a, b, c, d = M[0, 0], M[0, 1], M[1, 0], M[1, 1]       # x' = a x + c y + e ; y' = b x + d y + f
        e, f = M[2, 0], M[2, 1]
        p0 = np.array(t["rect"][:2])
        lin = np.array([[a, c], [b, d]])
        tx, ty = lin @ p0 + np.array([e, f]) - p0               # CSS: translate(T) matrix(a,b,c,d,0,0), origin 0 0
        u = fitz.Rect(g[0]["rect"])
        for dd in g[1:]:
            u |= dd["rect"]
        instances.append([t["idx"], *[round(float(v), 4) for v in (a, b, c, d)], round(float(tx), 2), round(float(ty), 2),
                          round((u.x0 + u.x1) / 2 - CARD[0], 1), round((u.y0 + u.y1) / 2 - CARD[1], 1),
                          round(max(u.width, u.height) / 2, 1)])

    # Figma paints many bubbles twice at the same spot (stacked 30% blobs give the final
    # tint, verified against the frame), so every instance is kept, in paint order.
    header = ["import type { ArtSprite } from '@/components/artboard/types';"]
    tpl_lines = []
    for t in sorted(templates.values(), key=lambda t: t["idx"]):
        header.append(f"import bubble{t['idx']} from './{t['fn']}';")
        tpl_lines.append(f"  {{ src: bubble{t['idx']}, ...{json.dumps(ts_box(t['rect'], CARD))} }},")
    arrow_lines = []
    for i, drs in enumerate(arrows):
        fn = f"arrow-{i:02d}.svg"
        rect = svg_of(pdf, drs, str(out / fn))
        header.append(f"import arrow{i} from './{fn}';")
        arrow_lines.append(f"  {{ src: arrow{i}, ...{json.dumps(ts_box(rect, CARD))} }},")
    body = [
        "export const arrows: ArtSprite[] = [", *arrow_lines, "];", "",
        "/** Bubble artwork templates (card-local design px). */",
        "export const bubbleTemplates: ArtSprite[] = [", *tpl_lines, "];", "",
        "/** [template, a, b, c, d, tx, ty, restCenterX, restCenterY, radius] in paint order. */",
        "export const bubbles: number[][] = " + json.dumps(instances, separators=(",", ":")) + ";",
    ]
    write_extras(out, header, body)
    vec_svg(pdf, (357, 535, 1101, 691), str(out / "title.svg"), current="#f4b6b9")
    print(f"dettol extras: {len(instances)} bubbles from {len(templates)} templates, {len(arrows)} arrows")


if __name__ == "__main__":
    main()
