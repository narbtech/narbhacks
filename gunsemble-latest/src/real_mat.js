// Gunsemble realism pass (2026-12-06), finishes: wood with growth rings, figure streaks and open pores in
// place of plain stripes. Same tile sizes and texture slots as before, so nothing else changes.
// fast tileable value noise: same lattice values (same seed stream) as Rc, sampled for 0 <= x < t, 0 <= y < e
function gsxVN(t, e, seed) {
  var n = sse(seed), a = new Float32Array(t * e);
  for (var o = 0; o < a.length; o++) a[o] = n();
  return function (x, y) {
    var l = x | 0, c = y | 0;
    var u = x - l, d = y - c;
    if (l >= t) l -= t; if (c >= e) c -= e;
    var l1 = l + 1 === t ? 0 : l + 1, r0 = c * t, r1 = (c + 1 === e ? 0 : c + 1) * t;
    var f = u * u * (3 - 2 * u), h = d * d * (3 - 2 * d);
    var m = a[r0 + l], y1 = a[r0 + l1], w = a[r1 + l], b = a[r1 + l1];
    return m + (y1 - m) * f + (w - m) * h + (m - y1 - w + b) * f * h;
  };
}
function gsxFbmA(fu, fv, oct, seed, gain) {
  var ns = [], fx = [], fy = [], ws = [], tot = 0, w = 1;
  for (var k = 0; k < oct; k++) { var m = Math.pow(2, k); ns.push(gsxVN(fu * m, fv * m, seed + k * 37)); fx.push(fu * m); fy.push(fv * m); ws.push(w); tot += w; w *= gain; }
  return function (u, v) { var s = 0; for (var k = 0; k < ns.length; k++) s += ns[k](u * fx[k], v * fy[k]) * ws[k]; return s / tot; };
}
var gsxSrgbLut = null;
function gsxWood(kind) {
  var walnut = kind !== "birch";
  var S = 1024, sd = walnut ? 200 : 300;
  try { var q = ue.getState().quality; if (q === "lite" || q === "balanced") S = 512; } catch (e) {}
  var sm = function (a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  var warp = gsxFbmA(2, 5, 3, sd + 1, 0.5), warp2 = gsxFbmA(6, 14, 2, sd + 2, 0.5);
  var figure = gsxFbmA(2, 6, 4, sd + 3, 0.55), streak = gsxFbmA(3, 26, 3, sd + 4, 0.6);
  var fine = gsxVN(24, 360, sd + 5), pore = gsxVN(150, 1000, sd + 6), pore2 = gsxVN(70, 640, sd + 7), blot = gsxFbmA(3, 4, 3, sd + 8, 0.5);
  var rings = walnut ? 26 : 34;
  // the smooth fields (ring warp, figure, streaks) vary slowly: sample them on a coarse periodic grid
  var LU = 128, LV = 512, N = LU * LV, W = new Float32Array(N), D0 = new Float32Array(N), ST = new Float32Array(N);
  for (var j = 0; j < LV; j++) for (var i = 0; i < LU; i++) {
    var u = i / LU, v = j / LV, k = j * LU + i, F = figure(u, v), b = blot(u, v), s = streak(u, v);
    W[k] = 3.2 * (warp(u, v) - 0.5) + 0.9 * (warp2(u, v) - 0.5);
    D0[k] = walnut ? 0.72 + 0.55 * (F - 0.5) + 0.22 * (b - 0.5) : 0.86 + 0.3 * (F - 0.5) + 0.12 * (b - 0.5);
    ST[k] = walnut ? 0.3 * sm(0.55, 0.8, s) : 0.12 * sm(0.58, 0.82, s);
  }
  if (!gsxSrgbLut) { gsxSrgbLut = new Uint8Array(4097); for (var q2 = 0; q2 <= 4096; q2++) { var x = q2 / 4096; gsxSrgbLut[q2] = Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); } }
  var L = gsxSrgbLut, kG = walnut ? 0.18 : 0.12, kB = walnut ? 0.4 : 0.3, late0 = walnut ? 0.2 : 0.12, fineK = walnut ? 0.025 : 0.018;
  return lse(S, function (a) {
    for (var iy = 0; iy < S; iy++) {
      var v = iy / S, gy = v * LV, y0 = gy | 0, ty = gy - y0, ya = y0 * LU, yb = (y0 + 1 === LV ? 0 : y0 + 1) * LU;
      for (var ix = 0; ix < S; ix++) {
        var u = ix / S, gx = u * LU, x0 = gx | 0, tx = gx - x0, x1 = x0 + 1 === LU ? 0 : x0 + 1;
        var w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        var p = ya + x0, p1 = ya + x1, p2 = yb + x0, p3 = yb + x1;
        var Wv = W[p] * w00 + W[p1] * w10 + W[p2] * w01 + W[p3] * w11;
        var d = D0[p] * w00 + D0[p1] * w10 + D0[p2] * w01 + D0[p3] * w11;
        var st = ST[p] * w00 + ST[p1] * w10 + ST[p2] * w01 + ST[p3] * w11;
        var r = v * rings + Wv, f = r - Math.floor(r);
        var late = sm(0.45, 0.85, f) * (1 - sm(0.88, 1, f));
        d -= late0 * late + st + fineK * fine(u * 24, v * 360);
        if (walnut) d -= 0.12 * sm(0.78, 0.93, pore(u * 150, v * 1000)) + 0.08 * sm(0.82, 0.95, pore2(u * 70, v * 640));
        else d -= 0.05 * sm(0.85, 0.96, pore(u * 150, v * 1000));
        d = d < 0.14 ? 0.14 : d > 1 ? 1 : d;
        var kk = 1 - d, o = (iy * S + ix) * 4;
        a[o] = L[(d * 4096 + 0.5) | 0]; a[o + 1] = L[(d * (1 - kG * kk) * 4096 + 0.5) | 0]; a[o + 2] = L[(d * (1 - kB * kk) * 4096 + 0.5) | 0]; a[o + 3] = 255;
      }
    }
  }, !0);
}

// Laminated stock (AKM, laminate hunting stocks): thin birch plies glued with dark resin. Where the shaped
// surface cuts through the plies you see meandering contour bands, each ply a slightly different tone, with a
// thin dark glue line between them and faint birch grain inside. Same 300 x 150 mm tile as before.
function gsxLaminate() {
  var S = 1024;
  try { var qq = ue.getState().quality; if (qq === "lite" || qq === "balanced") S = 512; } catch (e) {}
  var sm = function (a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  var warpA = gsxFbmA(2, 3, 3, 401, 0.5), warpB = gsxFbmA(5, 8, 2, 402, 0.5), tone = gsxFbmA(3, 4, 3, 403, 0.5);
  var grain = gsxVN(16, 420, 404), streak = gsxFbmA(4, 40, 2, 406, 0.6);
  var K = 26, LU = 128, LV = 512, W = new Float32Array(LU * LV), T = new Float32Array(LU * LV), ST = new Float32Array(LU * LV);
  for (var j = 0; j < LV; j++) for (var i = 0; i < LU; i++) {
    var u = i / LU, v = j / LV, k = j * LU + i;
    W[k] = 5.5 * (warpA(u, v) - 0.5) + 1.4 * (warpB(u, v) - 0.5);
    T[k] = 0.1 * (tone(u, v) - 0.5);
    ST[k] = 0.06 * sm(0.55, 0.85, streak(u, v));
  }
  var hash = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  if (!gsxSrgbLut) { gsxSrgbLut = new Uint8Array(4097); for (var q2 = 0; q2 <= 4096; q2++) { var x = q2 / 4096; gsxSrgbLut[q2] = Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); } }
  var L = gsxSrgbLut;
  return lse(S, function (a) {
    for (var iy = 0; iy < S; iy++) {
      var v = iy / S, gy = v * LV, y0 = gy | 0, ty = gy - y0, ya = y0 * LU, yb = (y0 + 1 === LV ? 0 : y0 + 1) * LU;
      for (var ix = 0; ix < S; ix++) {
        var u = ix / S, gx = u * LU, x0 = gx | 0, tx = gx - x0, x1 = x0 + 1 === LU ? 0 : x0 + 1;
        var w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        var p = ya + x0, p1 = ya + x1, p2 = yb + x0, p3 = yb + x1;
        var Wv = W[p] * w00 + W[p1] * w10 + W[p2] * w01 + W[p3] * w11;
        var tn = T[p] * w00 + T[p1] * w10 + T[p2] * w01 + T[p3] * w11;
        var st = ST[p] * w00 + ST[p1] * w10 + ST[p2] * w01 + ST[p3] * w11;
        var r = v * K + Wv, n = Math.floor(r), f = r - n;
        // ply index wraps with the tile so the texture still tiles vertically
        var ply = ((n % K) + K) % K, h = hash(ply), d = 0.74 + 0.2 * h + tn;
        // glue line: dark, slightly soft, varies in width along its length
        var gl = Math.min(f, 1 - f), gv = v * 420 + Wv * 9.7;
        d *= 1 - 0.45 * (1 - sm(0.0, 0.05 * (0.7 + 0.6 * h), gl));
        gv -= Math.floor(gv / 420) * 420;
        d -= 0.05 * sm(0.62, 0.9, grain(u * 16, gv)) + st;
        d = d < 0.12 ? 0.12 : d > 1 ? 1 : d;
        var kk = 1 - d, o = (iy * S + ix) * 4;
        a[o] = L[(d * 4096 + 0.5) | 0]; a[o + 1] = L[(d * (1 - 0.22 * kk) * 4096 + 0.5) | 0]; a[o + 2] = L[(d * (1 - 0.42 * kk) * 4096 + 0.5) | 0]; a[o + 3] = 255;
      }
    }
  }, !0);
}

// ---- scroll engraving (break-action receiver sides), third version 2026-12-23: the separate round swirls of the
// second version read as a wallpaper of rosettes next to Beretta's photos of the 686 Silver Pigeon I, whose sides
// carry fine running scrollwork. Now three rows of running stems per tile, each wave of a stem holding a scroll that
// forks off the stem and curls in (about 1.7 turns, eye polished), acanthus leaves round each scroll's outer turn
// and along the stems; the cuts are V-shaped lines, the bands just inside each turn shaded with short bright cuts,
// the leaves outlined with a midrib and veins, a polished margin beside every cut and the ground between the
// motifs punched (matted). Procedural height field (1 = polished surface, 0 = bottom of a cut), tileable.
// the tile is GSX_ENGR_MM wide (hooks.py draws the scroll textures at that size); GSX_ENGR_W is a line width in
// "pixels at 512" per 0.1 mm of a 72 mm tile
var GSX_ENGR_MM = 72, GSX_ENGR_W = 512 / 720 * 1.4;
function gsxScrollField(S) {
  var key = "s5" + S; gsxScrollField.c = gsxScrollField.c || {};
  if (gsxScrollField.c[key]) return gsxScrollField.c[key];
  var seed = 9137, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var CUT = new Float32Array(S * S), OCC = new Uint8Array(S * S), TAU = Math.PI * 2, px = S / 512;
  var put = function (ix, iy, v, occ) {
    ix = ((ix % S) + S) % S; iy = ((iy % S) + S) % S;
    var o = iy * S + ix; if (v > CUT[o]) CUT[o] = v; if (occ) OCC[o] = 1;
  };
  // a cut line from a to b (tile units), half width hw (pixels at 512), depth dep: V-shaped section
  var seg = function (ax, ay, bx, by, hw, dep) {
    hw *= px; ax *= S; ay *= S; bx *= S; by *= S;
    var m = hw + 2.5 * px, x0 = Math.floor(Math.min(ax, bx) - m), x1 = Math.ceil(Math.max(ax, bx) + m), y0 = Math.floor(Math.min(ay, by) - m), y1 = Math.ceil(Math.max(ay, by) + m);
    var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    for (var iy = y0; iy <= y1; iy++) for (var ix = x0; ix <= x1; ix++) {
      var t = ((ix + 0.5 - ax) * dx + (iy + 0.5 - ay) * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var ex = ix + 0.5 - ax - t * dx, ey = iy + 0.5 - ay - t * dy, d = Math.sqrt(ex * ex + ey * ey);
      if (d < m) put(ix, iy, d < hw ? dep * (1 - (d / hw) * (d / hw)) : 0, true);
    }
  };
  var poly = function (P, hw0, hw1, dep) {
    for (var i = 0; i + 1 < P.length; i++) { var f = i / Math.max(1, P.length - 2); seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], hw0 + (hw1 - hw0) * f, dep); }
  };
  // a scroll: centre c, outer radius R (tile units), turns, start angle a0, hand dir (+1 / -1): the line closes in
  // by R * 0.86 over its turns; shading cuts across the band just inside each turn
  var scroll = function (cx, cy, R, turns, a0, dir) {
    var Rp = R * S, gap = Rp * 0.86 / turns, m = Rp + 3 * px;
    for (var iy = Math.floor(cy * S - m); iy <= Math.ceil(cy * S + m); iy++) for (var ix = Math.floor(cx * S - m); ix <= Math.ceil(cx * S + m); ix++) {
      var dx = ix + 0.5 - cx * S, dy = iy + 0.5 - cy * S, rr = Math.sqrt(dx * dx + dy * dy);
      if (rr > m) continue;
      var th = dir * (Math.atan2(dy, dx) - a0); th = ((th % TAU) + TAU) % TAU;
      var u = (Rp - rr) / gap - th / TAU, k = Math.round(u), fr = u - k, tt = (th / TAU + k) / turns, v = 0;
      if (k >= 0 && tt <= 1) {
        var hw = px * GSX_ENGR_W * (0.45 + 0.75 * (1 - tt)), d = Math.abs(fr) * gap;
        if (d < hw) v = 0.95 * (1 - (d / hw) * (d / hw));
        else if (fr > 0.16 && fr < 0.5 && tt < 0.92) {
          var ar = th * rr / (2.3 * px), hh = ar - Math.floor(ar);
          if (Math.abs(hh - 0.5) < 0.2) v = 0.5 * (1 - (fr - 0.16) / 0.34);
        }
      }
      put(ix, iy, v, rr < Rp + 2 * px);
    }
  };
  // an acanthus leaf from base b along angle ang: length L, width W (tile units), bending by curl toward its tip;
  // a lobed outline cut, a midrib and oblique veins
  var leaf = function (bx, by, ang, L, W, curl) {
    var ca = Math.cos(ang), sa = Math.sin(ang), Lp = L * S, Wp = W * S, m = Lp + 3 * px;
    for (var iy = Math.floor(by * S - m); iy <= Math.ceil(by * S + m); iy++) for (var ix = Math.floor(bx * S - m); ix <= Math.ceil(bx * S + m); ix++) {
      var dx = ix + 0.5 - bx * S, dy = iy + 0.5 - by * S, uu = dx * ca + dy * sa, vv = -dx * sa + dy * ca;
      if (uu < -2 * px || uu > Lp + 2 * px) continue;
      var f = Math.max(0, Math.min(1, uu / Lp));
      vv -= curl * Lp * f * f;
      var half = Wp * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.06)), 0.7) * (1 + 0.2 * Math.sin(f * 4.5 * TAU));
      var eo = Math.abs(vv) - half;
      if (eo > 2.5 * px) continue;
      var val = 0, lw = 0.55 * px * GSX_ENGR_W;
      if (Math.abs(eo) < lw) val = 0.85 * (1 - (eo / lw) * (eo / lw));
      else if (eo < 0) {
        if (Math.abs(vv) < 0.65 * px && f > 0.06 && f < 0.82) val = 0.7;
        else { var q = (uu * 0.75 + Math.abs(vv) * 0.66) / (3.4 * px), qq = q - Math.floor(q); if (Math.abs(qq - 0.5) < 0.13 && Math.abs(vv) < half * 0.8) val = 0.42; }
      }
      put(ix, iy, val, true);
    }
  };
  // the layout, in tile units (one tile is GSX_ENGR_MM wide): five rows of running stems, five waves a row, the waves
  // wandering in length and height (periodic warps, so the tile still repeats), a scroll in each wave's hollow
  var mm = S / GSX_ENGR_MM / px;                     // "pixels at 512" per millimetre, for the line widths below
  var NR = 5, KW = 5, A = 0.034, Rs = 0.045, gs = 0.007;
  for (var j = 0; j < NR; j++) {
    var yr = (j + 0.5) / NR, ph = TAU * rnd(), wph = TAU * rnd(), aph = TAU * rnd();
    var th = (function (ph0, wp) { return function (x) { return TAU * KW * x + ph0 + 0.55 * Math.sin(TAU * x + wp); }; })(ph, wph);
    var ys = (function (yr0, ap) { return function (x) { return yr0 + A * (1 + 0.22 * Math.sin(TAU * x + ap)) * Math.sin(th(x)); }; })(yr, aph);
    var P = [];
    for (var i = 0; i <= 480; i++) P.push([i / 480, ys(i / 480)]);
    poly(P, 0.15 * mm, 0.15 * mm, 0.9);
    for (var w = 0; w < KW; w++) for (var s = 0; s < 2; s++) {
      // the crest (s 0) or trough (s 1) of wave w: th(x) = pi/2 or 3pi/2 (+ 2 pi w), found by bisection
      var tgt = (s ? 1.5 : 0.5) * Math.PI + TAU * w, lo = -0.5, hi = 1.5;
      for (var it = 0; it < 40; it++) { var md = (lo + hi) / 2; if (th(md) < tgt) lo = md; else hi = md; }
      var xe = (lo + hi) / 2, crest = s === 0, sg = crest ? -1 : 1;
      var R = Rs * (0.8 + 0.35 * rnd()), turns = 1.45 + 0.5 * rnd();
      var yE = ys(xe), cy = yE + sg * (R + gs), a0 = crest ? Math.PI / 2 : -Math.PI / 2, dir = crest ? -1 : 1;
      scroll(xe, cy, R, turns, a0, dir);
      // the fork off the stem into the scroll's outer turn
      var sx0 = xe - 0.034, sy0 = ys(sx0), sy1 = cy - sg * R, B = [];
      for (var b = 0; b <= 12; b++) { var tb = b / 12, mx = (1 - tb) * (1 - tb) * sx0 + 2 * tb * (1 - tb) * (xe - 0.015) + tb * tb * xe, my = (1 - tb) * (1 - tb) * sy0 + 2 * tb * (1 - tb) * sy1 + tb * tb * sy1; B.push([mx, my]); }
      poly(B, 0.11 * mm, 0.15 * mm, 0.85);
      // a frond of acanthus leaves round the outer turn, pointing outward and on along the curl
      for (var l = 0; l < 4; l++) {
        var tr = 0.12 + 0.17 * l + 0.04 * rnd(), an = a0 + dir * TAU * tr, rr0 = R * (1 - 0.86 * tr / turns);
        var lx = xe + rr0 * Math.cos(an), ly = cy + rr0 * Math.sin(an);
        var tx = -Math.sin(an) * dir, ty = Math.cos(an) * dir, nx = Math.cos(an), ny = Math.sin(an);
        var la = Math.atan2(ty * 0.62 + ny * 0.78, tx * 0.62 + nx * 0.78), LL = R * (1.15 + 0.35 * rnd());
        leaf(lx, ly, la, LL, LL * 0.36, dir * 0.16);
      }
      // leaves on the stem where it turns, one to each side
      var xi = xe + 0.5 / KW / 2, yi = ys(xi);
      leaf(xi, yi, Math.atan2(-sg * 0.85, 0.5), R * 0.95, R * 0.34, -0.12);
      leaf(xi + 0.012, ys(xi + 0.012), Math.atan2(sg * 0.8, 0.6), R * 0.7, R * 0.3, 0.12);
    }
  }
  // punched ground wherever no motif is near
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  var H = new Float32Array(S * S), cell = 1.3 * px;
  for (var iy = 0; iy < S; iy++) for (var ix = 0; ix < S; ix++) {
    var o = iy * S + ix, c = CUT[o];
    if (!OCC[o]) c = Math.max(c, 0.26 + 0.22 * hash(Math.floor(ix / cell), Math.floor(iy / cell)));
    H[o] = 1 - c;
  }
  gsxScrollField.c[key] = H;
  return H;
}
