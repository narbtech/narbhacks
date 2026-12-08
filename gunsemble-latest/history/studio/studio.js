// Gunsemble studio look and staged explode (2026-12-04): charcoal backdrop with topographic contours,
// a profile hero pose, and an explode that moves in stages: the halves split, parts slide out along
// the bore, then lift, drop or step aside. Every name starts gsx.
var gsxExRaf = 0, gsxExDir = 1;
var gsxBgCache = new Map();
function gsxEase(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
// Attach the assembly's split height to each part: the median vertical travel, so the two halves
// (upper and lower, slide and frame) separate first as one move, as in a studio explode.
function gsxExPrep(a) {
  try {
    if (!a || !a.parts) return a;
    var ys = [];
    for (var p of a.parts) { var y = Math.abs((p.explode && p.explode[1]) || 0); if (y > 1) ys.push(y); }
    ys.sort(function (m, n) { return m - n; });
    var L = ys.length ? ys[Math.floor((ys.length - 1) / 2)] : 0;
    for (var q of a.parts) q.__gsxL = L;
    gsxLookPrep(a);
  } catch (e) {}
  return a;
}
// Offset of a part at explode e (0..1, a little over 1 for the swap pop).
function gsxEx(p, e) {
  var v = p.explode || [0, 0, 0], x = v[0] || 0, y = v[1] || 0, z = v[2] || 0;
  if (!(e > 0)) return [0, 0, 0];
  var L = p.__gsxL;
  if (L === undefined) return [x * e, y * e, z * e];
  var over = e > 1 ? e : 1, t = e > 1 ? 1 : e;
  var y1 = Math.abs(y) <= L ? y : (y < 0 ? -L : L), y2 = y - y1;
  // 1: the halves split apart vertically, everything riding with its half
  var s1 = gsxEase(t / 0.36);
  // 2: parts slide out along the bore; forward parts lead, rearward parts follow
  var xd = x > 0 ? 0 : 0.06, xl = 0.36 + 0.14 * Math.min(1, Math.abs(x) / 400);
  var s2 = gsxEase((t - 0.28 - xd) / xl);
  // 3: the rest of each part's travel: lift, drop or step aside
  var s3y = gsxEase((t - 0.6) / 0.4), s3z = gsxEase((t - 0.55) / 0.42);
  return [x * s2 * over, (y1 * s1 + y2 * s3y) * over, z * s3z * over];
}
// Which way the play button goes next: out from assembled, back from fully exploded, otherwise onward.
function gsxExNext(ex) { return ex <= 0.02 ? 1 : ex >= 0.98 ? -1 : gsxExDir; }
function gsxStopExplode(st) {
  if (gsxExRaf) { cancelAnimationFrame(gsxExRaf); gsxExRaf = 0; }
  if (st && st.getState().gsxPlay) st.setState({ gsxPlay: false });
}
// Play the explode from where the slider is to the other end, like the studio clip.
function gsxPlayExplode(st) {
  if (gsxExRaf) { gsxStopExplode(st); return; }
  var s = st.getState(), from = s.explode, to = gsxExNext(from) > 0 ? 1 : 0;
  gsxExDir = to > from ? 1 : -1;
  var reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { s.setExplode(to); return; }
  var dur = 2900 * Math.abs(to - from) + 150, t0 = performance.now(), last = from;
  st.setState({ gsxPlay: true });
  var step = function (now) {
    var cur = st.getState().explode;
    if (Math.abs(cur - last) > 0.002) { gsxExRaf = 0; st.setState({ gsxPlay: false }); return; }
    var k = Math.min(1, (now - t0) / dur);
    st.getState().setExplode(from + (to - from) * k);
    last = st.getState().explode;
    if (k < 1) gsxExRaf = requestAnimationFrame(step);
    else { gsxExRaf = 0; st.setState({ gsxPlay: false }); }
  };
  gsxExRaf = requestAnimationFrame(step);
}
function gsxPlayIcon(J, playing) {
  return (0, J.jsx)("svg", { viewBox: "0 0 24 24", width: 13, height: 13, fill: "currentColor", "aria-hidden": "true",
    children: (0, J.jsx)("path", { d: playing ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" : "M8 5.2v13.6L18.6 12z" }) });
}
function gsxPlayButton(J, st, ex, playing, small) {
  var label = playing ? "Stop the animation" : gsxExNext(ex) < 0 ? "Animate it back together" : "Animate the breakdown";
  return (0, J.jsx)("button", { type: "button", onClick: function () { gsxPlayExplode(st); }, "aria-label": label, title: label,
    "aria-pressed": playing, "data-small": small ? "" : void 0, className: "gs-explay", children: gsxPlayIcon(J, playing) });
}
// Value noise for the backdrop contours.
function gsxNoise(seed) {
  var perm = new Uint8Array(512), val = new Float32Array(256), r = seed >>> 0, i;
  for (i = 0; i < 256; i++) perm[i] = i;
  for (i = 255; i > 0; i--) { r = (r * 1664525 + 1013904223) >>> 0; var j = r % (i + 1), tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp; }
  for (i = 0; i < 256; i++) { perm[i + 256] = perm[i]; r = (r * 1664525 + 1013904223) >>> 0; val[i] = r / 4294967296; }
  var fade = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };
  return function (x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), u = fade(x - xi), v = fade(y - yi);
    xi &= 255; yi &= 255;
    var a = val[perm[xi + perm[yi]]], b = val[perm[xi + 1 + perm[yi]]], c = val[perm[xi + perm[yi + 1]]], d = val[perm[xi + 1 + perm[yi + 1]]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
// Charcoal studio backdrop: a warm pool of light behind the firearm and faint topographic contours.
// Drawn at the viewport's aspect so the contours are not stretched.
// The post chain runs AgX tone mapping over the backdrop too; this undoes it so the backdrop shows
// the colours drawn here. Exact for greys, close for the faint tints used.
var gsxAgxInv = null;
function gsxAgxInverseLut() {
  if (gsxAgxInv) return gsxAgxInv;
  var poly = function (x) { var x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; };
  var toLin = function (c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  var toSrgb = function (l) { return l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055; };
  var lut = new Uint8ClampedArray(256);
  for (var i = 0; i < 256; i++) {
    var p = Math.pow(toLin(i), 1 / 2.2), lo = 0, hi = 1;
    for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2; if (poly(mid) < p) lo = mid; else hi = mid; }
    var g = Math.pow(2, lo * 16.499999 - 12.47393);
    lut[i] = i === 0 ? 0 : Math.round(Math.min(1, toSrgb(g)) * 255);
  }
  return (gsxAgxInv = lut);
}
function gsxStudioBg(w, h, CanvasTex, srgb, comp) {
  var aspect = Math.max(0.35, Math.min(3.2, (w || 16) / Math.max(1, h || 9)));
  var key = Math.round(aspect * 20) * 2 + (comp ? 1 : 0);
  var hit = gsxBgCache.get(key);
  if (hit) return hit;
  var W = aspect >= 1 ? 1600 : Math.round(1600 * aspect), H = Math.round(W / aspect);
  if (H > 1600) { H = 1600; W = Math.round(H * aspect); }
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var g = cv.getContext("2d");
  if (g) {
    var cx = W * 0.5, cy = H * (aspect >= 1 ? 0.56 : 0.5), R = Math.max(W, H) * 0.78;
    g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, W, H);
    g.save(); g.translate(cx, cy); g.scale(1, aspect >= 1 ? 0.78 : 1.15);
    var rg = g.createRadialGradient(0, 0, 0, 0, 0, R);
    rg.addColorStop(0, "#363633"); rg.addColorStop(0.16, "#2e2e2c"); rg.addColorStop(0.36, "#20211f");
    rg.addColorStop(0.62, "#141514"); rg.addColorStop(1, "#0a0b0a");
    g.fillStyle = rg; g.fillRect(-R * 2, -R * 2, R * 4, R * 4); g.restore();
    // contours on their own layer, then faded towards the edges
    var lc = document.createElement("canvas"); lc.width = W; lc.height = H;
    var lg = lc.getContext("2d");
    if (lg) {
      var n1 = gsxNoise(9071), n2 = gsxNoise(311), n3 = gsxNoise(5501);
      var fbm = function (nz, x, y) { return nz(x, y) * 0.62 + nz(x * 2.03, y * 2.03) * 0.27 + nz(x * 4.1, y * 4.1) * 0.11; };
      var step = Math.max(3, Math.round(W / 420)), gx = Math.ceil(W / step) + 1, gy = Math.ceil(H / step) + 1;
      var F = new Float32Array(gx * gy), sc = 2.6 / Math.max(W, H);
      for (var j = 0; j < gy; j++) for (var i = 0; i < gx; i++) {
        var px = i * step * sc, py = j * step * sc;
        var wx = px + 0.85 * fbm(n2, px + 3.1, py + 7.7), wy = py + 0.85 * fbm(n3, px + 11.3, py + 1.9);
        F[j * gx + i] = fbm(n1, wx * 1.15, wy * 1.15);
      }
      var lev = 0.032;
      lg.beginPath();
      for (var j2 = 0; j2 < gy - 1; j2++) for (var i2 = 0; i2 < gx - 1; i2++) {
        var a = F[j2 * gx + i2], b = F[j2 * gx + i2 + 1], c = F[(j2 + 1) * gx + i2 + 1], d = F[(j2 + 1) * gx + i2];
        var lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
        var k0 = Math.ceil(lo / lev), k1 = Math.floor(hi / lev);
        for (var k = k0; k <= k1; k++) {
          var Lv = k * lev, x0 = i2 * step, y0 = j2 * step, pts = [];
          var ed = function (p, q, ax, ay, bx, by) { if ((p < Lv) !== (q < Lv)) { var tt = (Lv - p) / (q - p); pts.push(ax + (bx - ax) * tt, ay + (by - ay) * tt); } };
          ed(a, b, x0, y0, x0 + step, y0); ed(b, c, x0 + step, y0, x0 + step, y0 + step);
          ed(c, d, x0 + step, y0 + step, x0, y0 + step); ed(d, a, x0, y0 + step, x0, y0);
          if (pts.length >= 4) { lg.moveTo(pts[0], pts[1]); lg.lineTo(pts[2], pts[3]); }
          if (pts.length >= 8) { lg.moveTo(pts[4], pts[5]); lg.lineTo(pts[6], pts[7]); }
        }
      }
      lg.strokeStyle = "rgba(236,230,214,1)"; lg.lineWidth = Math.max(1, W / 1500); lg.stroke();
      lg.globalCompositeOperation = "destination-in";
      lg.save(); lg.translate(cx, cy); lg.scale(1, aspect >= 1 ? 0.8 : 1.1);
      var mg = lg.createRadialGradient(0, 0, 0, 0, 0, R * 0.95);
      mg.addColorStop(0, "rgba(0,0,0,0.115)"); mg.addColorStop(0.35, "rgba(0,0,0,0.085)"); mg.addColorStop(1, "rgba(0,0,0,0.04)");
      lg.fillStyle = mg; lg.fillRect(-R * 2, -R * 2, R * 4, R * 4); lg.restore();
      g.drawImage(lc, 0, 0);
    }
    // fine grain so the gradient never bands
    var id = g.getImageData(0, 0, W, H), dd = id.data, rs = 7, lut = comp ? gsxAgxInverseLut() : null;
    for (var s = 0; s < dd.length; s += 4) {
      rs = (rs * 1664525 + 1013904223) >>> 0; var nn = (rs / 4294967296 - 0.5) * 2.4;
      var r0 = dd[s] + nn, g0 = dd[s + 1] + nn, b0 = dd[s + 2] + nn;
      if (lut) { r0 = lut[r0 < 0 ? 0 : r0 > 255 ? 255 : Math.round(r0)]; g0 = lut[g0 < 0 ? 0 : g0 > 255 ? 255 : Math.round(g0)]; b0 = lut[b0 < 0 ? 0 : b0 > 255 ? 255 : Math.round(b0)]; }
      dd[s] = r0; dd[s + 1] = g0; dd[s + 2] = b0;
    }
    g.putImageData(id, 0, 0);
  }
  var tex = new CanvasTex(cv); tex.colorSpace = srgb;
  if (gsxBgCache.size > 5) { var first = gsxBgCache.keys().next().value; gsxBgCache.get(first).dispose(); gsxBgCache.delete(first); }
  gsxBgCache.set(key, tex);
  return tex;
}
