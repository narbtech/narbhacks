# GLOCK slide lettering (src/real_pistol_glock_mark.js): flattens a TrueType face's glyphs into GSX_GKF.
# Usage: python3 tools/gkfont.py Barlow-Regular.ttf [chars] > glyphs.json (needs fontTools; FONTTOOLS=its folder)
# Each glyph: [advance, shapes], a shape is [outline, hole, ...], each a flat x,y list in font units (curves cut
# into 28-unit steps); TrueType outlines run clockwise, holes counter-clockwise.
import os, sys, math, json
sys.path.insert(0, os.environ.get('FONTTOOLS', '/tmp/pyft'))
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
CH = sys.argv[2] if len(sys.argv) > 2 else "0123456789GenVAUSTRIxmuoLtX."
t = TTFont(sys.argv[1]); cm = t.getBestCmap(); gs = t.getGlyphSet(); hm = t['hmtx']
class P(BasePen):
    def __init__(s, gs): BasePen.__init__(s, gs); s.cs = []; s.cur = None
    def _moveTo(s, p): s.cur = [p]; s.cs.append(s.cur)
    def _lineTo(s, p): s.cur.append(p)
    def _qCurveToOne(s, c, p):
        a = s.cur[-1]; L = math.dist(a, c) + math.dist(c, p); n = max(2, min(10, math.ceil(L / 28)))
        for i in range(1, n + 1):
            u = i / n; s.cur.append(((1-u)**2*a[0] + 2*(1-u)*u*c[0] + u*u*p[0], (1-u)**2*a[1] + 2*(1-u)*u*c[1] + u*u*p[1]))
    def _curveToOne(s, c1, c2, p):
        a = s.cur[-1]; L = math.dist(a, c1) + math.dist(c1, c2) + math.dist(c2, p); n = max(2, min(12, math.ceil(L / 28)))
        for i in range(1, n + 1):
            u = i / n; v = 1 - u
            s.cur.append((v**3*a[0] + 3*v*v*u*c1[0] + 3*v*u*u*c2[0] + u**3*p[0], v**3*a[1] + 3*v*v*u*c1[1] + 3*v*u*u*c2[1] + u**3*p[1]))
    def _closePath(s):
        if len(s.cur) > 1 and math.dist(s.cur[0], s.cur[-1]) < 1e-6: s.cur.pop()
    _endPath = _closePath
def area(c): return 0.5 * sum(c[i][0]*c[(i+1) % len(c)][1] - c[(i+1) % len(c)][0]*c[i][1] for i in range(len(c)))
def inside(p, c):
    x, y = p; r = False; j = len(c) - 1
    for i in range(len(c)):
        xi, yi = c[i]; xj, yj = c[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: r = not r
        j = i
    return r
out = {}; npts = 0
for ch in CH:
    g = cm[ord(ch)]; pen = P(gs); gs[g].draw(pen)
    cs = [[(round(x), round(y)) for x, y in c] for c in pen.cs if len(c) >= 3]
    # drop repeated points
    cs = [[p for i, p in enumerate(c) if p != c[i-1]] for c in cs]
    outs = [c for c in cs if area(c) < 0]; holes = [c for c in cs if area(c) > 0]
    shapes = [[c] for c in outs]
    for h in holes:
        best = None
        for s in shapes:
            if inside(h[0], s[0]) and (best is None or abs(area(s[0])) < abs(area(best[0]))): best = s
        if best is None: raise SystemExit('orphan hole in %r' % ch)
        best.append(h)
    out[ch] = [hm[g][0], [[[v for p in c for v in p] for c in s] for s in shapes]]
    npts += sum(len(c) for c in cs)
js = json.dumps(out, separators=(',', ':'))
print('points', npts, 'bytes', len(js), file=sys.stderr)
print(js)
