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
    var cap = 1 << 14, P = new Float32Array(cap * 3), Nn = new Float32Array(cap * 3), cnt = 0;
    var icap = 1 << 15, IX = new Uint32Array(icap), ni = 0;
    var ep = h * 0.2, iters = opt.iters === undefined ? 0 : opt.iters, cv = new Float64Array(8);
    var CX = [0, 1, 0, 1, 0, 1, 0, 1], CY = [0, 0, 1, 1, 0, 0, 1, 1], CZ = [0, 0, 0, 0, 1, 1, 1, 1];
    var EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
    function grow() {
      cap *= 2; var p2 = new Float32Array(cap * 3); p2.set(P); P = p2; var n2 = new Float32Array(cap * 3); n2.set(Nn); Nn = n2;
    }
    function tri(a, b2, c2) {
      if (ni + 3 > icap) { icap *= 2; var x2 = new Uint32Array(icap); x2.set(IX); IX = x2; }
      IX[ni++] = a; IX[ni++] = b2; IX[ni++] = c2;
    }
    function quad(a, b2, c2, d, flip) {
      if (a < 0 || b2 < 0 || c2 < 0 || d < 0) return;
      if (flip) { tri(a, c2, b2); tri(a, d, c2); } else { tri(a, b2, c2); tri(a, c2, d); }
    }
    // tetrahedral gradient: 4 samples give both the gradient and a distance estimate
    var gx = 0, gy = 0, gz = 0, gd = 0;
    function grad(px, py, pz) {
      var a1 = f(px + ep, py - ep, pz - ep), a2 = f(px - ep, py - ep, pz + ep), a3 = f(px - ep, py + ep, pz - ep), a4 = f(px + ep, py + ep, pz + ep);
      gx = a1 - a2 - a3 + a4; gy = -a1 - a2 + a3 + a4; gz = -a1 + a2 - a3 + a4; gd = (a1 + a2 + a3 + a4) * 0.25;
      var gl = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9; gx /= gl; gy /= gl; gz /= gl;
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
          sx += CX[ea] + (CX[eb] - CX[ea]) * t; sy += CY[ea] + (CY[eb] - CY[ea]) * t; sz += CZ[ea] + (CZ[eb] - CZ[ea]) * t; ne++;
        }
        var ox = X0 + (x + sx / ne) * h, oy = Y0 + (y + sy / ne) * h, oz = Z0 + (z + sz / ne) * h, px = ox, py = oy, pz = oz;
        // where the field is linear across the cell (a flat face), its corners already give the gradient
        var q1 = cv[0] + cv[7], q2 = cv[1] + cv[6], q3 = cv[2] + cv[5], q4 = cv[3] + cv[4];
        var qlo = min(q1, q2, q3, q4), qhi = max(q1, q2, q3, q4), lin = iters === 0 && qhi - qlo < h * 0.004 && abs(qhi) < 8 * h;
        if (lin) {
          gx = cv[1] + cv[3] + cv[5] + cv[7] - cv[0] - cv[2] - cv[4] - cv[6]; gy = cv[2] + cv[3] + cv[6] + cv[7] - cv[0] - cv[1] - cv[4] - cv[5];
          gz = cv[4] + cv[5] + cv[6] + cv[7] - cv[0] - cv[1] - cv[2] - cv[3];
          var gq = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9; gx /= gq; gy /= gq; gz /= gq;
        }
        else for (var it = 0; it <= iters; it++) {
          grad(px, py, pz);
          if (it === iters) break;
          var stp = clamp(gd, -h * 0.75, h * 0.75);
          px -= gx * stp; py -= gy * stp; pz -= gz * stp;
        }
        var mvx = px - ox, mvy = py - oy, mvz = pz - oz, ml = sqrt(mvx * mvx + mvy * mvy + mvz * mvz);
        if (ml > h * 0.9) { var sc = h * 0.9 / ml; px = ox + mvx * sc; py = oy + mvy * sc; pz = oz + mvz * sc; }
        if (cnt >= cap) grow();
        P[cnt * 3] = px; P[cnt * 3 + 1] = py; P[cnt * 3 + 2] = pz;
        Nn[cnt * 3] = gx; Nn[cnt * 3 + 1] = gy; Nn[cnt * 3 + 2] = gz;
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
    return { pos: P.subarray(0, cnt * 3), nor: Nn.subarray(0, cnt * 3), idx: IX.subarray(0, ni), verts: cnt, tris: ni / 3 };
  }
  return {
    box: box, capsule: capsule, cyl: cyl, ellipsoid: ellipsoid, torusZ: torusZ, path: path, fillet: fillet, shape: shape,
    extrude: extrude, bake2: bake2, extrudeY: extrudeY, revolveX: revolveX, union: union, blend: blend, sub: sub, inter: inter, plane: plane,
    rotZ: rotZ, move: move, displace: displace, mesh: mesh, smin: smin, smax: smax, clamp: clamp
  };
})();
