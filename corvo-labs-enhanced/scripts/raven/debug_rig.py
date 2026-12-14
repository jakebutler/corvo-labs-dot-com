"""debug_rig.py CUT_DIR RIGS.json OUT.jpg : paint each deformer's weight over its pose so the rig can be eyeballed"""
import sys, json, math, numpy as np
from PIL import Image, ImageDraw
CUT, RIGS, OUT = sys.argv[1:4]
only = sys.argv[4:] or None
rigs = json.load(open(RIGS))
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ell(area, X, Y):
    cx, cy, rx, ry, rot = (list(area) + [0])[:5]
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    dx, dy = X - cx, Y - cy
    u, v = (dx * c + dy * s) / rx, (-dx * s + dy * c) / ry
    return 1 - sstep(0.75, 1.0, np.hypot(u, v))
def part_w(p, X, Y):
    cut = p.get('cut', p['pivot']); t = p['toward']
    ux, uy = t[0] - cut[0], t[1] - cut[1]; n = math.hypot(ux, uy); ux, uy = ux / n, uy / n
    b = p.get('band', 30)
    w = sstep(-b, b, (X - cut[0]) * ux + (Y - cut[1]) * uy)
    if p.get('area'): w = w * ell(p['area'], X, Y)
    return w
names = [n for n in rigs if not only or n in only]
tiles = []
for n in names:
    r = rigs[n]
    # the cut-outs can be larger than the rig (extract.py writes them at up to 2x); the guides are in rig units
    im = Image.open(f'{CUT}/{n}.png').convert('RGBA').resize((r['w'], r['h']), Image.LANCZOS)
    base = Image.new('RGBA', im.size, (235, 235, 235, 255)); base.alpha_composite(im)
    arr = np.asarray(base).astype(np.float32)[..., :3]
    Y, X = np.mgrid[:im.height, :im.width].astype(np.float32)
    layers = [('head', (255, 60, 60), part_w(r['head'], X, Y)), ('body', (60, 120, 255), part_w(r['body'], X, Y) * 0.45)]
    if r.get('tail'): layers.append(('tail', (60, 220, 90), part_w(r['tail'], X, Y)))
    for i, p in enumerate(r.get('parts', [])): layers.append((p['id'], (255, 200, 0), part_w(p, X, Y)))
    fx, fy, fr = r['face']
    layers.append(('face', (255, 0, 255), np.exp(-((X - fx) ** 2 + (Y - fy) ** 2) / (2 * (fr * 0.6) ** 2)) * part_w(r['head'], X, Y) * 0.6))
    for _, col, w in layers:
        arr = arr * (1 - 0.5 * w[..., None]) + np.array(col) * 0.5 * w[..., None]
    out = Image.fromarray(arr.astype(np.uint8)); d = ImageDraw.Draw(out)
    cx, cy, rx, ry = r['chest'][:4]; d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(0, 0, 0))
    for key in ['head', 'body', 'tail']:
        if r.get(key):
            px, py = r[key]['pivot']; d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=(255, 255, 0), outline=(0, 0, 0))
    for p in r.get('parts', []):
        px, py = p['pivot']; d.rectangle([px - 5, py - 5, px + 5, py + 5], fill=(255, 160, 0), outline=(0, 0, 0))
    for e in r['eyes']:
        d.ellipse([e['x'] - e['rx'], e['y'] - e['ry'], e['x'] + e['rx'], e['y'] + e['ry']], outline=(0, 255, 0))
    d.text((6, 4), n, fill=(0, 0, 0))
    tiles.append(out)
cw = max(t.width for t in tiles) + 10; ch = max(t.height for t in tiles) + 10
cols = 3 if len(tiles) > 2 else len(tiles)
sheet = Image.new('RGB', (cw * cols, ch * math.ceil(len(tiles) / cols)), (255, 255, 255))
for i, t in enumerate(tiles): sheet.paste(t, ((i % cols) * cw + 5, (i // cols) * ch + 5))
sheet.save(OUT, quality=88)
