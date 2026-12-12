"""Characters for the Designer & Developer page: cutout, open eyes, theme variants."""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

PINK = np.array([224.0, 192.0, 192.0])
GREEN = np.array([168.0, 177.0, 55.0])
EYE_WHITE_REF = np.array([244.0, 244.0, 236.0])

def process(src, outdir, name, drop):
    a = np.array(Image.open(src).convert("RGB")).astype(float)
    H, W = a.shape[:2]
    lum = a.mean(2)
    ink = lum < 100
    lab, n = ndi.label(ink)
    objs = ndi.find_objects(lab)
    # drop stray arrow pieces at the crop edges
    for k, sl in enumerate(objs, 1):
        if drop(sl):
            m = ndi.binary_dilation(lab == k, iterations=3)
            a[m] = 252
    lum = a.mean(2)
    ink = lum < 100
    lab, n = ndi.label(ink)
    objs = ndi.find_objects(lab)
    # pupils: solid dark ovals sitting in the eye white
    eyewhite = np.abs(a - EYE_WHITE_REF).max(2) <= 10
    pupils = []
    for k, sl in enumerate(objs, 1):
        comp = lab == k
        sz = comp.sum()
        if sz < 1000 or sz > 4000:
            continue
        ring = ndi.binary_dilation(comp, iterations=4) & ~ndi.binary_dilation(comp, iterations=1)
        if eyewhite[ring].mean() > 0.6:
            ys, xs = np.where(comp)
            pupils.append(dict(k=k, cx=float(xs.mean()), cy=float(ys.mean()),
                               rx=(xs.max() - xs.min() + 1) / 2, ry=(ys.max() - ys.min() + 1) / 2))
    pupils.sort(key=lambda p: p["cx"])
    assert len(pupils) == 2, pupils
    ew_colour = np.median(a[eyewhite], 0)
    # eye interiors = eye white connected to each pupil (+ the pupil), made see-through
    holes = np.zeros((H, W), bool)
    eyes = []
    for p in pupils:
        pm = lab == p["k"]
        region = eyewhite | ndi.binary_dilation(pm, iterations=2)
        rl, _ = ndi.label(region)
        ids = set(np.unique(rl[ndi.binary_dilation(pm, iterations=3) & region])) - {0}
        eye = np.isin(rl, list(ids))
        holes |= eye
        ys, xs = np.where(eye)
        eyes.append(dict(x0=int(xs.min()), x1=int(xs.max()) + 1, y0=int(ys.min()), y1=int(ys.max()) + 1))
    # background off (flood from the border)
    bgnear = np.abs(a - 252).max(2) <= 4
    bl, _ = ndi.label(bgnear)
    border = set(np.unique(np.concatenate([bl[0], bl[-1], bl[:, 0], bl[:, -1]]))) - {0}
    bg = np.isin(bl, list(border))
    alpha = np.ones((H, W))
    alpha[bg] = 0
    alpha[holes] = 0
    # soft edge where the outline meets the background
    edge = ~bg & ndi.binary_dilation(bg) & (lum > 60)
    alpha[edge] = np.clip((252 - lum[edge]) / 252, 0, 1)
    rgb = a.copy()
    rgb[edge] = 0
    ys, xs = np.where(alpha > 0.02)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    for theme, col in (("pink", PINK), ("moss", GREEN)):
        out = rgb.copy()
        if theme == "moss":
            pinkness = np.clip((rgb[..., 0] - rgb[..., 1]) / (PINK[0] - PINK[1]), 0, 1)
            pinkness[pinkness < 0.15] = 0
            out = rgb + pinkness[..., None] * (GREEN - PINK)
        o = np.dstack([np.clip(out, 0, 255), alpha * 255]).round().astype(np.uint8)
        Image.fromarray(o[box[1]:box[3], box[0]:box[2]]).save(f"{outdir}/{name}-{theme}.png", optimize=True)
    meta = dict(size=[box[2] - box[0], box[3] - box[1]], eyeWhite="#%02x%02x%02x" % tuple(int(v) for v in ew_colour),
                pupils=[dict(cx=round(p["cx"] - box[0], 1), cy=round(p["cy"] - box[1], 1), rx=p["rx"], ry=p["ry"]) for p in pupils],
                eyes=[dict(x=e["x0"] - box[0], y=e["y0"] - box[1], w=e["x1"] - e["x0"], h=e["y1"] - e["y0"]) for e in eyes])
    print(name, json.dumps(meta))

out = sys.argv[3]
process(sys.argv[1], out, "designer", lambda sl: sl[1].stop >= 640 and sl[0].stop < 260 and (sl[1].stop - sl[1].start) < 60)
process(sys.argv[2], out, "developer", lambda sl: sl[1].start == 0 and sl[0].stop < 230)
