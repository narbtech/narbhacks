# Crops the renders from tools/thumbs.js to the firearm and writes the home page's type pictures.
# usage: python3 tools/thumbs.py <rendersdir> <appdir>
# <platform>.png is the build, <platform>-bg.png the same view with every part hidden: the pixels that differ are the
# firearm. The crop keeps one aspect (2.2:1) for every type, the firearm centred, and lifts the shadows a little so a
# black rifle still reads on a small tile.
import sys, os
from PIL import Image, ImageChops, ImageFilter
import numpy as np

src, appd = sys.argv[1], sys.argv[2]
out = os.path.join(appd, 'thumbs')
os.makedirs(out, exist_ok=True)
ASPECT, W = 2.2, 480
for name in sorted(os.listdir(src)):
    if not name.endswith('.png') or name.endswith('-bg.png'):
        continue
    plat = name[:-4]
    a = Image.open(os.path.join(src, name)).convert('RGB')
    bgp = os.path.join(src, plat + '-bg.png')
    if not os.path.exists(bgp):
        continue
    b = Image.open(bgp).convert('RGB')
    d = np.asarray(ImageChops.difference(a, b).convert('L').filter(ImageFilter.MaxFilter(3)))
    ys, xs = np.nonzero(d > 10)
    if not len(xs):
        print('no firearm found in', name); continue
    # ignore stray pixels: the box holds 99.6% of the differing pixels
    x0, x1 = np.percentile(xs, [0.2, 99.8]); y0, y1 = np.percentile(ys, [0.2, 99.8])
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    w, h = (x1 - x0) * 1.12, (y1 - y0) * 1.22
    if w / h < ASPECT: w = h * ASPECT
    else: h = w / ASPECT
    box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]
    # keep the box on the image (shift, then shrink if it is still too big)
    if box[0] < 0: box[2] -= box[0]; box[0] = 0
    if box[1] < 0: box[3] -= box[1]; box[1] = 0
    if box[2] > a.width: box[0] -= box[2] - a.width; box[2] = a.width
    if box[3] > a.height: box[1] -= box[3] - a.height; box[3] = a.height
    box = [int(round(max(0, v))) for v in box]
    im = a.crop(box).resize((W, int(round(W / ASPECT))), Image.LANCZOS)
    # shadows up a little: out = in^0.82, as a lookup table
    lut = [int(round(255 * (i / 255) ** 0.82)) for i in range(256)]
    im = im.point(lut * 3)
    p = os.path.join(out, plat + '.jpg')
    im.save(p, 'JPEG', quality=82, optimize=False, progressive=True)
    print(plat, box, os.path.getsize(p), 'bytes')
