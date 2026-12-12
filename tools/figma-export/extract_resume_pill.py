import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def cut(src, ox, oy, out, box=(110, 1132, 485, 1262), s=0.8965, up=2):
    im = Image.open(src).convert("RGB")
    x0, y0, x1, y1 = box
    c = (round(ox + x0 * s), round(oy + y0 * s), round(ox + x1 * s), round(oy + y1 * s))
    a = np.array(im.crop(c)).astype(float)
    bg = np.median(np.concatenate([a[0], a[-1]]), 0)
    near = np.abs(a - bg).max(2) <= 10
    lab, _ = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(border))
    alpha = (~bgm).astype(float)
    lum = a.mean(2)
    edge = ~bgm & ndi.binary_dilation(bgm) & (lum > 60)
    alpha[edge] = np.clip((bg.mean() - lum[edge]) / bg.mean(), 0, 1)
    rgb = a.copy(); rgb[edge] = 0
    ys, xs = np.where(alpha > 0.05)
    t = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    rgba = np.dstack([rgb, alpha * 255])[t[1]:t[3], t[0]:t[2]]
    pm = rgba.copy(); pm[..., :3] *= pm[..., 3:4] / 255
    W, H = rgba.shape[1] * up, rgba.shape[0] * up
    ch = [np.array(Image.fromarray(pm[..., i].astype(np.float32)).resize((W, H), Image.LANCZOS)) for i in range(4)]
    A = np.clip(ch[3], 0, 255)
    rgb2 = np.stack(ch[:3], 2) / np.maximum(A[..., None] / 255, 1e-6)
    Image.fromarray(np.dstack([np.clip(rgb2, 0, 255), A]).round().astype(np.uint8)).save(out, optimize=True)
    print(out, (W, H), "design box x %.1f y %.1f w %.1f h %.1f" % (x0 + t[0] / s, y0 + t[1] / s, (t[2] - t[0]) / s, (t[3] - t[1]) / s), "bg", bg)

d = sys.argv[1]
cut(sys.argv[2], 14, 12, f"{d}/resume-pink.png")
cut(sys.argv[3], 13, 14, f"{d}/resume-moss.png")
