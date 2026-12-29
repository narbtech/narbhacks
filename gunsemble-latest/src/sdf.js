// Gunsemble realism pass (2026-12-06): signed-distance modelling for the organic parts (grips, stocks,
// polymer frames, magazines, forends). Shapes are written as distance functions in millimetres, blended
// with fillets where they meet, and turned into a smooth mesh with surface nets. Every name starts gsx.
var GSXS = (function () {
  var abs = Math.abs, sqrt = Math.sqrt, min = Math.min, max = Math.max, floor = Math.floor;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mk(f, b) { return { f: f, b: b }; }
  function bUnion(bs) {
    var r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (var i = 0; i < bs.length; i++) { var b = bs[i]; for (var k = 0; k < 3; k++) { r[k] = min(r[k], b[k]); r[k + 3] = max(r[k + 3], b[k + 3]); } }
    return r;
  }
  function bGrow(b, g) { return [b[0] - g, b[1] - g, b[2] - g, b[3] + g, b[4] + g, b[5] + g]; }
  // true when the point is further than t from box b (no square root, and it gives up on the first axis that settles it)
  function bFar(b, x, y, z, t) {
    var dx = b[0] - x; if (dx < 0) { dx = x - b[3]; if (dx < 0) dx = 0; }
    if (dx > t) return true;
    var dy = b[1] - y; if (dy < 0) { dy = y - b[4]; if (dy < 0) dy = 0; }
    if (dy > t) return true;
    var dz = b[2] - z; if (dz < 0) { dz = z - b[5]; if (dz < 0) dz = 0; }
    return dz > t || dx * dx + dy * dy + dz * dz > t * t;
  }
  function bDist(b, x, y, z) {
    var dx = max(b[0] - x, 0, x - b[3]), dy = max(b[1] - y, 0, y - b[4]), dz = max(b[2] - z, 0, z - b[5]);
    return sqrt(dx * dx + dy * dy + dz * dz);
  }
  // Which children of a union, blend or subtraction can matter near a point: looked up in a coarse grid, so a sample
  // does not test every child's box. Children further than RMAX from a grid cell are left out of its list, which is
  // why those operations cap their result at RMAX: beyond it a value is only a safe lower bound, and the mesher
  // needs no more than that.
  var RMAX = 14, GCELL = 6;
  function childGrid(a, pad, within) {
    if (a.length < 4) return null;
    var b = within || bUnion(a.map(function (s) { return s.b; }));
    var nx = max(1, Math.ceil((b[3] - b[0]) / GCELL)), ny = max(1, Math.ceil((b[4] - b[1]) / GCELL)), nz = max(1, Math.ceil((b[5] - b[2]) / GCELL));
    if (!(nx * ny * nz <= 40000)) return null;
    var cells = new Array(nx * ny * nz), x0 = b[0], y0 = b[1], z0 = b[2];
    for (var k = 0; k < nz; k++) for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var cx0 = x0 + i * GCELL, cy0 = y0 + j * GCELL, cz0 = z0 + k * GCELL, list = [];
      for (var m = 0; m < a.length; m++) {
        var q = a[m].b, dx = max(q[0] - cx0 - GCELL, 0, cx0 - q[3]), dy = max(q[1] - cy0 - GCELL, 0, cy0 - q[4]), dz = max(q[2] - cz0 - GCELL, 0, cz0 - q[5]);
        if (dx * dx + dy * dy + dz * dz <= pad * pad) list.push(a[m]);
      }
      cells[(k * ny + j) * nx + i] = list;
    }
    return function (x, y, z) {
      var i = floor((x - x0) / GCELL), j = floor((y - y0) / GCELL), k = floor((z - z0) / GCELL);
      return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? a : cells[(k * ny + j) * nx + i];
    };
  }
  // ---------- 3D primitives
  // axis-aligned box from corner coordinates, edges rounded by r
  function box(x0, x1, y0, y1, z0, z1, r) {
    r = r || 0;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    var hx = abs(x1 - x0) / 2 - r, hy = abs(y1 - y0) / 2 - r, hz = abs(z1 - z0) / 2 - r;
    return mk(function (x, y, z) {
      var qx = abs(x - cx) - hx, qy = abs(y - cy) - hy, qz = abs(z - cz) - hz;
      var ox = max(qx, 0), oy = max(qy, 0), oz = max(qz, 0);
      return sqrt(ox * ox + oy * oy + oz * oz) + min(max(qx, qy, qz), 0) - r;
    }, [min(x0, x1), min(y0, y1), min(z0, z1), max(x0, x1), max(y0, y1), max(z0, z1)]);
  }
  // capsule between two points
  function capsule(ax, ay, az, bx, by, bz, r, r2) {
    if (r2 === undefined) r2 = r;
    var ux = bx - ax, uy = by - ay, uz = bz - az, L2 = ux * ux + uy * uy + uz * uz || 1e-9;
    return mk(function (x, y, z) {
      var px = x - ax, py = y - ay, pz = z - az;
      var h = clamp((px * ux + py * uy + pz * uz) / L2, 0, 1);
      var dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
      return sqrt(dx * dx + dy * dy + dz * dz) - (r + (r2 - r) * h);
    }, [min(ax, bx) - max(r, r2), min(ay, by) - max(r, r2), min(az, bz) - max(r, r2), max(ax, bx) + max(r, r2), max(ay, by) + max(r, r2), max(az, bz) + max(r, r2)]);
  }
  // cylinder along an axis ('x','y','z') from a0 to a1, radius rad, centre (c1,c2) in the other two axes
  // (x: c1=y,c2=z; y: c1=x,c2=z; z: c1=x,c2=y), edges rounded by r
  function cyl(axis, a0, a1, c1, c2, rad, r) {
    r = r || 0;
    var lo = min(a0, a1), hi = max(a0, a1), mid = (lo + hi) / 2, hh = (hi - lo) / 2 - r, rr = rad - r;
    var f = function (u, v, w) {
      var d1 = sqrt((v - c1) * (v - c1) + (w - c2) * (w - c2)) - rr, d2 = abs(u - mid) - hh;
      var o1 = max(d1, 0), o2 = max(d2, 0);
      return min(max(d1, d2), 0) + sqrt(o1 * o1 + o2 * o2) - r;
    };
    if (axis === "x") return mk(function (x, y, z) { return f(x, y, z); }, [lo, c1 - rad, c2 - rad, hi, c1 + rad, c2 + rad]);
    if (axis === "y") return mk(function (x, y, z) { return f(y, x, z); }, [c1 - rad, lo, c2 - rad, c1 + rad, hi, c2 + rad]);
    return mk(function (x, y, z) { return f(z, x, y); }, [c1 - rad, c2 - rad, lo, c1 + rad, c2 + rad, hi]);
  }
  // ellipsoid (approximate distance, good near the surface)
  function ellipsoid(cx, cy, cz, rx, ry, rz) {
    return mk(function (x, y, z) {
      var px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz;
      var k0 = sqrt(px * px + py * py + pz * pz);
      var qx = px / rx, qy = py / ry, qz = pz / rz, k1 = sqrt(qx * qx + qy * qy + qz * qz) || 1e-9;
      return k0 * (k0 - 1) / k1;
    }, [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz]);
  }
  // torus around the z axis (ring in the xy plane)
  function torusZ(cx, cy, cz, R, r) {
    return mk(function (x, y, z) {
      var qx = sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - R, qz = z - cz;
      return sqrt(qx * qx + qz * qz) - r;
    }, [cx - R - r, cy - R - r, cz - r, cx + R + r, cy + R + r, cz + r]);
  }
  // ---------- 2D shapes, rasterised once into a distance grid and sampled bilinearly
  // path(): m(x,y) l(x,y) q(cx,cy,x,y) c(c1x,c1y,c2x,c2y,x,y) a(cx,cy,r,a0deg,a1deg) f(x,y,r) (filleted corner)
  function path() {
    var pts = [], P = {};
    P.m = function (x, y) { pts.push([x, y]); return P; };
    P.l = function (x, y) { pts.push([x, y]); return P; };
    P.q = function (cx, cy, x, y, n) {
      var s = pts[pts.length - 1]; n = n || 10;
      for (var i = 1; i <= n; i++) { var t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; pts.push([a * s[0] + b * cx + c * x, a * s[1] + b * cy + c * y]); }
      return P;
    };
    P.c = function (ax, ay, bx, by, x, y, n) {
      var s = pts[pts.length - 1]; n = n || 14;
      for (var i = 1; i <= n; i++) {
        var t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        pts.push([a * s[0] + b * ax + c * bx + d * x, a * s[1] + b * ay + c * by + d * y]);
      }
      return P;
    };
    P.a = function (cx, cy, r, a0, a1, n) {
      n = n || max(4, Math.ceil(abs(a1 - a0) / 8));
      for (var i = 0; i <= n; i++) { var t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
      return P;
    };
    // corner at (x,y) rounded with radius r: the arc is solved when the next point is known (see done())
    P.f = function (x, y, r) { pts.push([x, y, r]); return P; };
    P.pts = function () { return fillet(pts); };
    return P;
  }
  // replace [x,y,r] corners by arcs tangent to both neighbouring edges
  function fillet(pts) {
    var out = [], n = pts.length;
    for (var i = 0; i < n; i++) {
      var p = pts[i];
      if (!(p.length > 2 && p[2] > 0)) { out.push([p[0], p[1]]); continue; }
      var a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      var ux = a[0] - p[0], uy = a[1] - p[1], vx = b[0] - p[0], vy = b[1] - p[1];
      var lu = sqrt(ux * ux + uy * uy) || 1e-9, lv = sqrt(vx * vx + vy * vy) || 1e-9;
      ux /= lu; uy /= lu; vx /= lv; vy /= lv;
      var cosA = clamp(ux * vx + uy * vy, -0.9999, 0.9999), ang = Math.acos(cosA);
      if (cosA <= -0.9999) { out.push([p[0], p[1]]); continue; }   // a straight run has no corner to round (and no bisector)
      var t = p[2] / Math.tan(ang / 2);
      t = min(t, lu * 0.49, lv * 0.49);
      var r = t * Math.tan(ang / 2);
      var sx = p[0] + ux * t, sy = p[1] + uy * t, ex = p[0] + vx * t, ey = p[1] + vy * t;
      var bx = ux + vx, by = uy + vy, bl = sqrt(bx * bx + by * by) || 1e-9, cd = r / Math.sin(ang / 2);
      var cx = p[0] + bx / bl * cd, cy = p[1] + by / bl * cd;
      var a0 = Math.atan2(sy - cy, sx - cx), a1 = Math.atan2(ey - cy, ex - cx), da = a1 - a0;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      var segs = max(3, Math.ceil(abs(da) / 0.16));
      for (var k = 0; k <= segs; k++) { var tt = a0 + da * k / segs; out.push([cx + r * Math.cos(tt), cy + r * Math.sin(tt)]); }
    }
    return out;
  }
  // signed distance raster of one or more closed polylines (even-odd fill), cell size cs (mm)
  function shape(loops, cs) {
    cs = cs || 0.4;
    if (loops.length && typeof loops[0][0] === "number") loops = [loops];
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var L of loops) for (var p of L) { x0 = min(x0, p[0]); y0 = min(y0, p[1]); x1 = max(x1, p[0]); y1 = max(y1, p[1]); }
    var pad = 4 * cs + 2;
    x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    var nx = Math.ceil((x1 - x0) / cs) + 1, ny = Math.ceil((y1 - y0) / cs) + 1;
    var ex = [];
    for (var L2 of loops) for (var i = 0; i < L2.length; i++) { var a = L2[i], b = L2[(i + 1) % L2.length]; if (a[0] !== b[0] || a[1] !== b[1]) ex.push(a[0], a[1], b[0], b[1]); }
    var ne = ex.length / 4, G = new Float32Array(nx * ny);
    // per row: crossings for the sign, per cell: nearest edge distance (edges binned by row band to keep it fast)
    var band = 24, nb = Math.ceil(ny / band), bins = [];
    for (var bi = 0; bi < nb; bi++) bins.push([]);
    var reach = 1e9;
    for (var e = 0; e < ne; e++) {
      var ya = min(ex[e * 4 + 1], ex[e * 4 + 3]), yb = max(ex[e * 4 + 1], ex[e * 4 + 3]);
      var j0 = floor((ya - y0) / cs / band), j1 = floor((yb - y0) / cs / band);
      for (var bj = max(0, j0); bj <= min(nb - 1, j1); bj++) bins[bj].push(e);
    }
    // unsigned distance to the nearest edge: search bins outward until the band distance exceeds the best found
    function near1(x, y, j) {
      var best = 1e18, bj0 = floor(j / band);
      for (var rr = 0; rr < nb; rr++) {
        var lo = bj0 - rr, hi = bj0 + rr, any = false;
        var gap = (rr - 1) * band * cs; if (rr > 0 && gap * gap > best) break;
        for (var side = 0; side < 2; side++) {
          var bk = side ? hi : lo; if (side && rr === 0) continue;
          if (bk < 0 || bk >= nb) continue; any = true;
          var list = bins[bk];
          for (var m = 0; m < list.length; m++) {
            var e3 = list[m], ax2 = ex[e3 * 4], ay2 = ex[e3 * 4 + 1], dx = ex[e3 * 4 + 2] - ax2, dy = ex[e3 * 4 + 3] - ay2;
            var px = x - ax2, py = y - ay2, L = dx * dx + dy * dy, h = L > 0 ? clamp((px * dx + py * dy) / L, 0, 1) : 0;
            var qx = px - dx * h, qy = py - dy * h, d2 = qx * qx + qy * qy;
            if (d2 < best) best = d2;
          }
        }
        if (!any && rr > nb) break;
      }
      return sqrt(best);
    }
    // a lattice four cells wide holds exact distances; cells well away from the outline are interpolated from it
    var CF = 4, cnx = Math.ceil((nx - 1) / CF) + 1, cny = Math.ceil((ny - 1) / CF) + 1, CD = new Float32Array(cnx * cny);
    for (var cj = 0; cj < cny; cj++) for (var ci = 0; ci < cnx; ci++) CD[cj * cnx + ci] = near1(x0 + ci * CF * cs, y0 + cj * CF * cs, min(cj * CF, ny - 1));
    var farT = (CF * 1.5 + 2) * cs;
    for (var j = 0; j < ny; j++) {
      var y = y0 + j * cs, xs = [];
      for (var e2 = 0; e2 < ne; e2++) {
        var ax = ex[e2 * 4], ay = ex[e2 * 4 + 1], bx = ex[e2 * 4 + 2], by = ex[e2 * 4 + 3];
        if ((ay > y) !== (by > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort(function (p, q) { return p - q; });
      var k = 0, inside = false, cj2 = (j / CF) | 0, cv = (j - cj2 * CF) / CF, co = cj2 * cnx;
      for (var i2 = 0; i2 < nx; i2++) {
        var x = x0 + i2 * cs;
        while (k < xs.length && xs[k] < x) { inside = !inside; k++; }
        var ci2 = (i2 / CF) | 0, c00 = CD[co + ci2], c10 = CD[co + ci2 + 1], c01 = CD[co + cnx + ci2], c11 = CD[co + cnx + ci2 + 1], dd;
        if (c00 > farT && c10 > farT && c01 > farT && c11 > farT) { var cu = (i2 - ci2 * CF) / CF; dd = (c00 * (1 - cu) + c10 * cu) * (1 - cv) + (c01 * (1 - cu) + c11 * cu) * cv; }
        else dd = near1(x, y, j);
        G[j * nx + i2] = inside ? -dd : dd;
      }
    }
    var S = {
      x0: x0, y0: y0, nx: nx, ny: ny, cs: cs, b: [x0 + pad, y0 + pad, x1 - pad, y1 - pad],
      d: function (x, y) {
        var fx = (x - x0) / cs, fy = (y - y0) / cs;
        var ox = 0, oy = 0;
        if (fx < 0) { ox = -fx * cs; fx = 0; } else if (fx > nx - 1.001) { ox = (fx - nx + 1.001) * cs; fx = nx - 1.001; }
        if (fy < 0) { oy = -fy * cs; fy = 0; } else if (fy > ny - 1.001) { oy = (fy - ny + 1.001) * cs; fy = ny - 1.001; }
        var i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, o = j * nx + i;
        var d = (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) + (G[o + nx] * (1 - u) + G[o + nx + 1] * u) * v;
        return (ox || oy) ? d + sqrt(ox * ox + oy * oy) : d;
      }
    };
    return S;
  }
  // sample fn(x, y) once per cell of a shape's raster; returns a bilinear lookup (clamped at the edges)
  function bake2(S, fn) {
    var nx = S.nx, ny = S.ny, cs = S.cs, x0 = S.x0, y0 = S.y0, G = new Float32Array(nx * ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) G[j * nx + i] = fn(x0 + i * cs, y0 + j * cs);
    return function (x, y) {
      var fx = (x - x0) / cs, fy = (y - y0) / cs;
      fx = fx < 0 ? 0 : fx > nx - 1.001 ? nx - 1.001 : fx; fy = fy < 0 ? 0 : fy > ny - 1.001 ? ny - 1.001 : fy;
      var i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, o = j * nx + i;
      return (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) + (G[o + nx] * (1 - u) + G[o + nx + 1] * u) * v;
    };
  }
  // extrude a 2D shape (xy plane) symmetric about z=zc; half thickness w (number or fn(x,y)), edges rounded by r
  // (number or fn(x,y)); the outline and thickness are kept, the rounding eats inward. Functions are baked
  // into rasters on the shape's grid, so each sample costs a few lookups.
  function extrude(S, w, r, zc) {
    zc = zc || 0;
    var wf = typeof w === "function" ? bake2(S, w) : null, rf = typeof r === "function" ? bake2(S, r) : null, W = wf ? 0 : w, R = rf ? 0 : (r || 0);
    var wmax = W;
    if (wf) { for (var i = 0; i <= 40; i++) for (var j = 0; j <= 40; j++) wmax = max(wmax, wf(S.b[0] + (S.b[2] - S.b[0]) * i / 40, S.b[1] + (S.b[3] - S.b[1]) * j / 40)); wmax += 0.2; }
    return mk(function (x, y, z) {
      var d2 = S.d(x, y), ww = wf ? wf(x, y) : W, rr = rf ? rf(x, y) : R;
      if (rr > ww) rr = ww;
      var qx = d2 + rr, qy = abs(z - zc) - ww + rr;
      var ox = max(qx, 0), oy = max(qy, 0);
      return min(max(qx, qy), 0) + sqrt(ox * ox + oy * oy) - rr;
    }, [S.b[0], S.b[1], zc - wmax, S.b[2], S.b[3], zc + wmax]);
  }
  // extrude along y (shape given in the xz plane, i.e. a plan view), from y0 to y1
  function extrudeY(S, y0, y1, r) {
    r = r || 0; var mid = (y0 + y1) / 2, hh = abs(y1 - y0) / 2;
    return mk(function (x, y, z) {
      var d2 = S.d(x, z), qx = d2 + r, qy = abs(y - mid) - hh + r;
      var ox = max(qx, 0), oy = max(qy, 0);
      return min(max(qx, qy), 0) + sqrt(ox * ox + oy * oy) - r;
    }, [S.b[0], min(y0, y1), S.b[1], S.b[2], max(y0, y1), S.b[3]]);
  }
  // revolve a 2D profile [axial, radius] around the x axis (for knobs, buttons, bushings)
  function revolveX(S, cy, cz) {
    cy = cy || 0; cz = cz || 0;
    var rm = max(abs(S.b[1]), abs(S.b[3]));
    return mk(function (x, y, z) { return S.d(x, sqrt((y - cy) * (y - cy) + (z - cz) * (z - cz))); }, [S.b[0], cy - rm, cz - rm, S.b[2], cy + rm, cz + rm]);
  }
  // ---------- operations
  function union() {
    var a = Array.prototype.slice.call(arguments).filter(Boolean);
    if (a.length === 1) return a[0];
    var grid = childGrid(a, RMAX);
    return mk(function (x, y, z) {
      var L = grid ? grid(x, y, z) : a, d = 1e9;
      for (var i = 0; i < L.length; i++) { var s = L[i]; if (bFar(s.b, x, y, z, d)) continue; var v = s.f(x, y, z); if (v < d) d = v; }
      return grid && d > RMAX ? RMAX : d;
    }, bUnion(a.map(function (s) { return s.b; })));
  }
  function smin(a, b, k) { var h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }
  function smax(a, b, k) { var h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; }
  // union with fillets of size k where the pieces meet
  function blend(k) {
    var a = Array.prototype.slice.call(arguments, 1).filter(Boolean), grid = childGrid(a, RMAX + k);
    return mk(function (x, y, z) {
      var L = grid ? grid(x, y, z) : a, d = 1e9;
      for (var i = 0; i < L.length; i++) { var s = L[i]; if (bFar(s.b, x, y, z, d + k)) continue; var v = s.f(x, y, z); d = d > 1e8 ? v : smin(d, v, k); }
      return grid && d > RMAX ? RMAX : d;
    }, bUnion(a.map(function (s) { return s.b; })));
  }
  // subtract b.. from a; k > 0 rounds the cut edges
  function sub(a, k) {
    var cs = Array.prototype.slice.call(arguments, 2).filter(Boolean);
    k = k || 0;
    var grid = childGrid(cs, RMAX + k, a.b);
    return mk(function (x, y, z) {
      var d = a.f(x, y, z), L = cs;
      if (grid) { if (d > RMAX) return d; if (d < -RMAX) d = -RMAX; L = grid(x, y, z); }
      for (var i = 0; i < L.length; i++) {
        var s = L[i]; if (bFar(s.b, x, y, z, (d < 0 ? -d : d) + k + 0.01)) continue;
        var v = -s.f(x, y, z); d = k > 0 ? smax(d, v, k) : max(d, v);
      }
      return d;
    }, a.b);
  }
  function inter(a, b, k) {
    k = k || 0;
    return mk(function (x, y, z) { var p = a.f(x, y, z), q = b.f(x, y, z); return k > 0 ? smax(p, q, k) : max(p, q); },
      [max(a.b[0], b.b[0]), max(a.b[1], b.b[1]), max(a.b[2], b.b[2]), min(a.b[3], b.b[3]), min(a.b[4], b.b[4]), min(a.b[5], b.b[5])]);
  }
  // half-space cut: keeps the side where nx*x+ny*y+nz*z <= c
  function plane(nx, ny, nz, c, b) {
    var l = sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l; c /= l;
    return mk(function (x, y, z) { return nx * x + ny * y + nz * z - c; }, b || [-1e4, -1e4, -1e4, 1e4, 1e4, 1e4]);
  }
  // rotate a shape about the z axis by deg around (px,py)
  function rotZ(s, deg, px, py) {
    var t = deg * Math.PI / 180, c = Math.cos(t), si = Math.sin(t);
    var b = s.b, xs = [], ys = [];
    for (var i = 0; i < 4; i++) {
      var X = i & 1 ? b[3] : b[0], Y = i & 2 ? b[4] : b[1], dx = X - px, dy = Y - py;
      xs.push(px + dx * c - dy * si); ys.push(py + dx * si + dy * c);
    }
    return mk(function (x, y, z) { var dx = x - px, dy = y - py; return s.f(px + dx * c + dy * si, py - dx * si + dy * c, z); },
      [min.apply(null, xs), min.apply(null, ys), b[2], max.apply(null, xs), max.apply(null, ys), b[5]]);
  }
  function move(s, dx, dy, dz) {
    return mk(function (x, y, z) { return s.f(x - dx, y - dy, z - dz); }, [s.b[0] + dx, s.b[1] + dy, s.b[2] + dz, s.b[3] + dx, s.b[4] + dy, s.b[5] + dz]);
  }
  // displace the surface (positive pushes out); amp bounds the change so culling stays safe
  function displace(s, fn, amp) {
    return mk(function (x, y, z) { var d = s.f(x, y, z); return abs(d) > amp * 3 + 1 ? d : d - fn(x, y, z); }, bGrow(s.b, amp));
  }
  // ---------- surface nets polygoniser, processed in z slabs so memory stays at two slices
  // returns an indexed mesh {pos, nor, idx, verts, tris}; normals come from the field gradient
  function mesh(s, h, opt) {
    opt = opt || {};
    var b = bGrow(opt.bounds || s.b, 2 * h);
    var nx = Math.ceil((b[3] - b[0]) / h) + 1, ny = Math.ceil((b[4] - b[1]) / h) + 1, nz = Math.ceil((b[5] - b[2]) / h) + 1;
    var X0 = b[0], Y0 = b[1], Z0 = b[2], NXY = nx * ny, f = s.f;
    // coarse pass: one sample per block of B cells; far blocks are filled with their sign only
    var B = 4, bx = Math.ceil((nx - 1) / B), by = Math.ceil((ny - 1) / B), bz = Math.ceil((nz - 1) / B);
    var thr = (B * h * 0.8661 + h * 0.75) * (opt.lip || 1), BS = new Int8Array(bx * by * bz);
    var SK = 1 / (1.1 * (opt.lip || 1));
    for (var kz = 0; kz < bz; kz++) for (var ky = 0; ky < by; ky++) for (var kx = 0; kx < bx; kx++) {
      var dc = f(X0 + (kx + 0.5) * B * h, Y0 + (ky + 0.5) * B * h, Z0 + (kz + 0.5) * B * h);
      BS[(kz * by + ky) * bx + kx] = abs(dc) <= thr ? 0 : dc > 0 ? 1 : -1;
    }
    // per axis: the (one or two) block indices a grid point belongs to
    function blk(i, nb) { var k = (i / B) | 0; return [min(k, nb - 1), i % B === 0 && k > 0 ? k - 1 : -1]; }
    var BXi = [], BYi = [];
    for (var i = 0; i < nx; i++) BXi.push(blk(i, bx));
    for (var j = 0; j < ny; j++) BYi.push(blk(j, by));
    var RN = new Int8Array(bx);
    function slice(z, out) {
      var zz = Z0 + z * h, kb = blk(z, bz);
      for (var j = 0; j < ny; j++) {
        var yy = Y0 + j * h, jb = BYi[j], o = j * nx;
        // along a row, a sample that lies well clear of the surface lets the next few points be skipped: no cell that the
        // surface crosses has a corner further than 1.74 h from it, so those points only need their sign
        for (var i = 0, skip = 0, ssg = 1; i < nx; i++) {
          var ib = BXi[i], r0 = RN[ib[0]];
          if (r0 !== 0 && (ib[1] < 0 || RN[ib[1]] !== 0)) { out[o + i] = r0 * 1e9; skip = 0; continue; }
          if (skip > 0) { out[o + i] = ssg; skip--; continue; }
          var fv = f(X0 + i * h, yy, zz), room = (fv < 0 ? -fv : fv) * SK - 2 * h;
          out[o + i] = fv;
          if (room >= h) { skip = (room / h) | 0; ssg = fv < 0 ? -1e9 : 1e9; }
        }
      }
    }
    var F0 = new Float32Array(NXY), F1 = new Float32Array(NXY), Vp = new Int32Array(NXY), Vc = new Int32Array(NXY);
    Vp.fill(-1);
    var cap = 1 << 14, P = new Float32Array(cap * 3), Nn = new Float32Array(cap * 3), FL = new Uint8Array(cap), LN = new Uint8Array(cap), cnt = 0;
    var icap = 1 << 15, IX = new Uint32Array(icap), ni = 0;
    var ep = h * 0.2, iters = opt.iters === undefined ? 0 : opt.iters, cv = new Float64Array(8);
    // with projection on, a cell that holds two or three faces gets its vertex on their common edge or corner
    // (a fold whose two faces meet through a round of 0.75 h or more is left to the smooth mesh: snapped in one
    // cell and not in the next, it would come out toothed)
    var FEAT = iters > 0 && opt.feat !== false, cxs = new Float64Array(36), DEV = 0.05 * h, RSN = 0.75 * h;
    var CX = [0, 1, 0, 1, 0, 1, 0, 1], CY = [0, 0, 1, 1, 0, 0, 1, 1], CZ = [0, 0, 0, 0, 1, 1, 1, 1];
    var EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
    function grow() {
      cap *= 2; var p2 = new Float32Array(cap * 3); p2.set(P); P = p2; var n2 = new Float32Array(cap * 3); n2.set(Nn); Nn = n2;
      var f2 = new Uint8Array(cap); f2.set(FL); FL = f2; f2 = new Uint8Array(cap); f2.set(LN); LN = f2;
    }
    function tri(a, b2, c2) {
      if (ni + 3 > icap) { icap *= 2; var x2 = new Uint32Array(icap); x2.set(IX); IX = x2; }
      IX[ni++] = a; IX[ni++] = b2; IX[ni++] = c2;
    }
    function quad(a, b2, c2, d, flip) {
      if (a < 0 || b2 < 0 || c2 < 0 || d < 0) return;
      // a quad that folds over an edge is split along the edge, not across it; with three of its corners on an edge,
      // the split runs from the fourth, so that no triangle is made of edge vertices alone
      var fa = FL[a] ? 1 : 0, fb = FL[b2] ? 1 : 0, fc = FL[c2] ? 1 : 0, fd = FL[d] ? 1 : 0, nf = fa + fb + fc + fd;
      if (nf === 3 ? (!fb || !fd) : (fb && fd && !(fa && fc))) { if (flip) { tri(a, d, b2); tri(b2, d, c2); } else { tri(a, b2, d); tri(b2, c2, d); } }
      else if (flip) { tri(a, c2, b2); tri(a, d, c2); } else { tri(a, b2, c2); tri(a, c2, d); }
    }
    // tetrahedral gradient: 4 samples give both the gradient and a distance estimate
    var gx = 0, gy = 0, gz = 0, gd = 0;
    function grad(px, py, pz) {
      var a1 = f(px + ep, py - ep, pz - ep), a2 = f(px - ep, py - ep, pz + ep), a3 = f(px - ep, py + ep, pz - ep), a4 = f(px + ep, py + ep, pz + ep);
      gx = a1 - a2 - a3 + a4; gy = -a1 - a2 + a3 + a4; gz = -a1 + a2 - a3 + a4; gd = (a1 + a2 + a3 + a4) * 0.25;
      var gl = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9; gx /= gl; gy /= gl; gz /= gl;
      gd /= max(gl / (4 * ep), 0.7);      // a field steeper than a true distance over-states it
    }
    // The plane of the face a crossing lies on, read beyond the crossing as seen from the cell's middle (0.7 h out,
    // or 1.3 h where the first place still straddles a fold). Leaves the normal in gx, gy, gz and a point of the
    // plane in rpx, rpy, rpz; false when no clean reading was had.
    var rpx = 0, rpy = 0, rpz = 0;
    function readFace(cx2, cy2, cz2, mx2, my2, mz2) {
      var wx = cx2 - mx2, wy = cy2 - my2, wz = cz2 - mz2, wl = 1 / (sqrt(wx * wx + wy * wy + wz * wz) || 1e-9);
      wx *= wl; wy *= wl; wz *= wl;
      // at the crossing itself where the field is plainly straight there (no fold within reach of the samples)
      grad(cx2, cy2, cz2);
      var f0 = f(cx2, cy2, cz2);
      if (abs(gd - f0) < 0.004 * h && abs(f0) < 0.1 * h) { rpx = cx2 - gx * f0; rpy = cy2 - gy * f0; rpz = cz2 - gz * f0; return true; }
      for (var q = 0; q < 2; q++) {
        var so = (q ? 1.3 : 0.7) * h, tx = cx2 + wx * so, ty = cy2 + wy * so, tz = cz2 + wz * so;
        grad(tx, ty, tz);
        var fv = f(tx, ty, tz);
        if (abs(gd - fv) >= 0.03 * h) continue;
        if (abs(fv) > 0.25 * h) {
          // Read well off the surface, the field may be the round one about an edge or a corner, which reads clean
          // too. The reading is taken again on the plane it gave, the same way along it from the crossing: a face
          // reads the same there.
          var wn = wx * gx + wy * gy + wz * gz, ux = wx - wn * gx, uy = wy - wn * gy, uz = wz - wn * gz, ul = sqrt(ux * ux + uy * uy + uz * uz), n1x = gx, n1y = gy, n1z = gz;
          if (ul < 0.2) continue;
          ul = so / ul; tx = cx2 + ux * ul; ty = cy2 + uy * ul; tz = cz2 + uz * ul;
          grad(tx, ty, tz); fv = f(tx, ty, tz);
          if (abs(gd - fv) >= 0.03 * h || abs(fv) > 0.25 * h || gx * n1x + gy * n1y + gz * n1z < 0.98) continue;
        }
        rpx = tx - gx * fv; rpy = ty - gy * fv; rpz = tz - gz * fv;
        // the plane has to hold the crossing it was read for (beyond a thin web the reading can be of the far side);
        // a curved face may bend away by what the samples' spread shows
        if (abs((cx2 - rpx) * gx + (cy2 - rpy) * gy + (cz2 - rpz) * gz) > 0.06 * h + 37.5 * abs(gd - fv) * so * so / (h * h)) continue;
        return true;
      }
      return false;
    }
    // The point of two planes' common line nearest (mx2, my2, mz2), left in lpx, lpy, lpz, with that point's signed
    // distances to the two planes in lea, leb. Returns the cosine of the angle between the planes' normals.
    var lpx = 0, lpy = 0, lpz = 0, lea = 0, leb = 0;
    function linePt(ax, ay, az, pax, pay, paz, bx2, by2, bz2, pbx, pby, pbz, mx2, my2, mz2) {
      var c = ax * bx2 + ay * by2 + az * bz2, den = 1 - c * c;
      lea = (mx2 - pax) * ax + (my2 - pay) * ay + (mz2 - paz) * az; leb = (mx2 - pbx) * bx2 + (my2 - pby) * by2 + (mz2 - pbz) * bz2;
      if (den < 1e-9) { lpx = mx2; lpy = my2; lpz = mz2; return c; }
      var al = (leb * c - lea) / den, be = (lea * c - leb) / den;
      lpx = mx2 + al * ax + be * bx2; lpy = my2 + al * ay + be * by2; lpz = mz2 + al * az + be * bz2;
      return c;
    }
    // The stretch of a line (a point and a unit direction) that runs through cell (i, j, k), a hair widened: its ends
    // along the line are left in rt0 and rt1. False when the line misses the cell.
    var rt0 = 0, rt1 = 0, wseen = new Int32Array(9), oc = new Float64Array(8);
    function inCell(ex, ey, ez, dx, dy, dz, i, j, k) {
      var t0 = -1e9, t1 = 1e9, lo, hi, sw;
      lo = X0 + (i - 0.02) * h - ex; hi = lo + 1.04 * h;
      if (abs(dx) > 1e-9) { lo /= dx; hi /= dx; if (lo > hi) { sw = lo; lo = hi; hi = sw; } if (lo > t0) t0 = lo; if (hi < t1) t1 = hi; } else if (lo > 0 || hi < 0) return false;
      lo = Y0 + (j - 0.02) * h - ey; hi = lo + 1.04 * h;
      if (abs(dy) > 1e-9) { lo /= dy; hi /= dy; if (lo > hi) { sw = lo; lo = hi; hi = sw; } if (lo > t0) t0 = lo; if (hi < t1) t1 = hi; } else if (lo > 0 || hi < 0) return false;
      lo = Z0 + (k - 0.02) * h - ez; hi = lo + 1.04 * h;
      if (abs(dz) > 1e-9) { lo /= dz; hi /= dz; if (lo > hi) { sw = lo; lo = hi; hi = sw; } if (lo > t0) t0 = lo; if (hi < t1) t1 = hi; } else if (lo > 0 || hi < 0) return false;
      rt0 = t0; rt1 = t1;
      return t0 <= t1;
    }
    // Will cell (i, j, k) place the stretch of an edge that runs through it? It will (1) when the surface crosses it
    // and its crossings show both of the edge's faces (each given as a normal and a point). Otherwise it either has no
    // vertex at all (0: the surface does not cross it) or has one that it will leave on a face (2).
    function owns(i, j, k, ax, ay, az, pax, pay, paz, bx2, by2, bz2, pbx, pby, pbz) {
      var m = 0, q, sA = false, sB = false;
      for (q = 0; q < 8; q++) { oc[q] = f(X0 + (i + CX[q]) * h, Y0 + (j + CY[q]) * h, Z0 + (k + CZ[q]) * h); if (oc[q] < 0) m |= 1 << q; }
      if (m === 0 || m === 255) return 0;
      for (q = 0; q < 12; q++) {
        var ea = EA[q], eb = EB[q], va = oc[ea], vb = oc[eb];
        if ((va < 0) === (vb < 0)) continue;
        var t = va / (va - vb), qx = X0 + (i + CX[ea] + (CX[eb] - CX[ea]) * t) * h, qy = Y0 + (j + CY[ea] + (CY[eb] - CY[ea]) * t) * h, qz = Z0 + (k + CZ[ea] + (CZ[eb] - CZ[ea]) * t) * h;
        var dA = abs((qx - pax) * ax + (qy - pay) * ay + (qz - paz) * az), dB = abs((qx - pbx) * bx2 + (qy - pby) * by2 + (qz - pbz) * bz2);
        if (dA < 0.15 * h && dB > 0.3 * h) sA = true; else if (dB < 0.15 * h && dA > 0.3 * h) sB = true;
      }
      return sA && sB ? 1 : 2;
    }

    // ---- a cell that holds a fold: its faces, and where its vertex goes ----
    // cw: the cell's crossings, on the surface; PN: up to three faces, each a normal and a point; PLC: the faces found
    // for each vertex so far, which neighbouring cells take over where they fit
    var cw = new Float64Array(36), ced = new Uint8Array(12), PN = new Float64Array(18), np = 0, XM = new Uint8Array(12), PLC = new Map();
    var NBC = [-1, -nx, -nx - 1, -nx + 1], NBP = [0, -1, 1, -nx, nx, -nx - 1, -nx + 1, nx - 1, nx + 1], TOLP = 0.02 * h;
    var NBV = new Int32Array(26), nnb = 0, CELLV = new Map(), DF = [], kv = 0, wasSmooth = false, TELL = new Map(), telling = true, FOL = [];
    function putPlane(q, ax, ay, az, bx2, by2, bz2) { q *= 6; PN[q] = ax; PN[q + 1] = ay; PN[q + 2] = az; PN[q + 3] = bx2; PN[q + 4] = by2; PN[q + 5] = bz2; }
    function pdist(q, cx2, cy2, cz2) { q *= 6; return (cx2 - PN[q + 3]) * PN[q] + (cy2 - PN[q + 4]) * PN[q + 1] + (cz2 - PN[q + 5]) * PN[q + 2]; }
    // A crossing brought onto the surface along its grid edge. The field is not linear along an edge that passes a
    // fold, so the first guess can lie well inside the solid.
    function refine1(c) {
      var e2 = ced[c], ea = EA[e2], eb = EB[e2];
      var ax2 = X0 + (x + CX[ea]) * h, ay2 = Y0 + (y + CY[ea]) * h, az2 = Z0 + (z + CZ[ea]) * h, dx = (CX[eb] - CX[ea]) * h, dy = (CY[eb] - CY[ea]) * h, dz = (CZ[eb] - CZ[ea]) * h;
      var fa = cv[ea], fb = cv[eb];
      if (abs(fa) > 1e8) fa = f(ax2, ay2, az2);
      if (abs(fb) > 1e8) fb = f(ax2 + dx, ay2 + dy, az2 + dz);
      var ta = 0, tb = 1, tc = fa !== fb ? fa / (fa - fb) : 0.5, side = 0, fc;   // equal ends (a flat field) would give 0/0
      for (var it = 0; it < 4; it++) {
        fc = f(ax2 + dx * tc, ay2 + dy * tc, az2 + dz * tc);
        if (abs(fc) < 0.01 * h) break;
        if ((fc < 0) === (fa < 0)) { ta = tc; fa = fc; if (side === 1) fb *= 0.5; side = 1; }
        else { tb = tc; fb = fc; if (side === 2) fa *= 0.5; side = 2; }
        tc = fa !== fb ? ta + (tb - ta) * fa / (fa - fb) : (ta + tb) / 2;
      }
      cw[c * 3] = ax2 + dx * tc; cw[c * 3 + 1] = ay2 + dy * tc; cw[c * 3 + 2] = az2 + dz * tc;
    }
    // Faces that neighbouring cells already found: when they hold every crossing of this cell they are its faces too.
    // Those are flat faces, so nothing needs reading, and all the cells along a straight edge share one line.
    // Leaves them in PN and returns how many (0 when they do not hold every crossing).
    function adopt(tol) {
      var left = ne, q, c, k2, v, pc, d, hit, m;
      np = 0;
      for (c = 0; c < ne; c++) XM[c] = 0;
      for (q = 0; q < nnb && left > 0; q++) {
        v = NBV[q];
        if (v < 0) continue;
        pc = PLC.get(v);
        if (!pc) continue;
        for (k2 = 0; k2 < pc.length && left > 0; k2 += 6) {
          for (c = 0, hit = 0, m = 0; c < ne; c++) {
            d = (cw[c * 3] - pc[k2 + 3]) * pc[k2] + (cw[c * 3 + 1] - pc[k2 + 4]) * pc[k2 + 1] + (cw[c * 3 + 2] - pc[k2 + 5]) * pc[k2 + 2];
            if (d < tol && d > -tol) { m |= 1 << c; if (!XM[c]) hit++; }
          }
          if (!hit) continue;
          if (np === 3) return 0;
          putPlane(np++, pc[k2], pc[k2 + 1], pc[k2 + 2], pc[k2 + 3], pc[k2 + 4], pc[k2 + 5]);
          for (c = 0; c < ne; c++) if (m >> c & 1) XM[c] = 1;
          left -= hit;
        }
      }
      return left === 0 ? np : 0;
    }
    // The plane of the face a crossing lies on, read 0.35 h (then 0.7 h, 1.3 h) along that face away from the faces already in
    // PN: each of their normals, signed to the side of its plane on which the crossing lies, points along the face
    // away from the fold once the face's own direction is taken out of it. The face's direction is first guessed at
    // the crossing and then taken from the reading itself, until two in a row agree. Result as for readFace.
    function readAway(cx2, cy2, cz2) {
      var wx = 0, wy = 0, wz = 0, q, d;
      for (q = 0; q < np; q++) { d = pdist(q, cx2, cy2, cz2) < 0 ? -1 : 1; wx += d * PN[q * 6]; wy += d * PN[q * 6 + 1]; wz += d * PN[q * 6 + 2]; }
      grad(cx2, cy2, cz2);
      var r0x = gx, r0y = gy, r0z = gz, f0 = f(cx2, cy2, cz2);
      // at the crossing itself where the field is plainly straight there (no fold within reach of the samples)
      if (abs(gd - f0) < 0.004 * h && abs(f0) < 0.1 * h) { rpx = cx2 - gx * f0; rpy = cy2 - gy * f0; rpz = cz2 - gz * f0; return true; }
      for (var s2 = 0; s2 < 3; s2++) {
        var so = (s2 === 0 ? 0.35 : s2 === 1 ? 0.7 : 1.3) * h, n1x = r0x, n1y = r0y, n1z = r0z;
        for (var pass = 0; pass < 3; pass++) {
          var wn = wx * n1x + wy * n1y + wz * n1z, ux = wx - wn * n1x, uy = wy - wn * n1y, uz = wz - wn * n1z, ul = sqrt(ux * ux + uy * uy + uz * uz);
          if (ul < 0.15) break;
          ul = so / ul;
          var tx = cx2 + ux * ul, ty = cy2 + uy * ul, tz = cz2 + uz * ul;
          grad(tx, ty, tz);
          var fv = f(tx, ty, tz), clean = abs(gd - fv) < 0.03 * h;
          if (clean && abs(fv) < 0.25 * h && gx * n1x + gy * n1y + gz * n1z > 0.98) {
            rpx = tx - gx * fv; rpy = ty - gy * fv; rpz = tz - gz * fv;
            if (abs((cx2 - rpx) * gx + (cy2 - rpy) * gy + (cz2 - rpz) * gz) <= 0.06 * h + 37.5 * abs(gd - fv) * so * so / (h * h)) return true;
          }
          if (!clean && pass) break;
          n1x = gx; n1y = gy; n1z = gz;
        }
      }
      return false;
    }
    function keep(n) { PLC.set(kv, PN.slice(0, n * 6)); CELLV.set((z * ny + y) * nx + x, kv); }
    // A cell that holds a stretch of an edge but cannot tell from its own crossings is told where its vertex goes by
    // the neighbour that worked it out (at once if it is already made, else when its turn comes).
    function tell(i, j, k, tx, ty, tz, ux, uy, uz, fl) {
      var key = (k * ny + j) * nx + i, v = -1, ul = 1 / (sqrt(ux * ux + uy * uy + uz * uz) || 1e-9);
      if (k === z - 1) v = Vp[j * nx + i];
      else if (k === z && (j < y || (j === y && i < x))) v = Vc[j * nx + i];
      if (v >= 0) {
        if (FL[v]) return;
        P[v * 3] = tx; P[v * 3 + 1] = ty; P[v * 3 + 2] = tz; Nn[v * 3] = ux * ul; Nn[v * 3 + 1] = uy * ul; Nn[v * 3 + 2] = uz * ul; FL[v] = fl;
        PLC.set(v, PN.slice(0, 12)); CELLV.set(key, v);
        return;
      }
      var rec = new Float64Array(19);
      rec[0] = tx; rec[1] = ty; rec[2] = tz; rec[3] = ux * ul; rec[4] = uy * ul; rec[5] = uz * ul; rec[6] = fl;
      rec.set(PN.subarray(0, 12), 7);
      TELL.set(key, rec);
    }
    function smooth() { px = spx; py = spy; pz = spz; gx = n0x; gy = n0y; gz = n0z; wasSmooth = true; return 0; }
    // the vertex on one face: the crossings' middle dropped onto its plane, with the normal the surface has there
    function onFace(q, sure) {
      var d = pdist(q, ox, oy, oz), ux = PN[q * 6], uy = PN[q * 6 + 1], uz = PN[q * 6 + 2], sw;
      px = ox - d * ux; py = oy - d * uy; pz = oz - d * uz;
      if (sure) { gx = ux; gy = uy; gz = uz; return 0; }
      grad(px, py, pz); sw = f(px, py, pz);
      if (abs(gd - sw) >= 0.03 * h || gx * ux + gy * uy + gz * uz < 0.9) { gx = ux; gy = uy; gz = uz; sw = clamp(sw, -0.1 * h, 0.1 * h); }
      else sw = clamp(sw, -0.2 * h, 0.2 * h);
      px -= gx * sw; py -= gy * sw; pz -= gz * sw;
      return 0;
    }
    // Three faces make a corner when each pair folds sharply (two readings of one curved wall do not) and they meet
    // on the surface near the cell. Every cell that sees the three faces puts its vertex there.
    function corner(sure) {
      var ax = PN[0], ay = PN[1], az = PN[2], bx2 = PN[6], by2 = PN[7], bz2 = PN[8], cx2 = PN[12], cy2 = PN[13], cz2 = PN[14], cc, chc, q, i, j;
      if (!sure) for (q = 0; q < 3; q++) {
        i = q === 2 ? 6 : 0; j = q === 0 ? 6 : 12;
        cc = linePt(PN[i], PN[i + 1], PN[i + 2], PN[i + 3], PN[i + 4], PN[i + 5], PN[j], PN[j + 1], PN[j + 2], PN[j + 3], PN[j + 4], PN[j + 5], ox, oy, oz);
        if (cc >= 0.94 || cc <= -0.985) return 0;
        chc = sqrt((1 + cc) * 0.5);
        if (abs(f(lpx, lpy, lpz)) * chc >= RSN * (1 - chc)) return 0;
      }
      var da = PN[3] * ax + PN[4] * ay + PN[5] * az, db = PN[9] * bx2 + PN[10] * by2 + PN[11] * bz2, dc = PN[15] * cx2 + PN[16] * cy2 + PN[17] * cz2;
      var ux = by2 * cz2 - bz2 * cy2, uy = bz2 * cx2 - bx2 * cz2, uz = bx2 * cy2 - by2 * cx2, det = ax * ux + ay * uy + az * uz;
      if (abs(det) <= 0.2) return 0;
      var vx = cy2 * az - cz2 * ay, vy = cz2 * ax - cx2 * az, vz = cx2 * ay - cy2 * ax, tx3 = ay * bz2 - az * by2, ty3 = az * bx2 - ax * bz2, tz3 = ax * by2 - ay * bx2;
      // three planes that touch one ball of radius r meet r (|m| - 1) outside it: a sharp corner has r near 0
      var mx = (ux + vx + tx3) / det, my = (uy + vy + ty3) / det, mz = (uz + vz + tz3) / det, mm = sqrt(mx * mx + my * my + mz * mz);
      var k1x = (da * ux + db * vx + dc * tx3) / det, k1y = (da * uy + db * vy + dc * ty3) / det, k1z = (da * uz + db * vz + dc * tz3) / det;
      if (abs(k1x - X0 - (x + 0.5) * h) >= 1.5 * h || abs(k1y - Y0 - (y + 0.5) * h) >= 1.5 * h || abs(k1z - Z0 - (z + 0.5) * h) >= 1.5 * h) return 0;
      if (abs(f(k1x, k1y, k1z)) >= RSN * max(mm - 1, 0.004)) return 0;
      px = k1x; py = k1y; pz = k1z; gx = ax + bx2 + cx2; gy = ay + by2 + cy2; gz = az + bz2 + cz2;
      return (ox - px) * gx + (oy - py) * gy + (oz - pz) * gz > 0 ? 6 : 2;
    }
    // A cell whose faces could not be read (a sliver of a cell at a corner, say) is kept for a second go once every
    // cell around it is done: by then its neighbours usually hold its faces.
    function defer() {
      var rec = new Float64Array(14 + ne * 3);
      rec[0] = cnt; rec[1] = x; rec[2] = y; rec[3] = z; rec[4] = ne; rec[5] = ox; rec[6] = oy; rec[7] = oz;
      rec[8] = spx; rec[9] = spy; rec[10] = spz; rec[11] = n0x; rec[12] = n0y; rec[13] = n0z;
      rec.set(cw.subarray(0, ne * 3), 14);
      DF.push(rec);
      return smooth();
    }
    function retry() {
      telling = false;
      for (var r = 0; r < DF.length; r++) {
        var rec = DF[r], v = rec[0], dx, dy, dz, u, k, ft;
        if (FL[v]) continue;      // told where to go since
        x = rec[1]; y = rec[2]; z = rec[3]; ne = rec[4]; ox = rec[5]; oy = rec[6]; oz = rec[7];
        spx = rec[8]; spy = rec[9]; spz = rec[10]; n0x = rec[11]; n0y = rec[12]; n0z = rec[13];
        cw.set(rec.subarray(14));
        for (nnb = 0, dz = -1; dz < 2; dz++) for (dy = -1; dy < 2; dy++) for (dx = -1; dx < 2; dx++) {
          if (!dx && !dy && !dz) continue;
          u = CELLV.get(((z + dz) * ny + y + dy) * nx + x + dx);
          if (u !== undefined) NBV[nnb++] = u;
        }
        // faces that hold every crossing; failing that, faces that nearly do (tangent planes of a curved face read
        // next door), which are then read again where the vertex goes
        var sure = true;
        k = adopt(TOLP);
        if (!k) { k = adopt(0.15 * h); sure = false; }
        if (!k) continue;
        kv = v; wasSmooth = false;
        ft = place(k, sure);
        if (wasSmooth) continue;
        var gn = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9;
        P[v * 3] = px; P[v * 3 + 1] = py; P[v * 3 + 2] = pz; Nn[v * 3] = gx / gn; Nn[v * 3 + 1] = gy / gn; Nn[v * 3 + 2] = gz / gn; FL[v] = ft;
      }
    }
    function fold() {
      var c, d, q, bj, bd, k, sure = false, jj, qx, qy, qz, v;
      for (c = 0; c < ne; c++) refine1(c);
      for (c = 0, ox = 0, oy = 0, oz = 0; c < ne; c++) { ox += cw[c * 3]; oy += cw[c * 3 + 1]; oz += cw[c * 3 + 2]; }
      ox /= ne; oy /= ne; oz /= ne;
      for (q = 0; q < 4; q++) { v = Vc[o + NBC[q]]; NBV[q] = v >= 0 ? v : -1; }
      for (q = 0; q < 9; q++) { v = Vp[o + NBP[q]]; NBV[4 + q] = v >= 0 ? v : -1; }
      nnb = 13; kv = cnt; wasSmooth = false;
      k = adopt(TOLP);
      if (k) sure = true;
      else {
        // No neighbour knows them, so they are read. First the face of the crossing that lies farthest from the one
        // most off the smooth vertex's plane, read beyond that crossing as seen from the middle.
        var s0 = clamp(gd0, -h * 0.5, h * 0.5), p0x = spx - n0x * s0, p0y = spy - n0y * s0, p0z = spz - n0z * s0, fj = 0, fd = -1;
        for (c = 0, bd = -1, bj = 0; c < ne; c++) { d = abs((cw[c * 3] - p0x) * n0x + (cw[c * 3 + 1] - p0y) * n0y + (cw[c * 3 + 2] - p0z) * n0z); if (d > bd) { bd = d; bj = c; } }
        for (c = 0; c < ne; c++) {
          qx = cw[c * 3] - cw[bj * 3]; qy = cw[c * 3 + 1] - cw[bj * 3 + 1]; qz = cw[c * 3 + 2] - cw[bj * 3 + 2];
          d = qx * qx + qy * qy + qz * qz;
          if (d > fd) { fd = d; fj = c; }
        }
        np = 0;
        if (!readFace(cw[fj * 3], cw[fj * 3 + 1], cw[fj * 3 + 2], ox, oy, oz)) return defer();
        putPlane(0, gx, gy, gz, rpx, rpy, rpz); np = 1;
        // Then the face of the crossings that lie off that one. Where one of them reads plainly straight it is taken
        // there (on a narrow land the one most off sits by the land's far edge); else the one most off is read away
        // from the first face. A third face the same way.
        for (c = 0, bd = 0, bj = -1; c < ne; c++) { XM[c] = 0; d = abs(pdist(0, cw[c * 3], cw[c * 3 + 1], cw[c * 3 + 2])); if (d > bd) { bd = d; bj = c; } }
        if (bd > DEV) {
          var got = false;
          for (q = 0; q < 3 && !got; q++) {
            for (c = 0, fd = DEV, fj = -1; c < ne; c++) { if (XM[c]) continue; d = abs(pdist(0, cw[c * 3], cw[c * 3 + 1], cw[c * 3 + 2])); if (d > fd) { fd = d; fj = c; } }
            if (fj < 0) break;
            XM[fj] = 1;
            grad(cw[fj * 3], cw[fj * 3 + 1], cw[fj * 3 + 2]);
            d = f(cw[fj * 3], cw[fj * 3 + 1], cw[fj * 3 + 2]);
            if (abs(gd - d) < 0.004 * h && abs(d) < 0.1 * h) { rpx = cw[fj * 3] - gx * d; rpy = cw[fj * 3 + 1] - gy * d; rpz = cw[fj * 3 + 2] - gz * d; got = true; }
          }
          if (!got && !readAway(cw[bj * 3], cw[bj * 3 + 1], cw[bj * 3 + 2]) &&
            (!readFace(cw[bj * 3], cw[bj * 3 + 1], cw[bj * 3 + 2], ox, oy, oz) || abs((cw[bj * 3] - rpx) * gx + (cw[bj * 3 + 1] - rpy) * gy + (cw[bj * 3 + 2] - rpz) * gz) > 0.06 * h)) return defer();
          putPlane(1, gx, gy, gz, rpx, rpy, rpz); np = 2;
          for (c = 0, bd = 0, bj = -1; c < ne; c++) {
            d = min(abs(pdist(0, cw[c * 3], cw[c * 3 + 1], cw[c * 3 + 2])), abs(pdist(1, cw[c * 3], cw[c * 3 + 1], cw[c * 3 + 2])));
            if (d > bd) { bd = d; bj = c; }
          }
          if (bd > DEV && readAway(cw[bj * 3], cw[bj * 3 + 1], cw[bj * 3 + 2])) { putPlane(2, gx, gy, gz, rpx, rpy, rpz); np = 3; }
        }
        k = np;
      }
      return place(k, sure);
    }
    // where the cell's vertex goes, given its faces (k of them in PN; sure: flat faces that hold every crossing)
    function place(k, sure) {
      var d, q, bj, bd, feat = 0, A = 0, B = 6, jj, qx, qy, qz;
      if (k === 1) { keep(1); return onFace(0, sure); }
      if (k === 3) {
        feat = corner(sure);
        if (feat) { keep(3); return feat; }
        // no corner: the edge of the two faces that fold sharply and whose common line passes nearest (two of the
        // three can be readings of one curved face)
        var rnd = false, chp;
        for (q = 0, bd = 1e9, bj = -1; q < 3; q++) {
          A = q === 2 ? 6 : 0; B = q === 0 ? 6 : 12;
          d = linePt(PN[A], PN[A + 1], PN[A + 2], PN[A + 3], PN[A + 4], PN[A + 5], PN[B], PN[B + 1], PN[B + 2], PN[B + 3], PN[B + 4], PN[B + 5], ox, oy, oz);
          if (d >= 0.94 || d <= -0.985) continue;
          chp = sqrt((1 + d) * 0.5);
          if (!sure && abs(f(lpx, lpy, lpz)) * chp >= RSN * (1 - chp)) { rnd = true; continue; }
          d = (lpx - ox) * (lpx - ox) + (lpy - oy) * (lpy - oy) + (lpz - oz) * (lpz - oz);
          if (d < bd) { bd = d; bj = q; }
        }
        if (bj < 0) { if (rnd) return smooth(); keep(1); return onFace(0, sure); }
        A = bj === 2 ? 6 : 0; B = bj === 0 ? 6 : 12;
        sure = false;
      }
      var ax = PN[A], ay = PN[A + 1], az = PN[A + 2], pax = PN[A + 3], pay = PN[A + 4], paz = PN[A + 5];
      var bnx = PN[B], bny = PN[B + 1], bnz = PN[B + 2], pbx = PN[B + 3], pby = PN[B + 4], pbz = PN[B + 5];
      var cab = linePt(ax, ay, az, pax, pay, paz, bnx, bny, bnz, pbx, pby, pbz, ox, oy, oz);
      if (cab >= 0.94) {
        // one face after all (the two readings are of one face)
        putPlane(0, ax, ay, az, pax, pay, paz); keep(1);
        return onFace(0, sure);
      }
      if (cab <= -0.985) return smooth();
      // the crossings' middle lies under the faces of a convex edge and over those of a concave one
      var ccv = lea + leb > 0, ch = sqrt((1 + cab) * 0.5), ex = lpx, ey = lpy, ez = lpz, e3 = lea, e4 = leb;
      // two planes that touch a round of radius r meet r (1 / cos(half the fold) - 1) outside it, so the field's value
      // on their common line tells a sharp edge (r near 0) from a round
      var fs = f(ex, ey, ez), fe = abs(fs) * ch, sharp0 = fe < 0.2 * RSN * (1 - ch), home = 0, endc = false, hi2 = x, hj2 = y, hk2 = z;
      if (fe >= 2 * h * (1 - ch)) return smooth();
      // Where on the edge? A cell that holds both faces has faces of the mesh on both, so its vertex must lie on the
      // edge itself: on either face, the triangles it shares with the other face would fold back. On the edge, the
      // vertices have to follow the cells in order, so each sits at the middle of the stretch that runs through one
      // cell: this cell's own stretch where the edge passes through it, else the stretch through the nearest cell that
      // it does pass through. That cell may have no vertex (the tip of the edge pokes through between grid points);
      // or one that it will leave on a face, and is then told to bring it here too; or one that it places itself, at
      // this same place. Vertices that share a place are made one afterwards.
      // (For a small round the line is its crest: the faces' common line brought back onto the surface.)
      var bs = 0.5 / ch, il = 1 / sqrt(1 - cab * cab), tmid = 0, sw, tellN = false, follow = false;
      var lnx = (ay * bnz - az * bny) * il, lny = (az * bnx - ax * bnz) * il, lnz = (ax * bny - ay * bnx) * il;
      var kx2 = ex - fs * (ax + bnx) * bs, ky2 = ey - fs * (ay + bny) * bs, kz2 = ez - fs * (az + bnz) * bs;
      if (inCell(kx2, ky2, kz2, lnx, lny, lnz, x, y, z)) {
        home = 1; tmid = 0.5 * (rt0 + rt1);
        // an edge that ends inside the cell: the middle of the line's stretch may lie past its end
        if (abs(f(kx2 + lnx * tmid, ky2 + lny * tmid, kz2 + lnz * tmid)) >= 0.1 * h) { tmid = rt0 > 0 ? rt0 : rt1 < 0 ? rt1 : 0; endc = true; }
      }
      else {
        // the cells the line runs through near here; the one that shares most with this cell (a face, then an edge,
        // then a corner) and, among those, the nearest along the line
        var best = 1e9, wd;
        for (var ws = 0, nw = 0; ws < 9; ws++) {
          var wt = ((ws + 1) >> 1) * (ws & 1 ? 0.25 : -0.25) * h;
          var wi = floor((kx2 + lnx * wt - X0) / h), wj = floor((ky2 + lny * wt - Y0) / h), wk = floor((kz2 + lnz * wt - Z0) / h);
          if (wi < x - 1 || wi > x + 1 || wj < y - 1 || wj > y + 1 || wk < z - 1 || wk > z + 1 || (wi === x && wj === y && wk === z)) continue;
          var wkey = (wi - x + 1) + 3 * (wj - y + 1) + 9 * (wk - z + 1), seen = false;
          for (jj = 0; jj < nw; jj++) if (wseen[jj] === wkey) seen = true;
          if (seen) continue;
          wseen[nw++] = wkey;
          wd = (abs(wi - x) + abs(wj - y) + abs(wk - z)) * 10 + abs(wt) / h;
          if (wd >= best || !inCell(kx2, ky2, kz2, lnx, lny, lnz, wi, wj, wk)) continue;
          sw = 0.5 * (rt0 + rt1);
          if (abs(f(kx2 + lnx * sw, ky2 + lny * sw, kz2 + lnz * sw)) >= 0.1 * h) continue;
          best = wd; home = 2; tmid = sw; hi2 = wi; hj2 = wj; hk2 = wk;
        }
        if (home) {
          var ow = owns(hi2, hj2, hk2, ax, ay, az, pax, pay, paz, bnx, bny, bnz, pbx, pby, pbz);
          if (ow === 1) follow = true; else if (ow === 2 && telling) tellN = true;
        }
      }
      if (home) {
        if (sure && sharp0) { feat = 1; ex += lnx * tmid; ey += lny * tmid; ez += lnz * tmid; }
        else {
          // The faces are read again straight out from that place on the edge, so that along a curved edge both
          // readings belong to this stretch of it: 0.6 h out for a sharp edge, then 1.5 h out, where a round smaller
          // than the mesh can show has ended. Such a round counts as the sharp edge of its two faces; a larger one is
          // left to the smooth mesh.
          var Tx = kx2 + lnx * tmid, Ty = ky2 + lny * tmid, Tz = kz2 + lnz * tmid, la = (ccv ? 1 : -1) * il;
          for (var stg = 0; stg < 2 && !feat; stg++) {
            var SO = (stg ? 1.5 : 0.6) * h, fv;
            qx = Tx + (bnx - cab * ax) * la * SO; qy = Ty + (bny - cab * ay) * la * SO; qz = Tz + (bnz - cab * az) * la * SO;
            grad(qx, qy, qz); fv = f(qx, qy, qz);
            if (abs(gd - fv) >= 0.03 * h || abs(fv) > 0.6 * h) continue;
            var a2x = gx, a2y = gy, a2z = gz, pa2x = qx - gx * fv, pa2y = qy - gy * fv, pa2z = qz - gz * fv;
            qx = Tx + (ax - cab * bnx) * la * SO; qy = Ty + (ay - cab * bny) * la * SO; qz = Tz + (az - cab * bnz) * la * SO;
            grad(qx, qy, qz); fv = f(qx, qy, qz);
            if (abs(gd - fv) >= 0.03 * h || abs(fv) > 0.6 * h) continue;
            var pb2x = qx - gx * fv, pb2y = qy - gy * fv, pb2z = qz - gz * fv;
            var c2 = linePt(a2x, a2y, a2z, pa2x, pa2y, pa2z, gx, gy, gz, pb2x, pb2y, pb2z, Tx, Ty, Tz);
            if (c2 < 0.94 && c2 > -0.985) {
              var ch2 = sqrt((1 + c2) * 0.5), f2 = f(lpx, lpy, lpz);
              if (abs(f2) * ch2 < (stg ? 1 : 0.2) * RSN * (1 - ch2)) {
                ex = lpx; ey = lpy; ez = lpz; cab = c2; fs = f2;
                ax = a2x; ay = a2y; az = a2z; pax = pa2x; pay = pa2y; paz = pa2z; bnx = gx; bny = gy; bnz = gz; pbx = pb2x; pby = pb2y; pbz = pb2z;
                feat = 1;
              }
            }
          }
          // sharp where first read, but with no room to read its faces further out (a narrow land): as found
          if (!feat && sharp0) { feat = 1; ex += lnx * tmid; ey += lny * tmid; ez += lnz * tmid; }
        }
      }
      // another cell's edge: this vertex belongs on one of the two faces
      else if (sharp0) feat = 1;
      if (!feat) return smooth();
      putPlane(0, ax, ay, az, pax, pay, paz); putPlane(1, bnx, bny, bnz, pbx, pby, pbz); keep(2);
      if (!home) return onFace(abs(e3) <= abs(e4) ? 0 : 1, sure);
      // the crest of the line as last read, and the middle of its stretch through the cell
      gx = ax + bnx; gy = ay + bny; gz = az + bnz;
      var gb = 1 / (sqrt(gx * gx + gy * gy + gz * gz) || 1e-9);
      ex -= fs * gx * gb; ey -= fs * gy * gb; ez -= fs * gz * gb;
      px = ex; py = ey; pz = ez;
      if (!endc) {
        il = 1 / sqrt(1 - cab * cab);
        lnx = (ay * bnz - az * bny) * il; lny = (az * bnx - ax * bnz) * il; lnz = (ax * bny - ay * bnx) * il;
        if (inCell(ex, ey, ez, lnx, lny, lnz, hi2, hj2, hk2)) {
          sw = 0.5 * (rt0 + rt1); qx = ex + lnx * sw; qy = ey + lny * sw; qz = ez + lnz * sw;
          if (sure || abs(f(qx, qy, qz)) < 0.08 * h) { px = qx; py = qy; pz = qz; }
        }
      }
      if (tellN) tell(hi2, hj2, hk2, px, py, pz, gx, gy, gz, ccv ? 5 : 1);
      else if (follow) FOL.push(kv, (hk2 * ny + hj2) * nx + hi2);
      return ccv ? 5 : 1;
    }
    // Each quad was split in two when its corners were first placed. With every vertex final it is split again: along
    // a fold where two opposite corners lie on one (not across it), from the unsnapped corner where three are snapped,
    // and so that neither half faces backwards if the other way avoids it.
    function resplit() {
      var tn2 = [0, 0, 0];
      function facing(i0, i1, i2) {
        var a0 = i0 * 3, a1 = i1 * 3, a2 = i2 * 3;
        var ux = P[a1] - P[a0], uy = P[a1 + 1] - P[a0 + 1], uz = P[a1 + 2] - P[a0 + 2], vx = P[a2] - P[a0], vy = P[a2 + 1] - P[a0 + 1], vz = P[a2 + 2] - P[a0 + 2];
        var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, cl = sqrt(cx * cx + cy * cy + cz * cz);
        if (cl < 1e-10) return 1;
        return (cx * (Nn[a0] + Nn[a1] + Nn[a2]) + cy * (Nn[a0 + 1] + Nn[a1 + 1] + Nn[a2 + 1]) + cz * (Nn[a0 + 2] + Nn[a1 + 2] + Nn[a2 + 2])) / cl;
      }
      for (var t = 0; t + 5 < ni; t += 6) {
        var i0 = IX[t], i1 = IX[t + 1], i2 = IX[t + 2], j0 = IX[t + 3], j1 = IX[t + 4], j2 = IX[t + 5];
        // the first triangle as (w1, u, v) with u-v the shared diagonal; w2 is the other triangle's third corner
        var in0 = i0 === j0 || i0 === j1 || i0 === j2, in1 = i1 === j0 || i1 === j1 || i1 === j2, in2 = i2 === j0 || i2 === j1 || i2 === j2;
        if ((in0 ? 1 : 0) + (in1 ? 1 : 0) + (in2 ? 1 : 0) !== 2) continue;
        var w1 = !in0 ? i0 : !in1 ? i1 : i2, u = !in0 ? i1 : !in1 ? i2 : i0, v = !in0 ? i2 : !in1 ? i0 : i1;
        var w2 = j0 !== u && j0 !== v ? j0 : j1 !== u && j1 !== v ? j1 : j2;
        if (w2 === w1) continue;
        var fa = FL[w1] ? 1 : 0, fb = FL[u] ? 1 : 0, fc = FL[w2] ? 1 : 0, fd = FL[v] ? 1 : 0, nf = fa + fb + fc + fd, want = 0;
        if (nf === 3) want = (!fb || !fd) ? 1 : 2;
        else if (nf === 2) want = fb && fd ? 1 : fa && fc ? 2 : 0;
        // one snapped corner (where an edge steps from one row of cells to the next): the split passes it by, or the
        // edge's bevel would reach out to the far corner as a thorn
        else if (nf === 1) want = fb || fd ? 2 : 1;
        // 1: along u-v (as it is), 2: along w1-w2
        var ok1 = facing(w1, u, v) >= 0 && facing(w2, v, u) >= 0, ok2 = -1;
        if (want === 2 || !ok1) ok2 = facing(w1, u, w2) >= 0 && facing(w1, w2, v) >= 0 ? 1 : 0;
        var use2 = want === 2 ? (ok2 === 1 || !ok1) : want === 1 ? (!ok1 && ok2 === 1) : (!ok1 && ok2 === 1);
        if (use2) { IX[t] = w1; IX[t + 1] = u; IX[t + 2] = w2; IX[t + 3] = w1; IX[t + 4] = w2; IX[t + 5] = v; }
      }
    }
    // Snapped vertices that ended at one place (cells that took the same stretch of an edge, or the same corner) become
    // one, and the triangles that close up between them are dropped.
    function weld() {
      var rep = null, t, c, a, b2, tol2 = 0.06 * h * 0.06 * h;
      function find(v) { while (rep[v] !== v) { rep[v] = rep[rep[v]]; v = rep[v]; } return v; }
      for (t = 0; t < ni; t += 3) for (c = 0; c < 3; c++) {
        a = IX[t + c]; b2 = IX[t + (c + 1) % 3];
        if (a > b2 || !FL[a] || !FL[b2]) continue;
        var dx = P[a * 3] - P[b2 * 3], dy = P[a * 3 + 1] - P[b2 * 3 + 1], dz = P[a * 3 + 2] - P[b2 * 3 + 2];
        if (dx * dx + dy * dy + dz * dz >= tol2) continue;
        if (!rep) { rep = new Int32Array(cnt); for (var i = 0; i < cnt; i++) rep[i] = i; }
        var ra = find(a), rb = find(b2);
        if (ra === rb) continue;
        // a corner stays where it is
        if ((FL[rb] & 3) === 2 && (FL[ra] & 3) !== 2) rep[ra] = rb; else rep[rb] = ra;
      }
      if (!rep) return;
      var w = 0;
      for (t = 0; t < ni; t += 3) {
        a = find(IX[t]); b2 = find(IX[t + 1]); c = find(IX[t + 2]);
        if (a === b2 || b2 === c || a === c) continue;
        IX[w++] = a; IX[w++] = b2; IX[w++] = c;
      }
      ni = w;
    }
    // Beside every snapped edge the first row of face vertices is slid to one distance from the edge (0.5 h unless
    // opt.bevel says otherwise). The vertex normals turn across that strip, so the edge reads as a narrow, even bevel
    // instead of one whose width follows the grid; wear and dust bands along the edge come out even for the same reason.
    function evenRing() {
      var W = (opt.bevel === undefined ? 0.5 : opt.bevel) * h, nT = ni / 3, t, c, k, a, b2, r;
      if (!(W > 0)) return;
      // edges of the mesh that run along a fold: both ends snapped, and the two triangles on it face different ways
      var CN = new Int32Array(cnt * 4), CC = new Uint8Array(cnt), em = new Map(), tn = [0, 0, 0];
      function triN(q) {
        var i0 = IX[q * 3] * 3, i1 = IX[q * 3 + 1] * 3, i2 = IX[q * 3 + 2] * 3;
        var ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2];
        var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, cl = sqrt(cx * cx + cy * cy + cz * cz);
        if (cl < 1e-12) { tn[0] = tn[1] = tn[2] = 0; return 0; }
        tn[0] = cx / cl; tn[1] = cy / cl; tn[2] = cz / cl; return cl;
      }
      function link(u, v) { for (var q = 0; q < CC[u]; q++) if (CN[u * 4 + q] === v) return; if (CC[u] < 4) CN[u * 4 + CC[u]++] = v; }
      var any = false;
      for (t = 0; t < nT; t++) {
        var j0 = IX[t * 3], j1 = IX[t * 3 + 1], j2 = IX[t * 3 + 2], nf = (FL[j0] ? 1 : 0) + (FL[j1] ? 1 : 0) + (FL[j2] ? 1 : 0);
        if (nf < 2) continue;
        for (c = 0; c < 3; c++) {
          a = c === 0 ? j0 : c === 1 ? j1 : j2; b2 = c === 0 ? j1 : c === 1 ? j2 : j0;
          if (!FL[a] || !FL[b2]) continue;
          var key = a < b2 ? a * cnt + b2 : b2 * cnt + a, pv = em.get(key);
          if (pv === undefined) { em.set(key, t); continue; }
          if (pv < 0) continue;
          em.set(key, -1);
          if (!triN(pv)) continue;
          var ox2 = tn[0], oy2 = tn[1], oz2 = tn[2];
          if (!triN(t)) continue;
          if (ox2 * tn[0] + oy2 * tn[1] + oz2 * tn[2] < 0.97) { link(a, b2); link(b2, a); any = true; }
        }
      }
      em = null;
      if (!any) return;
      // nearest point of the fold lines for each face vertex that shares a triangle with a snapped one
      var D2 = new Float32Array(cnt).fill(1e9), CP = new Float32Array(cnt * 3), E2 = new Float32Array(cnt).fill(1e9), CQ = new Float32Array(cnt * 3), qd = 0, qx2 = 0, qy2 = 0, qz2 = 0;
      function segPt(rx, ry, rz, u, v) {
        var ax2 = P[u * 3], ay2 = P[u * 3 + 1], az2 = P[u * 3 + 2], dx = P[v * 3] - ax2, dy = P[v * 3 + 1] - ay2, dz = P[v * 3 + 2] - az2;
        var dl = dx * dx + dy * dy + dz * dz, s2 = dl > 1e-18 ? ((rx - ax2) * dx + (ry - ay2) * dy + (rz - az2) * dz) / dl : 0;
        s2 = s2 < 0 ? 0 : s2 > 1 ? 1 : s2;
        qx2 = ax2 + dx * s2; qy2 = ay2 + dy * s2; qz2 = az2 + dz * s2;
        qd = (rx - qx2) * (rx - qx2) + (ry - qy2) * (ry - qy2) + (rz - qz2) * (rz - qz2);
      }
      for (var pass = 0; pass < 2; pass++) for (t = 0; t < nT; t++) {
        var m0 = IX[t * 3], m1 = IX[t * 3 + 1], m2 = IX[t * 3 + 2], f0 = FL[m0], f1 = FL[m1], f2b = FL[m2];
        if ((!f0 && !f1 && !f2b) || (f0 && f1 && f2b)) continue;
        for (c = 0; c < 3; c++) {
          r = c === 0 ? m0 : c === 1 ? m1 : m2;
          if (FL[r]) continue;
          var rx = P[r * 3], ry = P[r * 3 + 1], rz = P[r * 3 + 2];
          for (k = 0; k < 3; k++) {
            a = k === 0 ? m0 : k === 1 ? m1 : m2;
            if (!FL[a]) continue;
            for (var e = -1; e < CC[a]; e++) {
              segPt(rx, ry, rz, a, e < 0 ? a : CN[a * 4 + e]);
              if (pass === 0) { if (qd < D2[r]) { D2[r] = qd; CP[r * 3] = qx2; CP[r * 3 + 1] = qy2; CP[r * 3 + 2] = qz2; } }
              // second pass: the nearest fold on the far side, for a vertex that sits between two folds
              else if (qd < E2[r] && (qx2 - rx) * (CP[r * 3] - rx) + (qy2 - ry) * (CP[r * 3 + 1] - ry) + (qz2 - rz) * (CP[r * 3 + 2] - rz) < 0) { E2[r] = qd; CQ[r * 3] = qx2; CQ[r * 3 + 1] = qy2; CQ[r * 3 + 2] = qz2; }
            }
          }
        }
      }
      // triangles round each vertex, to see that none turns over when its vertex moves
      var off = new Int32Array(cnt + 1), TL = new Int32Array(ni);
      for (t = 0; t < ni; t++) off[IX[t] + 1]++;
      for (r = 0; r < cnt; r++) off[r + 1] += off[r];
      var fill = new Int32Array(cnt);
      for (t = 0; t < ni; t++) { var vv = IX[t]; TL[off[vv] + fill[vv]++] = (t / 3) | 0; }
      // how badly a vertex's triangles face against the normals at their corners (0 when none does)
      function turned(v) {
        var nb = 0, dn;
        for (var q = off[v]; q < off[v + 1]; q++) {
          var tq = TL[q];
          if (!triN(tq)) continue;
          var w0 = IX[tq * 3] * 3, w1 = IX[tq * 3 + 1] * 3, w2 = IX[tq * 3 + 2] * 3;
          var sx2 = Nn[w0] + Nn[w1] + Nn[w2], sy2 = Nn[w0 + 1] + Nn[w1 + 1] + Nn[w2 + 1], sz2 = Nn[w0 + 2] + Nn[w1 + 2] + Nn[w2 + 2], sl = sqrt(sx2 * sx2 + sy2 * sy2 + sz2 * sz2) || 1;
          dn = (tn[0] * sx2 + tn[1] * sy2 + tn[2] * sz2) / sl;
          if (dn < 0.3) nb += 0.3 - dn + (dn < 0 ? 1 : 0);
        }
        return nb;
      }
      for (r = 0; r < cnt; r++) {
        if (D2[r] > 1e8) continue;
        var d = sqrt(D2[r]), px0 = P[r * 3], py0 = P[r * 3 + 1], pz0 = P[r * 3 + 2], nx0 = Nn[r * 3], ny0 = Nn[r * 3 + 1], nz0 = Nn[r * 3 + 2];
        if (d < 1e-3 * h) continue;
        var cxp = CP[r * 3], cyp = CP[r * 3 + 1], czp = CP[r * 3 + 2], want = W;
        // between two folds less than two strips apart, the vertex takes the middle
        if (E2[r] < 1e8) { var d2b = sqrt(E2[r]); if (d + d2b < 2.2 * W) want = 0.5 * (d + d2b); }
        if (abs(d - want) < 0.03 * h) continue;
        var sc2 = want / d, tx2 = cxp + (px0 - cxp) * sc2, ty2 = cyp + (py0 - cyp) * sc2, tz2 = czp + (pz0 - czp) * sc2;
        if (!LN[r]) {
          // a curved face: back onto the surface, with the normal it has there
          grad(tx2, ty2, tz2);
          var sp2 = clamp(gd, -0.3 * h, 0.3 * h); tx2 -= gx * sp2; ty2 -= gy * sp2; tz2 -= gz * sp2;
        }
        var bad0 = turned(r);
        P[r * 3] = tx2; P[r * 3 + 1] = ty2; P[r * 3 + 2] = tz2;
        if (!LN[r]) { Nn[r * 3] = gx; Nn[r * 3 + 1] = gy; Nn[r * 3 + 2] = gz; }
        if (turned(r) > bad0 + 1e-9) { P[r * 3] = px0; P[r * 3 + 1] = py0; P[r * 3 + 2] = pz0; Nn[r * 3] = nx0; Nn[r * 3 + 1] = ny0; Nn[r * 3 + 2] = nz0; }
      }
      // Last, a triangle that still faces backwards (a cell whose faces could not be read leaves its vertex between
      // them) is undone by easing its unsnapped corners to the middle of their neighbours, back on the surface.
      for (var rnd2 = 0; rnd2 < 3; rnd2++) {
        var nbad = 0;
        for (t = 0; t < nT; t++) {
          if (!triN(t)) continue;
          var u0 = IX[t * 3], u1 = IX[t * 3 + 1], u2 = IX[t * 3 + 2];
          if (tn[0] * (Nn[u0 * 3] + Nn[u1 * 3] + Nn[u2 * 3]) + tn[1] * (Nn[u0 * 3 + 1] + Nn[u1 * 3 + 1] + Nn[u2 * 3 + 1]) + tn[2] * (Nn[u0 * 3 + 2] + Nn[u1 * 3 + 2] + Nn[u2 * 3 + 2]) >= 0) continue;
          nbad++;
          for (c = 0; c < 3; c++) {
            r = c === 0 ? u0 : c === 1 ? u1 : u2;
            if (FL[r]) continue;
            var ax3 = 0, ay3 = 0, az3 = 0, an = 0;
            for (k = off[r]; k < off[r + 1]; k++) for (var c4 = 0; c4 < 3; c4++) { a = IX[TL[k] * 3 + c4]; if (a !== r) { ax3 += P[a * 3]; ay3 += P[a * 3 + 1]; az3 += P[a * 3 + 2]; an++; } }
            if (!an) continue;
            ax3 /= an; ay3 /= an; az3 /= an;
            grad(ax3, ay3, az3);
            var sp3 = clamp(gd, -0.5 * h, 0.5 * h); ax3 -= gx * sp3; ay3 -= gy * sp3; az3 -= gz * sp3;
            var qx0 = P[r * 3], qy0 = P[r * 3 + 1], qz0 = P[r * 3 + 2], mx0 = Nn[r * 3], my0 = Nn[r * 3 + 1], mz0 = Nn[r * 3 + 2], bad1 = turned(r);
            P[r * 3] = ax3; P[r * 3 + 1] = ay3; P[r * 3 + 2] = az3; Nn[r * 3] = gx; Nn[r * 3 + 1] = gy; Nn[r * 3 + 2] = gz;
            if (turned(r) >= bad1) { P[r * 3] = qx0; P[r * 3 + 1] = qy0; P[r * 3 + 2] = qz0; Nn[r * 3] = mx0; Nn[r * 3 + 1] = my0; Nn[r * 3 + 2] = mz0; }
          }
        }
        if (!nbad) break;
      }
    }
    slice(0, F0);
    for (var z = 0; z < nz - 1; z++) {
      slice(z + 1, F1);
      Vc.fill(-1);
      // vertices of cell layer z
      var KZ = min((z / B) | 0, bz - 1);
      for (var y = 0; y < ny - 1; y++) for (var kc = 0, bo = (KZ * by + min((y / B) | 0, by - 1)) * bx; kc < bx; kc++) if (BS[bo + kc] === 0) for (var x = kc * B, xe = min(x + B, nx - 1); x < xe; x++) {
        var o = y * nx + x, mask = 0;
        cv[0] = F0[o]; cv[1] = F0[o + 1]; cv[2] = F0[o + nx]; cv[3] = F0[o + nx + 1];
        cv[4] = F1[o]; cv[5] = F1[o + 1]; cv[6] = F1[o + nx]; cv[7] = F1[o + nx + 1];
        for (var c3 = 0; c3 < 8; c3++) if (cv[c3] < 0) mask |= 1 << c3;
        if (mask === 0 || mask === 255) continue;
        var sx = 0, sy = 0, sz = 0, ne = 0;
        for (var e2 = 0; e2 < 12; e2++) {
          var ea = EA[e2], eb = EB[e2], va = cv[ea], vb = cv[eb];
          if ((va < 0) === (vb < 0)) continue;
          var t = abs(va) > 1e8 || abs(vb) > 1e8 ? 0.5 : va / (va - vb);
          var lx = CX[ea] + (CX[eb] - CX[ea]) * t, ly = CY[ea] + (CY[eb] - CY[ea]) * t, lz = CZ[ea] + (CZ[eb] - CZ[ea]) * t;
          cxs[ne * 3] = lx; cxs[ne * 3 + 1] = ly; cxs[ne * 3 + 2] = lz; ced[ne] = e2;
          sx += lx; sy += ly; sz += lz; ne++;
        }
        var ox = X0 + (x + sx / ne) * h, oy = Y0 + (y + sy / ne) * h, oz = Z0 + (z + sz / ne) * h, px = ox, py = oy, pz = oz;
        // where the field is linear across the cell (a flat face), its corners already give the gradient
        var q1 = cv[0] + cv[7], q2 = cv[1] + cv[6], q3 = cv[2] + cv[5], q4 = cv[3] + cv[4];
        var qlo = min(q1, q2, q3, q4), qhi = max(q1, q2, q3, q4), lin = qhi - qlo < h * 0.004 && abs(qhi) < 8 * h, feat = 0;
        if (lin) {
          gx = cv[1] + cv[3] + cv[5] + cv[7] - cv[0] - cv[2] - cv[4] - cv[6]; gy = cv[2] + cv[3] + cv[6] + cv[7] - cv[0] - cv[1] - cv[4] - cv[5];
          gz = cv[4] + cv[5] + cv[6] + cv[7] - cv[0] - cv[1] - cv[2] - cv[3];
          var gq = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9; gx /= gq; gy /= gq; gz /= gq;
        }
        else {
          for (var it = 0; it <= iters; it++) {
            grad(px, py, pz);
            if (it === iters) break;
            var stp = clamp(gd, -h * 0.75, h * 0.75);
            px -= gx * stp; py -= gy * stp; pz -= gz * stp;
          }
          if (FEAT) {
            // face A is the one the vertex was moved onto; a crossing that lies off its plane belongs to another face
            var n0x = gx, n0y = gy, n0z = gz, spx = px, spy = py, spz = pz, gd0 = gd;
            var sa = clamp(gd, -h * 0.5, h * 0.5), pax = px - gx * sa, pay = py - gy * sa, paz = pz - gz * sa;
            var bst = 0, bj = -1, jj, dv, qx, qy, qz;
            for (jj = 0; jj < ne; jj++) {
              dv = abs((X0 + (x + cxs[jj * 3]) * h - pax) * n0x + (Y0 + (y + cxs[jj * 3 + 1]) * h - pay) * n0y + (Z0 + (z + cxs[jj * 3 + 2]) * h - paz) * n0z);
              if (dv > bst) { bst = dv; bj = jj; }
            }
            if (bst > DEV) {
              var qbx = X0 + (x + cxs[bj * 3]) * h, qby = Y0 + (y + cxs[bj * 3 + 1]) * h, qbz = Z0 + (z + cxs[bj * 3 + 2]) * h;
              // A plain round needs none of the fold handling. The four samples of a gradient straddle a fold when
              // taken within a third of a cell of it, and then give neither face; their mean against the field's own
              // value tells (they agree where the field is smooth). Both gradients clean and the two tangent planes
              // meeting well outside the surface: a round the mesh can show, left as it is.
              var fA = f(spx, spy, spz), skip = false;
              if (abs(gd0 - fA) < 0.03 * h) {
                grad(qbx, qby, qbz);
                var fB = f(qbx, qby, qbz), okB = true;
                if (abs(fB) > 0.03 * h) {
                  // the crossing was placed as if the field ran straight along its edge; it does not there, so it is
                  // found properly, and has to lie off the vertex's plane still to count
                  refine1(bj);
                  qbx = cw[bj * 3]; qby = cw[bj * 3 + 1]; qbz = cw[bj * 3 + 2];
                  okB = abs((qbx - pax) * n0x + (qby - pay) * n0y + (qbz - paz) * n0z) > DEV;
                  if (okB) { grad(qbx, qby, qbz); fB = f(qbx, qby, qbz); }
                }
                if (okB && abs(gd - fB) < 0.03 * h) {
                  var cl0 = n0x * gx + n0y * gy + n0z * gz;
                  if (cl0 >= 0.94 || cl0 <= -0.985) skip = true;
                  else {
                    var u0 = clamp(fA, -h * 0.5, h * 0.5), u1 = clamp(fB, -h * 0.5, h * 0.5);
                    var l3 = (ox - spx + n0x * u0) * n0x + (oy - spy + n0y * u0) * n0y + (oz - spz + n0z * u0) * n0z;
                    var l4 = (ox - qbx + gx * u1) * gx + (oy - qby + gy * u1) * gy + (oz - qbz + gz * u1) * gz, ld = 1 - cl0 * cl0;
                    var l5 = (l4 * cl0 - l3) / ld, l6 = (l3 * cl0 - l4) / ld, lc = sqrt((1 + cl0) * 0.5);
                    if (abs(f(ox + l5 * n0x + l6 * gx, oy + l5 * n0y + l6 * gy, oz + l5 * n0z + l6 * gz)) * lc >= h * (1 - lc)) skip = true;
                  }
                }
              }
              if (skip) { gx = n0x; gy = n0y; gz = n0z; }
              else {
                feat = fold();
                var gn = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9; gx /= gn; gy /= gn; gz /= gn;
              }
            }
          }
        }
        if (!feat) {
          var mvx = px - ox, mvy = py - oy, mvz = pz - oz, ml = sqrt(mvx * mvx + mvy * mvy + mvz * mvz);
          if (ml > h * 0.9) { var sc = h * 0.9 / ml; px = ox + mvx * sc; py = oy + mvy * sc; pz = oz + mvz * sc; }
        }
        if (!feat && TELL.size) {
          var tl = TELL.get((z * ny + y) * nx + x);
          if (tl) { px = tl[0]; py = tl[1]; pz = tl[2]; gx = tl[3]; gy = tl[4]; gz = tl[5]; feat = tl[6]; PLC.set(cnt, tl.slice(7)); CELLV.set((z * ny + y) * nx + x, cnt); }
        }
        if (cnt >= cap) grow();
        P[cnt * 3] = px; P[cnt * 3 + 1] = py; P[cnt * 3 + 2] = pz;
        Nn[cnt * 3] = gx; Nn[cnt * 3 + 1] = gy; Nn[cnt * 3 + 2] = gz; FL[cnt] = feat; LN[cnt] = lin ? 1 : 0;
        Vc[o] = cnt++;
      }
      // faces for edges lying in grid slice z (x and y edges): cells of layers z-1 (Vp) and z (Vc)
      if (z > 0) for (var y2 = 0; y2 < ny - 1; y2++) for (var kd = 0, bo2 = (KZ * by + min((y2 / B) | 0, by - 1)) * bx; kd < bx; kd++) if (BS[bo2 + kd] === 0) for (var x2 = kd * B, xe2 = min(x2 + B, nx - 1); x2 < xe2; x2++) {
        var o2 = y2 * nx + x2, s0 = F0[o2] < 0;
        if (y2 > 0 && s0 !== (F0[o2 + 1] < 0)) quad(Vp[o2 - nx], Vp[o2], Vc[o2], Vc[o2 - nx], !s0);
        if (x2 > 0 && s0 !== (F0[o2 + nx] < 0)) quad(Vp[o2 - 1], Vc[o2 - 1], Vc[o2], Vp[o2], !s0);
      }
      // faces for z edges between slices z and z+1: cells of layer z
      for (var y3 = 1; y3 < ny - 1; y3++) for (var kf = 0, bo3 = (KZ * by + min((y3 / B) | 0, by - 1)) * bx; kf < bx; kf++) if (BS[bo3 + kf] === 0) for (var x3 = max(kf * B, 1), xe3 = min(kf * B + B, nx - 1); x3 < xe3; x3++) {
        var o3 = y3 * nx + x3, c0 = F0[o3] < 0;
        if (c0 === (F1[o3] < 0)) continue;
        quad(Vc[o3 - nx - 1], Vc[o3 - nx], Vc[o3], Vc[o3 - 1], !c0);
      }
      var tF = F0; F0 = F1; F1 = tF;
      var tV = Vp; Vp = Vc; Vc = tV;
    }
    if (FEAT && cnt) {
      if (DF.length) retry();
      // a vertex put at the place of a cell that sets its own stretch takes that cell's vertex exactly
      for (var fo = 0; fo < FOL.length; fo += 2) {
        var fv2 = FOL[fo], fu = CELLV.get(FOL[fo + 1]);
        if (fu === undefined || fu === fv2 || !FL[fu] || !FL[fv2]) continue;
        var fdx = P[fu * 3] - P[fv2 * 3], fdy = P[fu * 3 + 1] - P[fv2 * 3 + 1], fdz = P[fu * 3 + 2] - P[fv2 * 3 + 2];
        if (fdx * fdx + fdy * fdy + fdz * fdz > 0.25 * h * h) continue;
        P[fv2 * 3] = P[fu * 3]; P[fv2 * 3 + 1] = P[fu * 3 + 1]; P[fv2 * 3 + 2] = P[fu * 3 + 2];
        Nn[fv2 * 3] = Nn[fu * 3]; Nn[fv2 * 3 + 1] = Nn[fu * 3 + 1]; Nn[fv2 * 3 + 2] = Nn[fu * 3 + 2]; FL[fv2] = FL[fu];
      }
      resplit();
      weld();
      evenRing();
    }
    return { pos: P.subarray(0, cnt * 3), nor: Nn.subarray(0, cnt * 3), idx: IX.subarray(0, ni), verts: cnt, tris: ni / 3, fl: FEAT ? FL.subarray(0, cnt) : null };
  }
  return {
    box: box, capsule: capsule, cyl: cyl, ellipsoid: ellipsoid, torusZ: torusZ, path: path, fillet: fillet, shape: shape,
    extrude: extrude, bake2: bake2, extrudeY: extrudeY, revolveX: revolveX, union: union, blend: blend, sub: sub, inter: inter, plane: plane,
    rotZ: rotZ, move: move, displace: displace, mesh: mesh, smin: smin, smax: smax, clamp: clamp
  };
})();
