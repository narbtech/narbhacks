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

// ---- scroll engraving (break-action receiver side panels), redrawn 2026-12-23 to read as English scroll rather than a
// wallpaper of snails: separate scrolls of different sizes (1.4 to 2.2 turns, either hand) cut as thin lines with
// bright-cut shading hatched on one side of each line, the outer turn broken into leaf lobes with veins, a polished
// eye at each centre, and a punched (matted) background between the scrolls, as on real hand engraving.
// procedural height field (1 = polished surface, 0 = bottom of a cut), tileable
function gsxScrollField(S) {
  var key = "s2" + S; gsxScrollField.c = gsxScrollField.c || {};
  if (gsxScrollField.c[key]) return gsxScrollField.c[key];
  var seed = 9137, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var G = 4, C = [];
  for (var j = 0; j < G; j++) for (var i = 0; i < G; i++) {
    var R = (0.5 + 0.22 * rnd()) / G, T = 1.6 + 0.8 * rnd();
    C.push({ x: (i + 0.3 + 0.4 * rnd()) / G, y: (j + 0.3 + 0.4 * rnd()) / G, dir: rnd() < 0.5 ? 1 : -1, rot: rnd() * 6.283, R: R, lam: R / (T + 0.6), lobes: 5 + Math.floor(rnd() * 4) });
  }
  var H = new Float32Array(S * S), TWO_PI = Math.PI * 2;
  var sm = function (a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  var frac = function (x) { return x - Math.floor(x); };
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  for (var py = 0; py < S; py++) for (var px = 0; px < S; px++) {
    var u = px / S, v = py / S, best = 1e9, bk = 0, bdx = 0, bdy = 0;
    for (var k = 0; k < C.length; k++) {
      var dx = u - C[k].x, dy = v - C[k].y;
      dx -= Math.round(dx); dy -= Math.round(dy);
      var d = Math.sqrt(dx * dx + dy * dy) / C[k].R;
      if (d < best) { best = d; bk = k; bdx = dx; bdy = dy; }
    }
    var c = C[bk], r = Math.sqrt(bdx * bdx + bdy * bdy), cut = 0;
    var th = Math.atan2(bdy, bdx) * c.dir + c.rot, a = frac(th / TWO_PI);
    var lobe = frac(a * c.lobes), Rl = c.R * (0.84 + 0.16 * Math.pow(Math.sin(Math.PI * lobe), 0.5));
    if (r < Rl + 0.004) {
      var sp = r / c.lam - a, f = frac(sp);
      var line = 1 - sm(0.06, 0.12, Math.abs(f - 0.5));
      // hatched bright-cut shading on one side of each line, the hatch pitch about constant along the curve
      var hz = a * TWO_PI * r * S / 2.6, hh = frac(hz);
      var hatch = (1 - sm(0.12, 0.32, Math.abs(hh - 0.5))) * sm(0.55, 0.6, f) * (1 - sm(0.72, 0.84, f));
      var outer = r > Rl - c.lam * 0.9;
      if (outer) {
        // the outer turn is leaves: edge line on the lobes, veins from each lobe toward the centre
        var edge = 1 - sm(0.0016, 0.0034, Math.abs(r - Rl));
        var vein = (1 - sm(0.025, 0.07, Math.abs(lobe - 0.5))) * sm(Rl - c.lam * 0.85, Rl - c.lam * 0.45, r) * 0.6, notch = (1 - sm(0.03, 0.09, Math.min(lobe, 1 - lobe))) * sm(Rl - c.lam * 0.7, Rl - c.lam * 0.2, r);
        cut = Math.max(edge, vein, notch, line * sm(Rl - c.lam * 0.6, Rl - c.lam * 0.9, r));
      } else cut = Math.max(line, hatch * 0.6);
      cut *= sm(c.lam * 0.12, c.lam * 0.3, r);          // polished eye at the centre
    } else {
      // punched background between the scrolls
      var gx = Math.floor(u * S / 1.3), gy = Math.floor(v * S / 1.3);
      cut = 0.28 + 0.22 * hash(gx, gy);
      cut *= sm(Rl + 0.002, Rl + 0.007, r);
    }
    H[py * S + px] = 1 - cut;
  }
  gsxScrollField.c[key] = H;
  return H;
}
