"""Me, twice — overview (illus 2 g-18, Jam) + detail pieces meditating (g-24) and standing (g-27)."""
from _png_series import crop, detail, heading_mask

OUT = "src/assets/projects/me-twice"
detail("me-twice/meditating", 24, (116, 639, 743, 1529), "Self-portrait seated cross-legged on a stool with a halo")
detail("me-twice/standing", 27, (147, 660, 757, 1526), "Self-portrait standing, hands on hips, on yellow")

heading_mask(18, (619, 426, 853, 503), f"{OUT}/overview/heading.png")
crop(18, (140, 695, 677, 1102), f"{OUT}/overview/tile-meditating.webp")
crop(18, (761, 695, 1298, 1102), f"{OUT}/overview/tile-standing.webp")
print("me-twice overview done")
