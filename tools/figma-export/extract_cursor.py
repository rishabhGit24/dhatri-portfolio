import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def cut(src, out, width=128):
    a = np.array(Image.open(src).convert("RGB")).astype(float)
    bg = np.array([244.0, 244.0, 244.0])
    near = (np.abs(a - bg).max(2) <= 5)
    lab, _ = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgreg = np.isin(lab, list(border))
    hand = ~bgreg
    hl, n = ndi.label(hand)
    sizes = ndi.sum(hand, hl, range(1, n + 1))
    hand = hl == (np.argmax(sizes) + 1)
    hand = ndi.binary_fill_holes(hand)
    lum = a.mean(2)
    outer = hand & ndi.binary_dilation(~hand)
    ring = hand & ~ndi.binary_erosion(hand, iterations=2)
    alpha = hand.astype(float)
    rgb = a.copy()
    soft = ring & (lum > 60)
    alpha[soft] = np.clip((244 - lum[soft]) / 244, 0, 1)
    rgb[soft] = 0
    ys, xs = np.where(alpha > 0.05)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([rgb, alpha * 255])[y0:y1, x0:x1]
    # premultiplied resize
    pm = rgba.copy(); pm[..., :3] *= pm[..., 3:4] / 255
    h = round(rgba.shape[0] * width / rgba.shape[1])
    ch = [np.array(Image.fromarray(pm[..., i].astype(np.float32)).resize((width, h), Image.LANCZOS)) for i in range(4)]
    A = np.clip(ch[3], 0, 255)
    rgb2 = np.stack(ch[:3], 2) / np.maximum(A[..., None] / 255, 1e-6)
    o = np.dstack([np.clip(rgb2, 0, 255), A]).round().astype(np.uint8)
    Image.fromarray(o).save(out)
    top = np.where(A[:3].max(0) > 128)[0]
    print(out, o.shape, "tip x %.3f" % ((top.min() + top.max()) / 2 / width))

cut(sys.argv[1], sys.argv[2]); cut(sys.argv[3], sys.argv[4])
