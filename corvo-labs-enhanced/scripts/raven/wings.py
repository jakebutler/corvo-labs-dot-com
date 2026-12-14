"""Draw the raven's flight sheet: spread wings, feather by feather, in cut paper.

usage: wings.py CUT_DIR FLIGHT_DIR OUT_DIR

CUT_DIR is the folder extract.py wrote, FLIGHT_DIR the one flight.py wrote (its
body.png is only used for the check sheet).

The model sheet has no flying pose, so the wings are drawn here. Each feather is a
paper blade laid over the one before it, with a soft shadow under its edge and a
light rim, coloured and grained from the raven's own folded wing so the new pieces
sit next to the original drawing.

Writes:
  wings.webp     a grid of wing poses for the near wing (see FRAMES), each hinged at HINGE
  front.webp     the raven seen head-on with both wings spread, two frames, for the turn
  wings.json     frame sizes, hinge and frame names, read by the flight code
  _wings.jpg     every pose on the body, for checking
Copy wings.webp and front.webp to public/raven/flight/ and wings.json to
src/components/raven/wings.json.
"""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

CUT, FLIGHT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)

SS = 3                      # px per rig unit while drawing (the sheet is saved at 1)
FW, FH = 560, 1040          # one wing frame, rig units
HINGE = (500, 520)          # the shoulder inside that frame
SAVE = 0.75                 # the sheet is saved at this many px per rig unit
U = 1.4                     # wing size against the folded wing of the artwork
COLS = 6
# the three-quarter frame and where its shoulder is: flight.py owns both
_flight = json.load(open(f'{FLIGHT}/flight.json'))
BODY = (_flight['w'], _flight['h'])
SHOULDER = tuple(_flight['shoulder'])
ART_TILT = 20               # the standing artwork leans back this much; flying, it is levelled

# ---------------------------------------------------------------- paper from the art
art = np.asarray(Image.open(f'{CUT}/three-quarter.png').convert('RGBA')).astype(np.float32)
AK = art.shape[1] / 570
def patch(x0, y0, x1, y1):
    return art[int(y0 * AK):int(y1 * AK), int(x0 * AK):int(x1 * AK), :3]
WING_TONE = np.median(patch(225, 200, 300, 250).reshape(-1, 3), axis=0)     # the lighter covert paper
DARK_TONE = np.median(patch(330, 290, 400, 350).reshape(-1, 3), axis=0)     # body feathers
# fine paper grain: what is left of the wing patch once its broad shading is removed
g = patch(225, 200, 300, 250).mean(axis=2)
g = g - ndi.gaussian_filter(g, 6)
g = g / (np.abs(g).max() + 1e-6)
g = np.block([[g, g[:, ::-1]], [g[::-1], g[::-1, ::-1]]])
def grain(h, w):
    t = np.tile(g, (int(h / (g.shape[0] * SS / AK)) + 2, int(w / (g.shape[1] * SS / AK)) + 2))
    if SS / AK != 1:
        t = ndi.zoom(t, SS / AK, order=1)
    return t[:h, :w]

LIGHT = np.array([-0.55, -0.83])      # where the light comes from (up and left)


class Paper:
    """An RGBA canvas that cut-outs are laid onto, back to front."""

    def __init__(self, w, h):
        self.w, self.h = int(w * SS), int(h * SS)
        self.rgb = np.zeros((self.h, self.w, 3), np.float32)
        self.a = np.zeros((self.h, self.w), np.float32)
        self.grain = grain(self.h, self.w)

    def lay(self, shapes, tone, shade=0.5, rim=0.12, axis=None):
        """Lay one cut-out. shapes: an outline, or several that make one piece. axis: the shaft."""
        if not isinstance(shapes[0], list):
            shapes = [shapes]
        m = Image.new('L', (self.w, self.h), 0)
        d = ImageDraw.Draw(m)
        for points in shapes:
            d.polygon([(x * SS, y * SS) for x, y in points], fill=255)
        xs = [p[0] for s in shapes for p in s]; ys = [p[1] for s in shapes for p in s]
        pad = 8 * SS
        x0, x1 = max(0, int(min(xs) * SS) - pad), min(self.w, int(max(xs) * SS) + pad)
        y0, y1 = max(0, int(min(ys) * SS) - pad), min(self.h, int(max(ys) * SS) + pad)
        if x1 <= x0 or y1 <= y0:
            return
        sl = (slice(y0, y1), slice(x0, x1))
        mask = ndi.gaussian_filter(np.asarray(m)[sl].astype(np.float32) / 255, 0.6)
        if shade:      # the shadow this piece drops on what is already there
            sh = ndi.gaussian_filter(ndi.shift(mask, (1.4 * SS, 0.9 * SS), order=1), 1.5 * SS)
            self.rgb[sl] *= (1 - shade * sh * (1 - mask))[..., None]
        col = np.ones(mask.shape + (3,), np.float32) * tone * (1 + 0.16 * self.grain[sl][..., None])
        # a paper edge catches light on one side and falls off on the other
        gy, gx = np.gradient(ndi.gaussian_filter(mask, 0.9 * SS))
        facing = -(gx * LIGHT[0] + gy * LIGHT[1]) * SS * 2.2
        col *= (1 + rim * np.clip(facing, -1.2, 1.4))[..., None]
        if axis:
            (bx, by), (tx, ty) = axis
            line = Image.new('L', (x1 - x0, y1 - y0), 0)
            ImageDraw.Draw(line).line([(bx * SS - x0, by * SS - y0), (tx * SS - x0, ty * SS - y0)], fill=255, width=max(1, SS // 2))
            col *= (1 - 0.1 * ndi.gaussian_filter(np.asarray(line).astype(np.float32) / 255, 0.5))[..., None]
        self.rgb[sl] = self.rgb[sl] * (1 - mask[..., None]) + col * mask[..., None]
        self.a[sl] = np.maximum(self.a[sl], mask)

    def image(self, scale=1.0):
        pm = np.dstack([np.clip(self.rgb, 0, 255) * self.a[..., None], self.a * 255])
        size = (round(self.w / SS * scale), round(self.h / SS * scale))
        pm = np.dstack([np.asarray(Image.fromarray(pm[..., i]).resize(size, Image.LANCZOS)) for i in range(4)])
        a = np.clip(pm[..., 3], 0, 255)
        rgb = np.where(a[..., None] > 1, pm[..., :3] / np.maximum(a[..., None] / 255, 1e-3), 0)
        return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).astype(np.uint8), 'RGBA')


def vec(deg):
    """unit vector for an angle in degrees: 0 = forward (right), 90 = up, 180 = back"""
    r = math.radians(deg)
    return np.array([math.cos(r), -math.sin(r)])


def blade(base, deg, length, width, bend=0.0, tip=0.55, sharp=2.0, n=20):
    """Outline of one feather: a blade from base along deg, curving by `bend` degrees.
    It widens quickly, runs broad, and rounds off from `tip` of its length (sharp < 2 is pointier)."""
    left, right, spine = [], [], []
    p = np.array(base, float)
    for i in range(n + 1):
        t = i / n
        d = vec(deg + bend * (t - 0.3))
        if i:
            p = p + d * (length / n)
        nrm = np.array([-d[1], d[0]])
        w = width * math.sqrt(min(1.0, t / 0.22 + 0.25))
        if t > tip:
            w *= max(0.0, 1 - ((t - tip) / (1 - tip)) ** sharp) ** 0.5
        left.append(p + nrm * w); right.append(p - nrm * w); spine.append(p.copy())
    return [tuple(q) for q in left + right[::-1]], (tuple(spine[1]), tuple(spine[-2]))


def disc(c, r):
    return [(c[0] + math.cos(q) * r, c[1] + math.sin(q) * r) for q in np.linspace(0, 2 * math.pi, 30)]


def angle_lerp(a, b, t):
    return a + ((b - a + 180) % 360 - 180) * t


def draw_wing(paper, s, pose, mirror=False, tone=1.0, tilt=ART_TILT):
    """One wing on `paper`, shoulder at s. pose: the two wing bones and where the feathers trail."""
    P = dict(arm=105, hand=120, arm_len=1.0, hand_len=1.0, trail=185, fan=1.0, cup=0.0, feather=1.0)
    P.update(pose)
    arm, hand, trail = P['arm'] + tilt, P['hand'] + tilt, P['trail'] + tilt
    fx = -1 if mirror else 1
    def A(deg):                       # mirror an angle left-right
        return 180 - deg if mirror else deg
    S = np.array(s, float)
    Wr = S + vec(A(arm)) * 112 * U * P['arm_len']      # wrist
    Tp = Wr + vec(A(hand)) * 128 * U * P['hand_len']   # wing tip
    F = P['feather'] * U
    base_tone = WING_TONE * tone
    rng = np.random.default_rng(7)

    # primaries fan from the trailing direction round to the line of the hand
    NP = 9
    prim = []
    for i in range(NP):
        t = i / (NP - 1)
        base = Wr + (Tp - Wr) * (0.06 + 0.8 * t)
        deg = angle_lerp(trail + 6, hand + 4 * P['fan'], (t ** 1.25) * P['fan'] + (1 - P['fan']) * t * 0.35)
        length = (142 + 44 * math.sin(math.pi * min(1, t * 0.8 + 0.25))) * F
        prim.append((base, deg, length, (20 - 3 * t) * U, P['cup'] * (0.4 + t), 0.5, 1.5))
    # secondaries along the forearm, the innermost closing the gap to the body
    NS = 7
    sec = []
    for j in range(NS):
        t = j / (NS - 1)
        base = S + (Wr - S) * (0.1 + 0.88 * t)
        sec.append((base, trail - 14 + 18 * t, (112 + 30 * t) * F, 23 * U, P['cup'] * 0.3, 0.6, 2.0))

    def put(items, tone_k, order):
        for k in order:
            base, deg, length, width, bend, tip, sharp = items[k]
            pts, ax = blade(base, A(deg), length, width, bend * fx, tip, sharp)
            paper.lay(pts, base_tone * tone_k * (0.94 + 0.1 * rng.random()), axis=ax)

    put(prim, 0.8, range(NP - 1, -1, -1))              # tip first, so each overlaps the next one out
    put(sec, 0.86, range(NS - 1, -1, -1))

    # coverts: shorter, rounder rows over the bases of the flight feathers
    def row(n_arm, n_hand, length, width, tone_k, reach):
        items = []
        for j in range(n_arm):
            t = j / (n_arm - 1)
            items.append((S + (Wr - S) * (0.06 + 0.94 * t), trail - 12 + 18 * t, (length + 0.12 * length * t) * F, width, 0, 0.45, 2.0))
        for i in range(n_hand):
            t = i / (n_hand - 1)
            deg = angle_lerp(trail + 8, hand + 8, (t ** 1.2) * P['fan'] * 0.9)
            items.append((Wr + (Tp - Wr) * (0.05 + reach * t), deg, length * (1 - 0.25 * t) * F, width * 0.82, 0, 0.45, 2.0))
        put(items, tone_k, list(range(n_arm + n_hand - 1, n_arm - 1, -1)) + list(range(n_arm - 1, -1, -1)))
    row(6, 6, 64, 19 * U, 1.0, 0.62)
    row(7, 4, 36, 15 * U, 1.1, 0.4)

    # the arm itself: one strip along the leading edge, bent at the wrist
    def strip(a, b, w0, w1):
        d = (b - a) / (np.linalg.norm(b - a) + 1e-6)
        nrm = np.array([-d[1], d[0]])
        return [tuple(a + nrm * w0), tuple(b + nrm * w1), tuple(b - nrm * w1), tuple(a - nrm * w0)]
    El = Wr + (Tp - Wr) * 0.58
    paper.lay([strip(S, Wr, 19, 15), strip(Wr, El, 15, 5.5), disc(S, 19), disc(Wr, 15)], base_tone * 1.16, shade=0.4)
    # scapulars: a few body feathers over the root, so the wing grows out of the back
    for k, (off, dl, ln, wd) in enumerate(((-22, 24, 52, 20), (-6, 10, 62, 23), (10, -4, 56, 22), (22, -22, 44, 19))):
        base = S + vec(A(arm + 180)) * 8 + vec(A(trail + 90)) * off * fx
        pts, ax = blade(base, A(trail + dl * 0.6), ln * P['feather'] ** 0.5, wd, 0, 0.4, 2.0)
        paper.lay(pts, DARK_TONE * (1.05 + 0.08 * rng.random()) * tone, axis=ax)


# ---------------------------------------------------------------- the near wing, pose by pose
# The bird faces right and flies level. arm/hand: direction of the two wing bones.
# trail: where the feathers point. Lengths shrink as the wing swings toward the viewer.
KEYS = [   # one wingbeat: from the top of the upstroke, down, and back up with the wrist bent
    dict(arm=98, hand=112, arm_len=1.0, hand_len=1.0, trail=186, fan=1.0, cup=-8),
    dict(arm=138, hand=142, arm_len=0.78, hand_len=0.9, trail=190, fan=0.95, cup=-12),
    dict(arm=186, hand=188, arm_len=0.4, hand_len=0.5, trail=188, fan=0.6, cup=-6, feather=0.94),
    dict(arm=236, hand=228, arm_len=0.82, hand_len=0.95, trail=196, fan=1.0, cup=8),
    dict(arm=258, hand=238, arm_len=0.92, hand_len=0.92, trail=200, fan=0.9, cup=14),
    dict(arm=222, hand=200, arm_len=0.5, hand_len=0.56, trail=194, fan=0.5, cup=8, feather=0.92),
    dict(arm=160, hand=186, arm_len=0.46, hand_len=0.52, trail=188, fan=0.5, cup=0, feather=0.92),
    dict(arm=116, hand=146, arm_len=0.84, hand_len=0.82, trail=186, fan=0.8, cup=-4),
]
EXTRA = {
    'glide': dict(arm=158, hand=164, arm_len=0.8, hand_len=0.96, trail=192, fan=0.92, cup=-6),
    'flare': dict(arm=84, hand=70, arm_len=0.96, hand_len=1.0, trail=172, fan=1.15, cup=-12),
    'brake': dict(arm=124, hand=106, arm_len=0.9, hand_len=0.96, trail=180, fan=1.1, cup=-12),
    'half': dict(arm=170, hand=192, arm_len=0.6, hand_len=0.58, trail=196, fan=0.3, cup=0, feather=0.8),
}
FRAMES = [f'beat{i}' for i in range(len(KEYS))] + list(EXTRA)

frames = []
for name, pose in list(zip(FRAMES, KEYS)) + list(EXTRA.items()):
    paper = Paper(FW, FH)
    draw_wing(paper, HINGE, pose)
    im = paper.image()
    box = im.getbbox()
    assert box[0] > 2 and box[1] > 2 and box[2] < FW - 2 and box[3] < FH - 2, (name, box)
    frames.append(im)
    print('wing', name, box)

rows = math.ceil(len(frames) / COLS)
sw, sh = round(FW * SAVE), round(FH * SAVE)
sheet = Image.new('RGBA', (sw * COLS, sh * rows))
for i, f in enumerate(frames):
    sheet.paste(f.resize((sw, sh), Image.LANCZOS), ((i % COLS) * sw, (i // COLS) * sh))
sheet.save(f'{OUT}/wings.webp', 'WEBP', quality=82, method=6, alpha_quality=88)

# ---------------------------------------------------------------- head-on, for the turn
TW, TH = 1000, 1080
CENTRE = (TW / 2, 640)                         # the middle of the bird, which the frame turns about
bust = Image.open(f'{CUT}/bust-front.png').convert('RGBA')
BS = 0.68 * 470 / bust.width                   # bust scaled so its head matches the flying bird's
bust = bust.resize((int(bust.width * BS), int(bust.height * BS)), Image.LANCZOS)
# the bust was cut to sit on paper: drop the pale shadow under its ruff, which would show against the breast
ba = np.asarray(bust).astype(np.float32)
pale = (ba[..., :3].mean(axis=2) > 84) & (np.arange(bust.height)[:, None] > bust.height * 0.66)
ba[..., 3] *= 1 - ndi.gaussian_filter(ndi.binary_dilation(pale, iterations=2).astype(np.float32), 1.0)
bust = Image.fromarray(ba.astype(np.uint8), 'RGBA')
FRONT = [      # wings thrown up in a V, then part-way down: the beat carries on through the turn.
               # Kept narrow, because the turn happens close to the edge of the page.
    dict(arm=104, hand=108, arm_len=0.9, hand_len=1.0, trail=226, fan=0.95, cup=-6),
    dict(arm=122, hand=130, arm_len=0.84, hand_len=0.9, trail=240, fan=0.9, cup=4),
]
fronts = []
for pose in FRONT:
    paper = Paper(TW, TH)
    cx, cy = CENTRE
    # the tail, fanned and hanging below: the bird is climbing as it comes round
    for k in (0, 6, 1, 5, 2, 4, 3):
        t = k / 6
        pts, ax = blade((cx + (t - 0.5) * 70, cy + 190), 270 + (t - 0.5) * 34, 176 - 30 * abs(t - 0.5) * 2, 25, 0, 0.55, 1.7)
        paper.lay(pts, DARK_TONE * (0.92 + 0.1 * (k % 2)), axis=ax)
    for mirror in (False, True):
        draw_wing(paper, (cx + (92 if mirror else -92), cy + 22), pose, mirror=mirror, tone=0.9, tilt=0)
    # the breast: a rounded belly under the ruff, feathered in rows like the bust above it
    top, deep, half = cy + 70, 180, 120
    belly = [(cx + half * math.sin(q) * (1 - 0.1 * math.cos(q) ** 2), top + deep * max(0.0, math.cos(q)) ** 0.8)
             for q in np.linspace(-math.pi / 2, math.pi / 2, 40)]
    paper.lay(belly, DARK_TONE * 0.96, shade=0.55)
    rng = np.random.default_rng(3)
    for r in (3, 2, 1, 0):                          # lowest row first, each row overlapping the one below
        y = top + 34 + r * 30
        span = half * (0.92 - 0.2 * r)
        count = 7 - r
        for k in sorted(range(count), key=lambda k: -abs(k - (count - 1) / 2)):
            t = k / (count - 1) - 0.5
            pts, ax = blade((cx + t * 2 * span, y - 14 * abs(t)), 270 + t * 44, 62 - 8 * abs(t), 23, 0, 0.4, 1.7)
            paper.lay(pts, DARK_TONE * (1.0 + 0.1 * rng.random()), axis=ax)
    im = paper.image()
    im.alpha_composite(bust, (int(cx - bust.width / 2), int(cy - bust.height * 0.5)))
    box = im.getbbox()
    assert box[0] > 2 and box[1] > 2 and box[2] < TW - 2 and box[3] < TH - 2, box
    fronts.append(im)
    print('front', box)
tw, th = round(TW * SAVE), round(TH * SAVE)
front = Image.new('RGBA', (tw * len(fronts), th))
for i, f in enumerate(fronts):
    front.paste(f.resize((tw, th), Image.LANCZOS), (i * tw, 0))
front.save(f'{OUT}/front.webp', 'WEBP', quality=84, method=6, alpha_quality=88)

json.dump({'scale': SAVE, 'frame': [FW, FH], 'hinge': list(HINGE), 'cols': COLS, 'rows': rows, 'frames': FRAMES, 'beat': len(KEYS),
           'body': list(BODY), 'shoulder': list(SHOULDER),
           'front': {'frame': [TW, TH], 'centre': list(CENTRE), 'count': len(fronts)}},
          open(f'{OUT}/wings.json', 'w'), indent=1)

# ---------------------------------------------------------------- check sheet: every pose on the body
body = Image.open(f'{FLIGHT}/body.png').convert('RGBA').resize(BODY, Image.LANCZOS)
PAD = 560
def posed(i):
    c = Image.new('RGBA', (BODY[0] + 2 * PAD, BODY[1] + 2 * PAD))
    far = frames[(i - 1) % len(KEYS)] if i < len(KEYS) else frames[i]
    fa = np.asarray(far).astype(np.float32); fa[..., :3] *= 0.7
    far = Image.fromarray(fa.astype(np.uint8), 'RGBA')
    ox, oy = PAD + SHOULDER[0] - HINGE[0], PAD + SHOULDER[1] - HINGE[1]
    c.alpha_composite(far, (ox + 14, oy - 10))
    c.alpha_composite(body, (PAD, PAD))
    c.alpha_composite(frames[i], (ox, oy))
    c = c.rotate(-ART_TILT, resample=Image.BICUBIC, center=(PAD + 296, PAD + 297))
    return c.crop((PAD - 420, PAD - 440, PAD + 620, PAD + 780))
cw, ch = 1040, 1220
check = Image.new('RGB', (COLS * cw, rows * ch + TH), (233, 229, 216))
d = ImageDraw.Draw(check)
for i in range(len(frames)):
    x, y = (i % COLS) * cw, (i // COLS) * ch
    p = posed(i)
    check.paste(p, (x, y), p)
for i, f in enumerate(fronts):
    check.paste(f, (i * TW, rows * ch), f)
check.thumbnail((2400, 2400))
check.save(f'{OUT}/_wings.jpg', quality=88)
print('wrote wings.webp', sheet.size, os.path.getsize(f'{OUT}/wings.webp'), 'front.webp', front.size, os.path.getsize(f'{OUT}/front.webp'))
