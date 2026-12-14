"""Trace the three-quarter raven into a small flat mark for the masthead.

usage: mark.py CUT_DIR OUT_DIR      (needs: pip install potracer)

At masthead size (about 38 px) the cut-paper artwork turns to a dark smudge: the
feather layers vanish and the legs drop below a pixel. This draws the same bird
as four flat shapes instead (body, wing, beak, eye), with the notches between
feathers smoothed off, the legs thickened and the eye enlarged.

Writes mark.svg (for checking) and mark.json. Copy mark.json to
src/components/letterpress/raven-mark.json, which raven-mark.tsx draws.
"""
import sys, os, json
import numpy as np
import potrace
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

CUT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W, H = 570, 530
src = Image.open(f'{CUT}/three-quarter.png').convert('RGBA')
K = src.width / W
art = np.asarray(src).astype(np.float32)
alpha = art[..., 3] / 255
r, g, b = art[..., 0], art[..., 1], art[..., 2]
yy, xx = np.mgrid[0:src.height, 0:src.width] / K

solid = alpha > 0.75


def disc(n):
    n = int(round(n * K))
    y, x = np.ogrid[-n:n + 1, -n:n + 1]
    return x * x + y * y <= n * n


# body: close the notches between feather tips, then round what is left
body = ndi.binary_closing(solid & (yy < 404), structure=disc(7))
body = ndi.binary_opening(body, structure=disc(3))
# legs and toes: thicken so they hold at small sizes, without closing the gaps between them
body |= ndi.binary_dilation(solid & (yy > 392), structure=disc(2.6)) & (yy > 392)
body = ndi.gaussian_filter(body.astype(np.float32), 1.8 * K) > 0.5

# beak: the blue-grey paper
beak = solid & (b - r > 8) & (r + g + b > 210) & (xx > 420) & (yy > 88) & (yy < 190)
beak = ndi.binary_opening(ndi.binary_closing(beak, structure=disc(4)), structure=disc(2))
beak = ndi.gaussian_filter(ndi.binary_fill_holes(beak).astype(np.float32), 1.5 * K) > 0.5

# wing: one lighter shape, from the same outline the flight pieces use
WING = [(330, 262), (342, 225), (340, 195), (328, 170), (305, 156), (280, 152), (246, 168), (212, 200),
        (176, 250), (143, 296), (106, 342), (66, 380), (96, 384), (140, 372), (180, 376), (216, 368),
        (250, 352), (274, 330), (290, 300), (306, 276)]
m = Image.new('L', src.size, 0)
ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in WING], fill=255)
wing = ndi.gaussian_filter((np.asarray(m) > 0).astype(np.float32), 5 * K) > 0.5
wing &= ndi.binary_erosion(body, structure=disc(5))


def trace(mask, tol=1.4):
    bm = potrace.Bitmap(~mask)   # potracer treats False as ink
    plist = bm.trace(turdsize=int(200 * K * K), alphamax=1.1, opttolerance=tol)
    d = []
    f = lambda p: f'{p.x / K:.1f} {p.y / K:.1f}'
    for curve in plist:
        d.append(f'M{f(curve.start_point)}')
        for seg in curve.segments:
            if seg.is_corner:
                d.append(f'L{f(seg.c)}L{f(seg.end_point)}')
            else:
                d.append(f'C{f(seg.c1)} {f(seg.c2)} {f(seg.end_point)}')
        d.append('Z')
    return ''.join(d)


paths = {'body': trace(body), 'wing': trace(wing), 'beak': trace(beak)}
rig = json.load(open(os.path.join(os.path.dirname(__file__), '../../src/components/raven/rigs.json')))['three-quarter']
e = rig['eyes'][0]
eye = {'cx': round(e['x'], 1), 'cy': round(e['y'], 1), 'r': round(e['rx'] * 1.45, 1),
       'px': round(e['x'] + e['dx'] * 1.3, 1), 'py': round(e['y'] + e['dy'] * 1.3, 1), 'pr': round(e['pr'] * 1.35, 1)}
ys, xs = np.nonzero(body | beak)
box = [int(xs.min() / K) - 6, int(ys.min() / K) - 6, int(xs.max() / K) + 6, int(ys.max() / K) + 6]
view = f'{box[0]} {box[1]} {box[2] - box[0]} {box[3] - box[1]}'

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">
<path fill="#181310" d="{paths['body']}"/>
<path fill="#3a3632" d="{paths['wing']}"/>
<path fill="#66727a" d="{paths['beak']}"/>
<circle fill="#f5f2e9" cx="{eye['cx']}" cy="{eye['cy']}" r="{eye['r']}"/>
<circle fill="#181310" cx="{eye['px']}" cy="{eye['py']}" r="{eye['pr']}"/>
</svg>'''
open(f'{OUT}/mark.svg', 'w').write(svg)
json.dump({'viewBox': view, 'paths': paths, 'eye': eye}, open(f'{OUT}/mark.json', 'w'), indent=1)
print('viewBox', view)
for k, v in paths.items():
    print(k, len(v), 'chars')
print('eye', eye)
