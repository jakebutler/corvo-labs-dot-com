"""Cut each raven pose out of the model sheet into transparent textures.

usage: extract.py SHEET.png OUT_DIR

SHEET is either the original 1448 px model sheet or an upscaled copy of it (see
README.md: Real-ESRGAN 4x). Pose boxes and rig coordinates are written against the
original sheet, so the script works out the scale factor K from the sheet width.

Writes, per pose:
  <pose>.webp      rig-sized texture (2 px per original sheet px)
  <pose>@2x.webp   twice that, only when the sheet is 4x or larger
  <pose>.png       the largest version, for the other scripts
plus _contact_*.jpg sheets for checking edges on white, coral and charcoal.
Copy the .webp files to public/raven/.
"""
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi

SHEET, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
SCALE = 2        # rig units per original sheet px
PAD = 16
BASE_W = 1448    # width of the original sheet the boxes below were measured on

# x0, y0, x1, y1 on the sheet (tight figure bounds)
POSES = {
    'bust-front':         (169, 19, 372, 216),
    'bust-profile':       (587, 17, 848, 218),
    'bust-three-quarter': (1052, 15, 1276, 217),
    'front':              (199, 258, 345, 489),
    'profile':            (564, 258, 862, 492),
    'three-quarter':      (1042, 259, 1295, 492),
    'tree':               (42, 519, 469, 752),
    'hike':               (544, 522, 899, 752),
    'gym':                (1070, 532, 1313, 752),
    'desk':               (67, 782, 445, 1044),
    'cool':               (603, 785, 860, 1038),
    'teach':              (979, 786, 1401, 1034),
}
# caption strips to wipe before matting (x0,y0,x1,y1)
LABELS = [(150, 222, 1320, 247), (150, 494, 1320, 519), (150, 753, 1320, 776), (150, 1046, 1320, 1072)]

Image.MAX_IMAGE_PIXELS = None
sheet = np.asarray(Image.open(SHEET).convert('RGB')).astype(np.float32)
H, W, _ = sheet.shape
K = max(1, round(W / BASE_W))          # sheet px per original px
gbg = np.median(sheet[::K, ::K].reshape(-1, 3), axis=0)
for (x0, y0, x1, y1) in LABELS:
    sheet[y0 * K:y1 * K, x0 * K:x1 * K] = gbg

def smooth_bg(crop):
    """low-frequency paper colour under the figure, from pixels that are clearly paper"""
    d = np.abs(crop - gbg).max(axis=2)
    paper = d < 10
    paper = ndi.binary_erosion(paper, iterations=2 * K)
    out = np.empty_like(crop)
    for c in range(3):
        num = ndi.gaussian_filter(np.where(paper, crop[..., c], 0), 18 * K)
        den = ndi.gaussian_filter(paper.astype(np.float32), 18 * K)
        est = np.where(den > 0.02, num / np.maximum(den, 1e-6), gbg[c])
        out[..., c] = est
    return out

# per-pose matting options: largest enclosed hole (native px) that counts as part of the figure,
# and polygons (2x texture coords) forced solid where pale paper props match the sheet colour
OPTS = {
    'bust-front': {'fill_max': 700}, 'bust-profile': {'fill_max': 700}, 'bust-three-quarter': {'fill_max': 700},
    'teach': {'fill_max': 10**9},
    'desk': {'polys': [[(466,160),(603,140),(556,236),(548,280),(500,326),(430,326),(418,262)],
                       [(548,292),(620,272),(712,270),(752,268),(752,318),(690,342),(552,342)]]},
}

def fill_small_holes(mask, max_area):
    filled = ndi.binary_fill_holes(mask)
    holes = filled & ~mask
    if max_area < 10**8:
        holes[int(mask.shape[0] * 0.45):] = False  # only eye whites; gaps lower down are real gaps
    lab, n = ndi.label(holes)
    if not n: return mask
    sizes = ndi.sum(holes, lab, range(1, n + 1))
    ok = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s <= max_area * K * K])
    return mask | ok

def matte(crop, solid_extra=None, fill_max=260):
    bg = smooth_bg(crop)
    diff = np.abs(crop - bg).max(axis=2)
    solid = diff > 34
    solid = ndi.binary_opening(solid, iterations=K)
    solid = ndi.binary_closing(solid, iterations=2 * K)
    # the sheet's paper leaves pale slivers along cut edges (under the beak, between
    # feather tips). Drop anything about as light as the paper that touches the outside.
    pale = solid & ((crop - bg).min(axis=2) > -26)
    rim = ndi.binary_propagation(ndi.binary_dilation(~solid, iterations=K) & pale, mask=pale)
    solid &= ~rim
    if solid_extra is not None:
        solid |= solid_extra
    solid = fill_small_holes(solid, fill_max)
    # drop specks
    lab, n = ndi.label(solid)
    if n:
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 60 * K * K])
        solid = keep
    # an upscaled sheet already has crisp edges, so the edge blur does not grow with K
    solid_a = np.clip(ndi.gaussian_filter(solid.astype(np.float32), 0.7 if K == 1 else 1.1) * 1.6 - 0.3, 0, 1)
    # contact shadow: how much darker than paper
    dark = 1.0 - np.min(crop / np.maximum(bg, 1), axis=2)
    dark = np.clip((dark - 0.035) / (1 - 0.035), 0, 1)
    near = ndi.distance_transform_edt(~solid) < 26 * K
    dark = np.where(near, dark, 0)
    dark = ndi.gaussian_filter(dark, 0.6 * K)
    a = np.maximum(solid_a, dark)
    a3 = a[..., None]
    fg = np.where(a3 > 0.004, (crop - (1 - a3) * bg) / np.maximum(a3, 0.004), 0)
    fg = np.clip(fg, 0, 255)
    return fg, a, solid

def resize_pm(pm, size):
    """resize a premultiplied float RGBA array, return straight-alpha uint8 RGBA"""
    if (pm.shape[1], pm.shape[0]) != size:
        chans = [Image.fromarray(pm[..., i]).resize(size, Image.LANCZOS) for i in range(4)]
        pm = np.dstack([np.asarray(c) for c in chans])
    a = np.clip(pm[..., 3], 0, 255)
    rgb = np.where(a[..., None] > 1, pm[..., :3] / np.maximum(a[..., None] / 255, 1e-3), 0)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).astype(np.uint8), 'RGBA')

meta = {}
for name, (x0, y0, x1, y1) in POSES.items():
    cx0, cy0 = max(0, x0 - PAD), max(0, y0 - PAD)
    cx1, cy1 = min(W // K, x1 + PAD), min(H // K, y1 + PAD)
    crop = sheet[cy0 * K:cy1 * K, cx0 * K:cx1 * K].copy()
    o = OPTS.get(name, {})
    h, w = cy1 - cy0, cx1 - cx0            # original sheet px
    extra = None
    if o.get('polys'):
        from PIL import ImageDraw
        m = Image.new('L', (w * K, h * K), 0)
        for poly in o['polys']:
            ImageDraw.Draw(m).polygon([(x / SCALE * K, y / SCALE * K) for x, y in poly], fill=255)
        extra = np.asarray(m) > 0
    fg, a, solid = matte(crop, extra, o.get('fill_max', 260))
    pm = np.dstack([fg * a[..., None], a * 255]).astype(np.float32)
    rig = (w * SCALE, h * SCALE)
    resize_pm(pm, rig).save(f'{OUT}/{name}.webp', 'WEBP', quality=90, method=6, alpha_quality=95)
    big = rig
    if K >= 2 * SCALE:
        big = (rig[0] * 2, rig[1] * 2)
        resize_pm(pm, big).save(f'{OUT}/{name}@2x.webp', 'WEBP', quality=86, method=6, alpha_quality=92)
    resize_pm(pm, big).save(f'{OUT}/{name}.png')
    meta[name] = {'sheetBox': [cx0, cy0, cx1, cy1], 'w': rig[0], 'h': rig[1]}
    print(name, *rig, 'hi-res' if big != rig else '')
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)

# contact sheet on two backgrounds for eyeballing edges
names = list(POSES)
cell_w, cell_h = 900, 600
for tag, col in (('white', (255, 255, 255)), ('accent', (255, 107, 71)), ('dark', (26, 26, 26))):
    sheet_im = Image.new('RGB', (cell_w * 3, cell_h * 4), col)
    for i, n in enumerate(names):
        im = Image.open(f'{OUT}/{n}.png')
        im.thumbnail((cell_w - 20, cell_h - 20))
        sheet_im.paste(im, ((i % 3) * cell_w + 10, (i // 3) * cell_h + 10), im)
    sheet_im.save(f'{OUT}/_contact_{tag}.jpg', quality=88)
