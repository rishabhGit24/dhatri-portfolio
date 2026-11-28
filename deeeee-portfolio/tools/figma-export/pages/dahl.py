"""Dahl, slightly damp — overview (illus 2 g-2, Jam) + detail pieces peach (g-9) and rain (g-15)."""
from _png_series import crop, detail, heading_mask

OUT = "src/assets/projects/dahl"
detail("dahl/peach", 9, (108, 644, 704, 1536), "James and the giant peach meeting the sharks, watercolour and ink")
detail("dahl/rain", 15, (216, 679, 1223, 1434), "James standing alone in the rain between piles of luggage, watercolour and ink")

heading_mask(2, (450, 434, 930, 508), f"{OUT}/overview/heading.png")
# Tiles reuse the detail crops (same artwork, higher resolution than the overview frame).
crop(9, (108, 644, 704, 1536), f"{OUT}/overview/tile-peach.webp")
crop(15, (216, 679, 1223, 1434), f"{OUT}/overview/tile-rain.webp")
print("dahl overview done")
