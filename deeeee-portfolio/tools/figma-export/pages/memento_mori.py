"""Memento mori, with fish — Jam frame (illus 2 g.pdf)."""
import tempfile

from pagekit import Page, export_pdf_image

SRC_PDF = "illus 2 g.pdf"
TMP = tempfile.mkdtemp()
page = Page("memento-mori", SRC_PDF, card=(80, 538, 1359, 1925))

# "Take it home" was replaced by per-poster download buttons (PRD #12).
page.erase((662, 1232, 880, 1310))
page.sprite("arrow-desktop", (364, 1738, 412, 1866))
# "Desktop ver" label: re-set in the page as "Desktop version" (Satoshi Bold 24, as in the PDF).
page.erase((396, 1864, 537, 1896))

portrait = export_pdf_image(SRC_PDF, 22, f"{TMP}/portrait.jpg")
desktop = export_pdf_image(SRC_PDF, 16, f"{TMP}/desktop.jpg")
page.image("portrait", (165, 643, 598, 1414), full=portrait, alt="It all ends — phone wallpaper")
page.image("desktop", (165, 1500, 598, 1743), full=desktop, alt="It all ends — desktop wallpaper")
page.build()
