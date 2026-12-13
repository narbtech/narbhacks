# usage: python3 tools/lookdev_wire.py <geo.json> <out.png> <x0> <x1> <y0> <y1> <px_per_mm> [zsign=1] [geoindex=last]
# wireframe of the triangles facing +z (or -z), vertices coloured by curvature (green convex, blue concave), view like the right side
import json, sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
x0, x1, y0, y1, s = map(float, sys.argv[3:8])
zs = float(sys.argv[8]) if len(sys.argv) > 8 else 1.0
d = json.load(open(src))
g = d['geos'][int(sys.argv[9]) if len(sys.argv) > 9 else -1]
P, N, I, C = g['pos'], g['nor'], g['idx'], g['cv']
W, Hh = int((x1 - x0) * s), int((y1 - y0) * s)
im = Image.new('RGB', (W, Hh), (18, 18, 20)); dr = ImageDraw.Draw(im)
def pt(i):
    x = P[i * 3]; 
    if zs < 0: return ((x1 - x) * s, (y1 - P[i * 3 + 1]) * s)
    return ((x - x0) * s, (y1 - P[i * 3 + 1]) * s)
n = 0
for t in range(0, len(I), 3):
    a, b, c = I[t], I[t + 1], I[t + 2]
    xs = [P[a * 3], P[b * 3], P[c * 3]]; ys = [P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]]
    if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1: continue
    # face normal
    ux, uy, uz = P[b*3]-P[a*3], P[b*3+1]-P[a*3+1], P[b*3+2]-P[a*3+2]
    vx, vy, vz = P[c*3]-P[a*3], P[c*3+1]-P[a*3+1], P[c*3+2]-P[a*3+2]
    nz = ux * vy - uy * vx
    if nz * zs <= 0: continue
    n += 1
    pa, pb, pc = pt(a), pt(b), pt(c)
    dr.line([pa, pb, pc, pa], fill=(90, 90, 96), width=1)
for i in range(len(P) // 3):
    x, y = P[i * 3], P[i * 3 + 1]
    if x < x0 or x > x1 or y < y0 or y > y1 or N[i * 3 + 2] * zs <= 0.05: continue
    h = C[i * 2] if C else 0
    if abs(h) < 0.02: continue
    q = pt(i); r = 1.5
    col = (40, int(min(255, 80 + 175 * min(1, h / 1.0))), 40) if h > 0 else (60, 90, int(min(255, 100 + 155 * min(1, -h / 0.9))))
    dr.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=col)
im.save(out)
print('tris drawn', n, 'bbox x', min(P[0::3]), max(P[0::3]), 'y', min(P[1::3]), max(P[1::3]), 'z', min(P[2::3]), max(P[2::3]))
