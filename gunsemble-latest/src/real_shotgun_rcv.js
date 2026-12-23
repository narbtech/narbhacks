// ---------- pump shotgun: the receiver after photos of the Mossberg 590A1 (left side) and Maverick 88 (right side) ----------
// (2026-12-23) Shape only, no markings. The base box (a flat 44 degree chamfer at the back, a raised frame round the port
// and a separate front ring) becomes one solid: the arched top sweeps down in a long curve over the last 68 mm to the
// stock, with the shoulder line (where the arch meets the flat side) following it as on the real receivers; the port
// has a machined 45 degree chamfer instead of the raised frame; edges are broken round; the two pin heads seen at the
// back of both photographed receivers are added. The tang safety is tilted and lowered onto the sloping top
// (gsxSgSafety), as it sits on the real gun. Same size, cut-outs and stock face as the base, so every part still fits.
var GSX_SGR = { L: 68, D: 13, P: 2.6, safetyX: -207 };
// vertical offset of the top at x (negative is down) and its slope
function gsxSgDrop(x) {
  var d = x - lt.REC_X0, L = GSX_SGR.L;
  if (d >= L) return [0, 0];
  if (d < 0) d = 0;
  var u = 1 - d / L;
  return [-GSX_SGR.D * Math.pow(u, GSX_SGR.P), GSX_SGR.D * GSX_SGR.P / L * Math.pow(u, GSX_SGR.P - 1)];
}
// cross-section in (z, y): flat sides up to the shoulder sh, then an elliptical arch ah high; open far below
function gsxSgSec(half, sh, ah) {
  var pts = [[-half, -90, 0], [half, -90, 0], [half, sh, 0]];
  for (var k = 1; k < 24; k++) { var a = k / 24 * Math.PI; pts.push([half * Math.cos(a), sh + ah * Math.sin(a), 0]); }
  pts.push([-half, sh, 0]);
  return gsxShape(pts, 0, 0.25);
}
// the section swept along x, dropped by gsxSgDrop at the back
function gsxSgSwept(sec, x0, x1, half, top) {
  return { f: function (x, y, z) { var q = gsxSgDrop(x); return sec.d(z, y - q[0]) / Math.sqrt(1 + 0.5 * q[1] * q[1]); },
    b: [x0, -90, -half - 0.5, x1, top + 0.5, half + 0.5] };
}
// where the safety sits: pivot, drop and tilt
function gsxSgSafetyPose() {
  var q = gsxSgDrop(GSX_SGR.safetyX);
  return { ox: GSX_SGR.safetyX, oy: lt.REC_TOP, dy: q[0], th: Math.atan(q[1]) };
}
function gsxSgRcv() {
  var S = GSXS, T = lt.REC_TOP, B = lt.REC_BOTTOM, H = lt.REC_HALF, I = lt.REC_INNER, X0 = lt.REC_X0, p = lt.PORT;
  var sec = gsxSgSec(H, 11, T - 11), inSec = gsxSgSec(I, 10, 6.5);
  // side outline: rear face for the stock and the slanted cut under it as in the base
  var yr = -44.5 + 8 * Math.tan(71 * Math.PI / 180);
  var prof = gsxShape([[0, T + 20, 0], [X0, T + 20, 0], [X0, yr, 2.5], [-220 - 0.5 / Math.tan(71 * Math.PI / 180), B, 1.5], [0, B, 0]], 0, 0.25);
  var body = S.inter(gsxSgSwept(sec, X0 - 1, 1, H, T), S.extrude(prof, H + 6, 0), 1.2);
  var hollow = S.inter(gsxSgSwept(inSec, -213, -7, I, 16.5), S.box(-212, -8, B - 10, T, -I - 1, I + 1, 0), 0);
  // ejection port with a 45 degree chamfer, 0.9 mm, following the outer surface
  var pr = gsxShape([[p.x0, p.y0, 3.5], [p.x1, p.y0, 3.5], [p.x1, p.y1, 3.5], [p.x0, p.y1, 3.5]], 0, 0.25);
  var port = { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(pr.d(x, y) - Math.max(0, 0.9 - dep), 10 - z); },
    b: [p.x0 - 2, p.y0 - 2, 10, p.x1 + 2, p.y1 + 2, H + 6] };
  // safety slot, in the safety's tilted frame
  var P = gsxSgSafetyPose(), c = Math.cos(P.th), s = Math.sin(P.th), slot0 = S.box(-216, -198, T - 3, T + 3, -3, 3, 0);
  var slot = { f: function (x, y, z) {
      var dx = x - P.ox, dy = y - P.oy - P.dy;
      return slot0.f(P.ox + dx * c + dy * s, P.oy - dx * s + dy * c, z); },
    b: [-219, T + P.dy - 9, -3.5, -195, T + P.dy + 6, 3.5] };
  var cuts = [hollow, port, slot, S.cyl("z", -H - 6, H + 6, -135, -34, 2.6, 0),
    S.cyl("x", -9, 1, 0, 0, 14.8, 0), S.cyl("x", -9, 1, lt.TUBE_Y, 0, lt.TUBE_R + 0.2, 0)];
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 });
  // pins: the base's front pin, and the two heads at the back of both photographed receivers (each side)
  var heads = [];
  for (var sd = -1; sd <= 1; sd += 2) {
    var z0 = sd > 0 ? H - 0.4 : -H - 0.55, z1 = sd > 0 ? H + 0.55 : -H + 0.4, zt0 = sd > 0 ? H + 0.4 : -H - 0.75, zt1 = sd > 0 ? H + 0.75 : -H - 0.4;
    heads.push(Q(3.4, z0, z1, -175, -5, 28), Q(2.7, zt0, zt1, -175, -5, 28));
    heads.push(Qe(Q(2.3, z0, z1 + (sd > 0 ? 0.1 : 0), -190, -27, 22), Q(0.8, sd > 0 ? H + 0.35 : -H - 0.8, sd > 0 ? H + 0.8 : -H - 0.35, -190, -27, 12)));
  }
  out.kit("steel", Q(2.2, -H - 0.4, H + 0.4, -16, -38, 18));
  out.kit("black", heads);
  return out.out();
}
// the tang safety (base nTe) tilted and lowered to sit on the sloping top
function gsxSgSafety(o) {
  if (!Array.isArray(o)) return null;
  var P = gsxSgSafetyPose();
  return o.map(function (it) {
    var g = it.geo.clone();
    g.translate(-P.ox, -P.oy, 0); g.rotateZ(P.th); g.translate(P.ox, P.oy + P.dy, 0);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
// 2026-12-23: the M4-style fixed pistol-grip stock after Benelli's own photo of the M4 Tactical with the pistol-grip
// stock (11707; shape only). The original lofted a full-height wedge from the receiver's bottom to the toe and hung
// the grip under its front, so it read as a tall slab with a block under it. On the real stock the butt's lower line
// climbs from the toe to the back of the grip at about the receiver's bottom, the comb drops about 24 mm to the heel,
// and the grip comes out of a short wrist under the receiver with open space behind it. Same length, toe, widths and
// pad as before (the pad reads its outline from here); the sculpt pass rounds it like the other moulded stocks.
var GSX_SGM4 = { top: [[0, 12], [-22, 6], [-73, 0]], heel: -24, bot: [[0, -44], [-59, -46], [-70, -52]], toe: -142 };
function gsxSgStockLines(res, t) {
  if (t !== "m4fixed" || !res) return null;
  var x0 = res.x0, C = GSX_SGM4, sh = function (p) { return [x0 + p[0], p[1]]; };
  return Object.assign({}, res, { top: C.top.map(sh).concat([[res.x1, C.heel]]), bot: C.bot.map(sh).concat([[res.x1, C.toe]]) });
}
function gsxSgCl(v, a, b) { return v < a ? a : v > b ? b : v; }
function gsxSgM4Stock(t, e) {
  if (t !== "m4fixed") return null;
  var S = GSXS, x0 = lt.REC_X0 + 1, x1 = sV.m4fixed, C = GSX_SGM4;
  var top = [[x0, 12], [x0 - 22, 6], [x1, C.heel]], gx = x0 - 66;          // gx: the back of the grip's top
  var yT = function (x) { return x > x0 - 22 ? 12 - 6 * (x0 - x) / 22 : 6 + (C.heel - 6) * (x0 - 22 - x) / (x0 - 22 - x1); };
  var yB = function (x) { return x > gx ? -45 : -48 + (C.toe + 48) * (gx - x) / (gx - x1); };
  var o = gsxShape([[x0, 12, 0], [x0 - 22, 6, 14], [x1 - 6, yT(x1 - 6), 0], [x1 - 6, yB(x1 - 6), 0], [gx, -48, 16], [x0 - 35, -45, 8], [x0, -44, 0]], 0, 0.3);
  var wb = function (x, y) {
    var s = gsxSgCl((x0 - x) / (x0 - x1), 0, 1), a = yT(x), b = yB(x), u = gsxSgCl((a - y) / Math.max(a - b, 1), 0, 1);
    return (15 + 1.5 * s) + (2 + s) * u;
  };
  var butt = S.extrude(o, wb, function (x, y) { return Math.min(0.5 * wb(x, y), 9); });
  butt = S.inter(butt, S.plane(-1, 0, 0, -x1, [x1 - 0.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.6);
  // the grip: nearly upright (its front strap leans back about 10 degrees), deep at the top where it runs into the
  // butt, narrower at the base, a palm swell on its back, a small flare forward at the base; thinner at the front
  // strap than at the palm
  var g = gsxShape([[x0 + 12, -40, 0], [x0 + 10, -62, 10], [x0 + 1, -100, 30], [x0 - 4, -134, 6], [x0 - 1, -142, 3], [x0 - 6, -150, 4], [x0 - 59, -147, 10], [x0 - 65, -120, 20], [x0 - 69, -90, 30], [x0 - 65, -58, 20], [x0 - 66, -42, 0]], 0, 0.3);
  var wg = function (x, y) { return 13 + 2.5 * gsxSm((x0 - 6 - x) / 48) + 0.9 * Math.exp(-((y + 95) * (y + 95)) / 600) * gsxSm((x0 - 36 - x) / 26); };
  var grip = S.extrude(g, wg, function (x, y) { return Math.min(0.72 * wg(x, y), 11); });
  var solid = S.blend(8, butt, grip);
  var cuts = [];
  cuts.push(gsxSides(gsxRectPrism(-438, -404, -82, -46, 6, 40, 0), 15.2), S.box(-423, -419, -77, -51, -40, 40, 1.4));
  solid = S.sub.apply(null, [solid, 0.8].concat(cuts));
  // moulded ribs across the grip's sides, clear of its edges (texture type 3, 7 mm apart: grooves cut in the mesh
  // came out ragged at this mesh size)
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.6 || y > -70 || y < -132) return null;
    var xf = x0 + 10 - (-62 - y) * 14 / 72, d = Math.min(x - (x0 - 58), xf - 8 - x, -70 - y, y + 132);
    return d > 0 ? [3, 0, 7, Math.min(1, d / 3)] : null;
  };
  var out = gsxPart().sdf(e, solid, 1.0, { lip: 1.0, tex: tex }).out();
  out.forEach(function (it) { if (it.geo && it.geo.userData) it.geo.userData.gsxSolid = true; });
  return out;
}
