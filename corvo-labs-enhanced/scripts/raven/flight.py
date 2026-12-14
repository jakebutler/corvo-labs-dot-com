"""Cut the three-quarter raven into jointed pieces for the homepage flight.

usage: flight.py CUT_DIR OUT_DIR

CUT_DIR is the folder extract.py wrote. Reads three-quarter.png and writes four
full-frame layers that stack back into the original drawing when nothing is rotated:

  body.webp    the bird without legs, with plain flank feathers where the wing was
  wing.webp    the folded wing, hinged at the shoulder (wing-far.webp is the same, in shade)
  legs.webp    legs and feet, hinged at the hip
  shadow.webp  the contact shadow under the feet

plus flight.json (frame size and hinge points, in rig units) and _poses.jpg, a sheet
of test poses. Copy the .webp files to public/raven/flight/.
"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

CUT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W, H = 570, 530                       # rig units of the three-quarter pose

# all coordinates in rig units
# the wing's outline along the back (the bird's own silhouette), root first
WING_BACK = [(334, 250), (342, 225), (340, 195), (328, 168), (305, 152), (278, 146), (244, 162), (210, 196),
             (174, 246), (141, 292), (103, 338), (60, 372), (36, 402)]
# trailing edge, tip first. A feather-tip lobe is laid on each point so the cut reads as
# feathers, not a straight line: (x, y, direction in degrees, length, width)
WING_TIPS = [(62, 398, 152, 26, 9), (100, 388, 150, 30, 10), (138, 376, 146, 32, 11), (176, 380, 140, 36, 12),
             (212, 376, 134, 36, 13), (246, 362, 126, 36, 13), (272, 340, 116, 36, 13), (290, 312, 104, 34, 13),
             (304, 284, 98, 30, 13), (320, 262, 96, 24, 12)]
LEGS = [(226, 404), (250, 399), (276, 401), (290, 394), (312, 392), (324, 398), (348, 400), (356, 394),
        (480, 440), (480, 529), (40, 529), (40, 468), (180, 462), (180, 440)]
SHOULDER = (312, 190)
HIP = (296, 376)
FLANK_FROM = (318, 286, 398, 356)     # a patch of plain flank feathers to lay under the wing

src = Image.open(f'{CUT}/three-quarter.png').convert('RGBA')
K = src.width / W
art = np.asarray(src).astype(np.float32)
alpha = art[..., 3] / 255


def poly_mask(points, blur=0.0):
    m = Image.new('L', src.size, 0)
    ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in points], fill=255)
    a = np.asarray(m).astype(np.float32) / 255
    return ndi.gaussian_filter(a, blur * K) if blur else a


def save(name, rgba):
    im = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA')
    pm = np.asarray(im).astype(np.float32)
    pm[..., :3] *= pm[..., 3:4] / 255
    chans = [Image.fromarray(pm[..., i]).resize((W, H), Image.LANCZOS) for i in range(4)]
    pm = np.dstack([np.asarray(c) for c in chans])
    a = np.clip(pm[..., 3], 0, 255)
    rgb = np.where(a[..., None] > 1, pm[..., :3] / np.maximum(a[..., None] / 255, 1e-3), 0)
    out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).astype(np.uint8), 'RGBA')
    out.save(f'{OUT}/{name}.webp', 'WEBP', quality=88, method=6, alpha_quality=92)
    out.save(f'{OUT}/{name}.png')
    return out


def wing_mask(grow=0.0, blur=1.0):
    """wing shape: the back outline closed along the feather tips, plus one lobe per tip"""
    m = Image.new('L', src.size, 0)
    d = ImageDraw.Draw(m)
    inner = [(x - math.cos(math.radians(a)) * ln * 0.5, y - math.sin(math.radians(a)) * ln * 0.5) for x, y, a, ln, w in WING_TIPS]
    d.polygon([(x * K, y * K) for x, y in WING_BACK + inner], fill=255)
    for x, y, a, ln, w in WING_TIPS:
        dx, dy = math.cos(math.radians(a)), math.sin(math.radians(a))
        pts = []
        for i in range(40):
            t = i / 40 * 2 * math.pi
            u, v = math.cos(t) * (ln + grow), math.sin(t) * (w + grow)
            pts.append(((x - dx * ln * 0.35 + u * dx - v * dy) * K, (y - dy * ln * 0.35 + u * dy + v * dx) * K))
        d.polygon(pts, fill=255)
    a = np.asarray(m).astype(np.float32) / 255
    if grow:
        a = ndi.binary_dilation(a > 0.5, iterations=int(grow * K)).astype(np.float32)
    return ndi.gaussian_filter(a, blur * K)


wing_m = wing_mask()
wing = art.copy()
wing[..., 3] = art[..., 3] * wing_m

# body: plain flank texture where the wing was, legs removed
x0, y0, x1, y1 = [int(v * K) for v in FLANK_FROM]
patch = art[y0:y1, x0:x1, :3]
patch = np.clip(ndi.median_filter(patch, size=(int(3 * K) + 1, int(3 * K) + 1, 1)), np.percentile(patch, 12), np.percentile(patch, 85))
tile = np.block([[[patch], [patch[:, ::-1]]], [[patch[::-1]], [patch[::-1, ::-1]]]])
reps = (art.shape[0] // tile.shape[0] + 1, art.shape[1] // tile.shape[1] + 1, 1)
flank = np.tile(tile, reps)[:art.shape[0], :art.shape[1]] * 0.82
under = wing_mask(grow=3.0, blur=2.5)[..., None]
body = art.copy()
body[..., :3] = art[..., :3] * (1 - under) + flank * under
solid = alpha > 0.6
legs_m = poly_mask(LEGS)
legs_solid = ndi.binary_dilation(solid & (legs_m > 0.5), iterations=int(2 * K))
body[..., 3] = art[..., 3] * (1 - legs_m)

# legs overlap the body by a few px so no seam shows; they are drawn behind it
legs_over = poly_mask([(x, y - 7 if y < 420 else y) for x, y in LEGS])
legs_near = np.clip(ndi.gaussian_filter(legs_solid.astype(np.float32), 0.8 * K) * 2, 0, 1)
# the paper under the feet is part of the drawing's shadow, not of the feet: it must stay on
# the ground when the legs swing or the bird hops, so it goes to the shadow layer
pale = art[..., :3].mean(axis=2) > 105
rim = ndi.gaussian_filter(ndi.binary_dilation(pale, iterations=max(1, int(K))).astype(np.float32), 0.5 * K)
ground = (np.arange(art.shape[0])[:, None] > 476 * K).astype(np.float32)
legs = art.copy()
legs[..., 3] = art[..., 3] * legs_over * legs_near * (1 - rim)

shadow = art.copy()
shadow[..., 3] = art[..., 3] * legs_m * np.maximum(1 - legs_near, ndi.gaussian_filter(pale.astype(np.float32), 0.4 * K) * ground)

# the far wing is the same cut-out in shade, baked here so the page needs no CSS filter
far = wing.copy()
far[..., :3] *= 0.7

layers = {n: save(n, a) for n, a in (('body', body), ('wing', wing), ('wing-far', far), ('legs', legs), ('shadow', shadow))}
json.dump({'w': W, 'h': H, 'shoulder': SHOULDER, 'hip': HIP}, open(f'{OUT}/flight.json', 'w'))


def turned(im, deg, pivot, scale=1.0, shift=(0, 0), dim=1.0):
    """rotate clockwise by deg about pivot, like CSS rotate()"""
    out = im.rotate(-deg, resample=Image.BICUBIC, center=pivot, translate=shift)
    if scale != 1.0:
        w, h = out.size
        big = out.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
        canvas = Image.new('RGBA', out.size)
        canvas.paste(big, (int(pivot[0] - pivot[0] * scale), int(pivot[1] - pivot[1] * scale)), big)
        out = canvas
    if dim != 1.0:
        a = np.asarray(out).astype(np.float32)
        a[..., :3] *= dim
        out = Image.fromarray(a.astype(np.uint8), 'RGBA')
    return out


def pose(wing_deg, far_deg, legs_deg, pitch, wing_scale=1.3, shadow_on=False):
    pad = 260
    frame = Image.new('RGBA', (W + 2 * pad, H + 2 * pad))
    def put(im):
        c = Image.new('RGBA', frame.size)
        c.paste(im, (pad, pad), im)
        frame.alpha_composite(c.rotate(-pitch, resample=Image.BICUBIC, center=(pad + 300, pad + 300)))
    big = {n: Image.new('RGBA', (W + 2 * pad, H + 2 * pad)) for n in layers}
    for n in layers:
        big[n].paste(layers[n], (pad, pad))
    P = lambda p: (p[0] + pad, p[1] + pad)
    order = []
    if shadow_on: order.append(big['shadow'])
    order.append(turned(big['wing-far'], far_deg, P(SHOULDER), wing_scale, (14, -10)))
    order.append(turned(big['legs'], legs_deg, P(HIP)))
    order.append(big['body'])
    order.append(turned(big['wing'], wing_deg, P(SHOULDER), wing_scale))
    for im in order:
        frame.alpha_composite(im.rotate(-pitch, resample=Image.BICUBIC, center=(pad + 300, pad + 300)))
    return frame


POSES = [('rest', 0, 0, 0, 0, 1.0, True), ('up', 95, 80, 150, 22, 1.35, False), ('mid-up', 55, 45, 150, 22, 1.35, False),
         ('level', 15, 8, 150, 22, 1.35, False), ('down', -30, -38, 150, 22, 1.35, False),
         ('glide', 48, 40, 150, 30, 1.35, False), ('climb', 70, 55, 150, -20, 1.35, False), ('flare', 100, 88, 20, -12, 1.25, False)]
cell = 560
sheet = Image.new('RGB', (cell * 4, cell * 2), (233, 229, 216))
for i, (name, *args) in enumerate(POSES):
    f = pose(*args)
    f.thumbnail((cell, cell))
    sheet.paste(f, ((i % 4) * cell, (i // 4) * cell), f)
    ImageDraw.Draw(sheet).text(((i % 4) * cell + 10, (i // 4) * cell + 10), name, fill=(0, 0, 0))
sheet.save(f'{OUT}/_poses.jpg', quality=88)
print('wrote', ', '.join(layers), 'to', OUT)
