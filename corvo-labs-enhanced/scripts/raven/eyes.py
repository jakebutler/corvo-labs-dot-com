"""find eye discs + pupils in each cutout, in rig units; write eyes.json and a gridded debug sheet"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
OUT = sys.argv[1]
meta = json.load(open(f'{OUT}/meta.json'))
res = {}


def cutout(name):
    """the pose at rig size: extract.py writes the PNGs at up to 2x, and every size below is in rig units"""
    im = Image.open(f'{OUT}/{name}.png').convert('RGBA')
    size = (meta[name]['w'], meta[name]['h'])
    return im if im.size == size else im.resize(size, Image.LANCZOS)


for name in meta:
    im = np.asarray(cutout(name)).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3]
    luma = rgb @ np.array([.299, .587, .114])
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    bright = (luma > 185) & (sat < 40) & (a > 200)
    lab, n = ndi.label(bright)
    eyes = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        comp = lab[sl] == i + 1
        area = comp.sum()
        if area < 90 or area > 3200: continue
        if sl[0].start > im.shape[0] * 0.45: continue
        hh, ww = comp.shape
        if not 0.45 < ww / hh < 2.2: continue
        y0, x0 = sl[0].start, sl[1].start
        filled = ndi.binary_fill_holes(comp)
        # disc incl. pupil: convex-ish -> use bbox circle
        cy, cx = y0 + hh / 2, x0 + ww / 2
        r = (ww + hh) / 4
        # ring just outside must be dark feathers
        yy, xx = np.ogrid[:im.shape[0], :im.shape[1]]
        d = np.hypot(xx - cx, yy - cy)
        ring = (d > r + 3) & (d < r + 9)
        if ring.sum() == 0 or luma[ring].mean() > 95: continue
        inside = d < r + 1
        pup = inside & (luma < 90)
        plab, pn = ndi.label(pup)
        if pn == 0: continue
        psz = ndi.sum(pup, plab, range(1, pn + 1))
        k = int(np.argmax(psz)) + 1
        pm = plab == k
        pys, pxs = np.nonzero(pm)
        pr = float(np.sqrt(pm.sum() / np.pi))
        white = rgb[inside & (luma > 200)]
        eyes.append({'x': round(float(cx), 1), 'y': round(float(cy), 1), 'r': round(float(r), 1),
                     'px': round(float(pxs.mean()), 1), 'py': round(float(pys.mean()), 1), 'pr': round(pr, 1),
                     'white': [int(v) for v in np.median(white, axis=0)] if len(white) else [240, 238, 232]})
    eyes.sort(key=lambda e: e['x'])
    res[name] = eyes
    print(name, json.dumps(eyes))
json.dump(res, open(f'{OUT}/eyes.json', 'w'), indent=1)
# gridded sheet (rig units, grid every 100)
names = list(meta); cw, chh = 940, 610
sheet = Image.new('RGB', (cw * 3, chh * 4), (255, 107, 71))
for i, n in enumerate(names):
    im = cutout(n)
    ox, oy = (i % 3) * cw + 10, (i // 3) * chh + 10
    sheet.paste(im, (ox, oy), im)
    d = ImageDraw.Draw(sheet)
    for x in range(0, im.width, 100):
        d.line([(ox + x, oy), (ox + x, oy + im.height)], fill=(255, 255, 255), width=1); d.text((ox + x + 2, oy + 1), str(x), fill=(255, 255, 0))
    for y in range(0, im.height, 100):
        d.line([(ox, oy + y), (ox + im.width, oy + y)], fill=(255, 255, 255), width=1); d.text((ox + 2, oy + y + 1), str(y), fill=(255, 255, 0))
    for e in res[n]:
        d.ellipse([ox + e['x'] - e['r'], oy + e['y'] - e['r'], ox + e['x'] + e['r'], oy + e['y'] + e['r']], outline=(0, 255, 0))
        d.ellipse([ox + e['px'] - e['pr'], oy + e['py'] - e['pr'], ox + e['px'] + e['pr'], oy + e['py'] + e['pr']], outline=(255, 0, 255))
sheet.save(f'{OUT}/_grid.jpg', quality=90)
