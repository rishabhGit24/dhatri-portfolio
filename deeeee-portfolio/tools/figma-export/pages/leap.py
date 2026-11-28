"""Leap kindergarten report cards — Jam frame (Advert g.pdf, 1440 x 6953)."""
from figlib import key_out, save, slice_img, vec_svg
from pagekit import Page

SRC_PDF = "Advert g.pdf"
# Card inner top-left (79, 703); the design's footer tab (79,6764)-(622,6864) is drawn by <SiteFooter>.
page = Page("leap", SRC_PDF, card=(79, 703, 1358, 6864))
page.erase((79, 6764, 622, 6864))

# Hand-drawn arrows (wiggle on hover)
# (This PDF nests everything in a soft-masked form, so key black line art off white at 3x.)
ARROWS = {
    "arrow-k2": (895, 3558, 973, 3764),
    "arrow-flat": (505, 4300, 541, 4430),
    "arrow-nursery": (668, 5424, 780, 5627),
}
for name, rect in ARROWS.items():
    page.sprite(name, rect, mode="key")

# Opaque crops on the white card (the page draws them with mix-blend-mode: multiply, so their
# white box never shows): the trampoline bounces, the butterflies flap, on hover.
page.sprite("trampoline", (644, 6437, 1330, 6851), mode="crop")
page.sprite("butterfly-1", (674, 5942, 724, 5986), mode="crop")
page.sprite("butterfly-2", (288, 6171, 359, 6231), mode="crop")

# Clickable images (rendered at 3x for the lightbox)
page.image("cover-k1", (140, 900, 340, 1300), alt="Kindergarten 1 report card cover")
page.image("cover-k2", (440, 860, 615, 1280), alt="Kindergarten 2 report card cover")
page.image("cover-toddler", (730, 880, 935, 1290), alt="Toddler report card cover")
page.image("cover-nursery", (1025, 830, 1240, 1280), alt="Nursery report card cover")
page.image("k2-mockup", (195, 2540, 1335, 3610), alt="K2 report card, opened trifold")
page.image("k2-flat-inside", (84, 3871, 708, 4298), alt="K2 report card flat design, inside")
page.image("k2-flat-outside", (718, 3878, 1334, 4298), alt="K2 report card flat design, outside")
page.image("nursery", (125, 5055, 505, 5425), alt="Nursery report card")
page.image("toddler", (505, 5045, 865, 5425), alt="Toddler report card")
page.image("k1", (900, 5055, 1305, 5425), alt="K1 report card")
page.build()
for name, rect in ARROWS.items():
    save(key_out(slice_img(page.source, rect, 3), (255, 255, 255)), str(page.out / f"sprite-{name}.webp"), 90)

# Title sticker on the page background: pink paper -> currentColor (themed via --c-bubble)
vec_svg(f"{page.source}", (224, 518, 1178, 708), str(page.out / "title.svg"), current="#f4b6b9")
