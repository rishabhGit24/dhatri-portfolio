"""Me, twice — overview (illus 2 g-18, Jam) + detail pieces meditating (g-24) and standing (g-27)."""
from _png_series import detail, fit_tile, heading_mask

OUT = "src/assets/projects/me-twice"
detail("me-twice/meditating", 24, (116, 639, 743, 1529), "Self-portrait seated cross-legged on a stool with a halo")
detail("me-twice/standing", 27, (147, 660, 757, 1526), "Self-portrait standing, hands on hips, on yellow")

heading_mask(18, (619, 426, 853, 503), f"{OUT}/overview/heading.png")
# Tiles show each figure whole (the design's crops cut off the feet); 537x407 tiles written at 1.5x.
TILE = (806, 611)
fit_tile(24, (116, 639, 743, 1529), (116, 890, 743, 1490), f"{OUT}/overview/tile-meditating.webp", TILE, fill="plain")
fit_tile(27, (147, 660, 757, 1526), (147, 860, 757, 1475), f"{OUT}/overview/tile-standing.webp", TILE, trim=(4, 16))
print("me-twice overview done")
