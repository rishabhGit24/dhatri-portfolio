"""Site chrome (header, back button, footer controls) -> src/assets/chrome/*.svg

Themed colours are mapped to `currentColor`, so one SVG serves Grape, Jam and Moss.
Run from web/:  python tools/figma-export/extract_chrome.py
"""
import os

from figlib import vec_svg

SRC = os.environ.get("FIGMA_SRC", "../design/raw")
OUT = "src/assets/chrome"
JAM = f"{SRC}/illus 2 g.pdf"        # Memento mori frame, Jam theme
MOSS = f"{SRC}/Pho g.pdf"           # People photo frame, Moss theme
GRAPE = f"{SRC}/Experi pho g.pdf"   # People overview frame, Grape theme
PINK = "#f4b6b9"

jobs = [
    # name, source, rect (design px), colour -> currentColor
    ("logo", JAM, (74, 84, 366, 226), PINK),
    ("icon-mail", MOSS, (811, 153, 897, 235), None),
    ("icon-phone", MOSS, (940, 153, 1005, 234), None),
    ("icon-music", MOSS, (1052, 153, 1126, 223), None),
    ("menu-bubble", JAM, (1143, 142, 1364, 235), PINK),
    ("back-bubble", JAM, (74, 330, 248, 430), PINK),
    ("picker-grape", GRAPE, (86, 4776, 262, 4842), PINK),
    ("picker-jam", JAM, (102, 1943, 274, 2009), PINK),
    ("picker-moss", MOSS, (90, 2159, 274, 2229), "#f6f4ed"),
    ("custom-cursor-label", JAM, (296, 1962, 562, 1999), PINK),
    ("checkbox", JAM, (566, 1962, 602, 1999), PINK),
]

for name, src, rect, cur in jobs:
    n = vec_svg(src, rect, f"{OUT}/{name}.svg", current=cur)
    print(f"{name}: {n} paths")
