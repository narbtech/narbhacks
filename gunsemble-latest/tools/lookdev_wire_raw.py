# usage: python3 tools/lookdev_wire_raw.py <raw.json> <out.png> <x0> <x1> <y0> <y1> <px_per_mm> [zsign=1]
# raw mesh wireframe, +z (or -z) facing triangles; flagged vertices: convex edge green, concave blue, corners yellow; vertices off the surface > 0.05 h red rings
import json, sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
x0, x1, y0, y1, s = map(float, sys.argv[3:8])
zs = float(sys.argv[8]) if len(sys.argv) > 8 else 1.0
m = json.load(open(src))
P, N, I, fl, off = m['pos'], m['nor'], m['idx'], m['fl'], m.get('off')
W, Hh = int((x1 - x0) * s), int((y1 - y0) * s)
im = Image.new('RGB', (W, Hh), (18, 18, 20)); dr = ImageDraw.Draw(im)
def pt(i):
    x = P[i * 3]
    if zs < 0: return ((x1 - x) * s, (y1 - P[i * 3 + 1]) * s)
    return ((x - x0) * s, (y1 - P[i * 3 + 1]) * s)
seen = set()
for t in range(0, len(I), 3):
    a, b, c = I[t], I[t + 1], I[t + 2]
    xs = [P[a * 3], P[b * 3], P[c * 3]]; ys = [P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]]
    if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1: continue
    ux, uy = P[b*3]-P[a*3], P[b*3+1]-P[a*3+1]
    vx, vy = P[c*3]-P[a*3], P[c*3+1]-P[a*3+1]
    nz = ux * vy - uy * vx
    if nz * zs <= 0:
        # a back-facing triangle among front-facing normals is a fold: draw it red
        if (N[a*3+2] + N[b*3+2] + N[c*3+2]) * zs > 1.5: dr.polygon([pt(a), pt(b), pt(c)], outline=(255, 60, 60))
        continue
    pa, pb, pc = pt(a), pt(b), pt(c)
    dr.line([pa, pb, pc, pa], fill=(95, 95, 102), width=1)
    seen.update((a, b, c))
for i in seen:
    q = pt(i)
    if fl and fl[i]:
        col = (255, 230, 60) if fl[i] & 2 else ((70, 120, 255) if fl[i] & 4 else (60, 230, 60))
        dr.ellipse([q[0] - 2.5, q[1] - 2.5, q[0] + 2.5, q[1] + 2.5], fill=col)
    if off and abs(off[i]) > 0.05:
        r = 5
        dr.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], outline=(255, 60, 60) if off[i] > 0 else (255, 60, 255))
im.save(out)
print('ok', W, Hh)
