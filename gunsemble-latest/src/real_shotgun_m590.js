// ---------- Mossberg 590A1 M-LOK (50769), drawn after Mossberg's own right-side product photo (2026-12-24) ----------
// Shape only, no markings: the photo's forend logo and any lettering are not drawn. Read in Dominic's Chrome
// (mossberg.com blocks curl), 1702 x 552 px; 1.63 px/mm from the forend's M-LOK slots (40 mm apart, 32 mm long),
// which agrees with Mossberg's 36.12 in overall length (the stock is one position out in the photo). Numbers are in
// the shotgun builder's frame: x 0 = receiver front, y 0 = bore, +z = the right side.
// What the photo showed against the generic pump drawing: the receiver stood 6 mm too tall (top 20 above the bore
// against 14.1) with a short rear sweep; the port, guard, grip and ghost ring sat 20 to 70 mm too far back; the grip
// hung behind the receiver instead of under its rear; the 6-position stock sat 35 to 50 mm high and 60 mm long;
// the barrel was 32 mm thick near the receiver (the 590A1's heavy barrel is 21 to 22 mm all along); the forend sat
// 50 mm back with one slot row (the photo has two: one on the side, one on the lower bevel); the finish was blued.
var GSX_M5 = {
  id: "mossberg-590a1-m-lok",
  // receiver: top and bottom, half width, inner half width, the sweep of the top over the last L mm (drop D, power P)
  rcv: { T: 14.1, B: -44.2, H: 18, I: 15.3, X0: -228, L: 101, D: 25.5, P: 1.25, sh: 8.5, ish: 6, wall: 3, xr: -226 },
  port: [-90, -12.3, -18, 9.8],
  safetyX: -172,
  heads: [[-151.6, -10.2, 2.8], [-74, -30, 2.4]],         // flush pin heads on the right side
  pin: [-162.4, -28.7, 1.8],                               // the trigger housing pin (hollow)
  // trigger guard (outer, opening) and the curved trigger, in the side view
  tg: {
    outer: [[-80, -44.2, 0], [-99, -45.6, 9], [-106.5, -57, 6], [-111, -71, 6], [-118, -73.4, 5], [-152, -73.4, 6], [-159.6, -67, 5], [-159.8, -44.2, 0]],
    inner: [[-113, -45.6, 4], [-110.5, -55, 5], [-112, -68.5, 5], [-118, -69.4, 4], [-151, -69.3, 6], [-157.3, -63, 5], [-157, -50, 5], [-150, -45.6, 3]],
    trig: [[-155.5, -45, 0], [-155.8, -53, 4], [-154.6, -61, 4], [-150.5, -66.6, 3], [-145.5, -68.3, 2], [-142.6, -68, 0.5], [-145.6, -64.4, 3], [-148, -59.8, 3], [-148.8, -53.7, 3], [-147.6, -48, 2], [-147.2, -45, 0]]
  },
  // AR-style grip under the receiver's rear: top, front strap with its finger groove, base, back strap
  grip: [[-161.5, -41, 0], [-163.5, -58, 6], [-170.5, -71, 5], [-176.5, -78.5, 3], [-177.5, -83, 2.5], [-172.2, -89.5, 3], [-174.5, -95, 3], [-185, -119.6, 16], [-188, -124.5, 2.5], [-185, -129.5, 2.5], [-186.5, -136.8, 2], [-232.5, -136.8, 4], [-230, -127.6, 6], [-215, -84.7, 20], [-208, -62, 10], [-207.5, -41, 0]],
  // 6-position stock: tube pivot and tilt, adapter, body outline, lever, pad, slots (3 rows along the top line), sling slot
  st: {
    tubeP: [-237, -29.0], tubeDeg: 4.57, tubeR: 12.65,
    low: [[-236.5, -24, 2], [-226, -24, 0], [-209.6, -40.7, 3], [-205.5, -44.2, 0], [-236.5, -44.2, 3]],
    body: [[-299, -21.6, 2], [-428, -38.2, 1], [-428, -154.6, 0], [-416, -152.5, 3], [-405, -131, 12], [-390, -104.3, 8], [-377, -95.5, 4], [-356, -86, 6], [-332, -84.8, 2], [-313, -84.5, 2], [-311, -68, 4], [-299.5, -58, 3]],
    lever: [[-328, -80, 1], [-374, -93, 2], [-374, -106, 3], [-369, -108.6, 2], [-345, -89, 6], [-328, -85.5, 1]],
    pad: [[-427, -37.6, 1], [-440, -31, 6], [-454, -33, 5], [-457.5, -40, 4], [-433.5, -151, 5], [-428, -155.5, 2]],
    top0: -21.6, topX0: -300, topK: 0.1303,
    cols: [-317, -342, -367, -392.5, -418], rows: [17, 24.5, 32], row3: 2,
    sling: [-419, -391, -81.6, -74.2]
  },
  // forend: ends, top and bottom, half width, section (z, y), slot rows (x ranges)
  fe: {
    x0: 96, x1: 299, top: -3, bot: -51, hw: 24,
    sec: [[19.5, -3, 3.5], [24, -9, 4], [24, -41, 4], [9.5, -51, 4], [-9.5, -51, 4], [-24, -41, 4], [-24, -9, 4], [-19.5, -3, 3.5]],
    up: [[117.8, 134.4], [142.3, 174.2], [182.2, 214.1], [222.7, 254.0], [262.0, 278.5]],
    low: [[123.9, 154.0], [163.2, 193.9], [202.5, 233.1], [242.3, 272.4]],
    bottom: [[142.3, 174.2], [182.2, 214.1], [222.7, 254.0]]
  },
  // ghost ring rear sight: side outline of its base and wings, the aperture, the two screws on top
  rs: {
    out: [[-125.6, 13, 0], [-125.6, 29, 4], [-121.5, 36.2, 4], [-115.5, 36.2, 4], [-108, 28.5, 6], [-102.4, 23.4, 6], [-88.9, 22, 20], [-75.4, 20.2, 15], [-66.8, 18.4, 2], [-65.6, 16.6, 1.5], [-50.3, 16.3, 1.5], [-49.5, 13, 0]],
    ring: [-116, 28.6, 5.0, 2.6],
    screws: [[-62.8, 15.5, 17.8, 2.2], [-54.9, 16, 18.4, 2.75]]
  },
  clamp: [344.5, 365.5]                                    // the barrel clamp sits at 344..366 in the photo
};
function gsxM5On(t) { return !!t && t.firearmId === GSX_M5.id; }
function gsxM5Fac(t, slot) { var c = t && t.picks && typeof Ha === "function" ? Ha(t, slot) : null;   // Ha: the shotgun's own lookup (Di is the lever gun's)
  return !!(c && c.p && c.p.gsxOnlyFa === GSX_M5.id); }
function gsxM5Try(k, fn) { try { return fn(); } catch (e) { gsxRErr("gsxM5 " + k, e); return []; } }
function gsxM5Out(list, solid) {
  (list || []).forEach(function (o) { if (solid && o && o.geo && o.geo.userData) o.geo.userData.gsxSolid = true; });
  return list;
}
// drop of the receiver's top at x (negative is down) and its slope: flat to X0 + L, then down to the stock
function gsxM5Drop(x) {
  var R = GSX_M5.rcv, d = x - R.X0;
  if (d >= R.L) return [0, 0];
  if (d < 0) d = 0;
  var u = 1 - d / R.L;
  return [-R.D * Math.pow(u, R.P), R.D * R.P / R.L * Math.pow(u, R.P - 1)];
}
function gsxM5Swept(sec, x0, x1, half, top) {
  return { f: function (x, y, z) { var q = gsxM5Drop(x); return sec.d(z, y - q[0]) / Math.sqrt(1 + 0.5 * q[1] * q[1]); },
    b: [x0, -90, -half - 0.5, x1, top + 0.5, half + 0.5] };
}
function gsxM5SafetyPose() {
  var q = gsxM5Drop(GSX_M5.safetyX);
  return { ox: GSX_M5.safetyX, oy: GSX_M5.rcv.T, dy: q[0], th: Math.atan(q[1]) };
}
// the receiver: flat top 14.1 above the bore, the long sweep down to the stock adapter, flat sides with the shoulder
// line 8.5 above the bore, the port at -90..-18 with its chamfer, the side walls cut up to -40 where the trigger
// housing fills them (the seam the photo shows), the rear face and the slanted cut over the adapter
function gsxM5Rcv() {
  var S = GSXS, R = GSX_M5.rcv, T = R.T, B = R.B, H = R.H, I = R.I, p = GSX_M5.port;
  var sec = gsxShape([[-H, -90, 0], [H, -90, 0], [H, T, 6], [-H, T, 6]], 0, 0.25), inSec = gsxShape([[-I, -90, 0], [I, -90, 0], [I, T - R.wall, 4], [-I, T - R.wall, 4]], 0, 0.25);
  var prof = gsxShape([[0, T + 20, 0], [R.xr, T + 20, 0], [R.xr, -25.4, 2], [-210, -41.6, 3], [-204, B, 0], [0, B, 0]], 0, 0.25);
  var body = S.inter(gsxM5Swept(sec, R.xr - 1, 1, H, T), S.extrude(prof, H + 6, 0), 1.2);
  // its end walls lean 14 degrees in z: walls seen exactly edge-on in a side view show through the sides as dotted
  // lines in software rasterisers (gunsemble-photoreal-artifacts)
  var ends = { f: function (x, y, z) { var w = 0.25 * Math.abs(z); return Math.max(-208 + w - x, x - (-8 - w)); }, b: [-209, B - 10, -I - 1, -7, T, I + 1] };
  var hollow = S.inter(S.inter(gsxM5Swept(inSec, -209, -7, I, T - R.wall), S.box(-209, -7, B - 10, T, -I - 1, I + 1, 0), 0), ends, 0);
  var pr = gsxShape([[p[0], p[1], 3.5], [p[2], p[1], 3.5], [p[2], p[3], 3.5], [p[0], p[3], 3.5]], 0, 0.25);
  var port = { f: function (x, y, z) { var dep = -sec.d(z, y); return Math.max(pr.d(x, y) - Math.max(0, 0.9 - dep), 10 - z); },
    b: [p[0] - 2, p[1] - 2, 10, p[2] + 2, p[3] + 2, H + 6] };
  var P = gsxM5SafetyPose(), c = Math.cos(P.th), s = Math.sin(P.th), slot0 = S.box(P.ox - 9, P.ox + 9, T - 3, T + 3, -3, 3, 0);
  var slot = { f: function (x, y, z) {
      var dx = x - P.ox, dy = y - P.oy - P.dy;
      return slot0.f(P.ox + dx * c + dy * s, P.oy - dx * s + dy * c, z); },
    b: [P.ox - 12, T + P.dy - 9, -3.5, P.ox + 12, T + P.dy + 6, 3.5] };
  var pin = GSX_M5.pin;
  var cuts = [hollow, port, slot, S.box(-166.2, -98.8, B - 5, -40, -H - 5, H + 5, 0),
    S.cyl("z", -H - 6, H + 6, pin[0], pin[1], pin[2] + 0.15, 0),
    S.cyl("x", -9, 1, 0, 0, 11.3, 0), S.cyl("x", -9, 1, lt.TUBE_Y, 0, lt.TUBE_R + 0.2, 0)];
  var rcv = S.sub.apply(null, [body, 0.5].concat(cuts));
  var out = gsxPart().sdf("metal", rcv, 0.55, { lip: 1.0 });
  var heads = [];
  GSX_M5.heads.forEach(function (h) {
    heads.push(Q(h[2], H - 0.4, H + 0.22, h[0], h[1], 28), Q(h[2], -H - 0.22, -H + 0.4, h[0], h[1], 28));
  });
  out.kit("black", heads);
  return out.out();
}
// the safety re-posed from the platform's pose (gsxSgSafety) onto this receiver's sweep, 2 mm lower (the photo's
// button stands about 4 mm proud)
function gsxM5Safety(kit) {
  if (!Array.isArray(kit)) return kit;
  var A = gsxSgSafetyPose(), N = gsxM5SafetyPose();
  return kit.map(function (it) {
    var g = it.geo.clone();
    g.translate(-A.ox, -(A.oy + A.dy), 0); g.rotateZ(-A.th); g.translate(0, -2, 0);
    g.rotateZ(N.th); g.translate(N.ox, N.oy + N.dy, 0);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
// trigger housing (its sides show under the receiver walls), the guard loop running forward into the receiver's
// bottom, and the wide curved trigger at the back of the opening
function gsxM5Tg() {
  var S = GSXS, G = GSX_M5.tg;
  var housing = S.box(-165, -104, -45.8, -38.6, -17.6, 17.6, 0.8);
  var guard = S.sub(S.extrude(gsxShape(G.outer, 0, 0.25), 4.4, 1.6), 0.6, S.extrude(gsxShape(G.inner, 0, 0.25), 10, 0));
  var trig = S.extrude(gsxShape(G.trig, 0, 0.2), 2.9, 1.1);
  return gsxPart().sdf("black", S.blend(1.5, housing, guard), 0.36, { lip: 1.0 }).sdf("steel", trig, 0.25, { lip: 1.0 }).out();
}
function gsxM5Pin() {
  var p = GSX_M5.pin, H = GSX_M5.rcv.H;
  return new U().add("steel", Q(p[2], -H - 0.3, H + 0.3, p[0], p[1], 20)).add("black", Q(0.75, H + 0.12, H + 0.36, p[0], p[1], 12), Q(0.75, -H - 0.36, -H - 0.12, p[0], p[1], 12)).build();
}
// the 6-position stock and its grip: adapter (ring round the tube and a block under the receiver's slanted rear),
// threaded tube end, buffer tube tilted 4.6 degrees down to the rear as in the photo, the body with three rows of
// moulded recesses along its top line, the sling slot through it, the adjustment lever under it, the rubber pad;
// the AR-style grip right behind the guard, stippled on its sides
function gsxM5Stock() {
  var S = GSXS, K = GSX_M5.st, px = K.tubeP[0], py = K.tubeP[1], ang = K.tubeDeg;
  var tube = S.cyl("x", -312, px - 8.6, py, 0, K.tubeR, 0.4);
  var thr = S.displace(S.cyl("x", px - 8.8, px + 0.4, py, 0, K.tubeR + 0.1, 0.3), function (x) { return 0.3 * Math.cos(2 * Math.PI * (x - px) / 1.3); }, 0.32);
  var ring = S.cyl("x", px + 0.4, -225.5, py, 0, 14.9, 1.2);
  var round = S.rotZ(S.union(tube, ring), ang, px, py), thrR = S.rotZ(thr, ang, px, py);
  var low = S.extrude(gsxShape(K.low, 0, 0.25), 16.5, 2.5);
  var mount = S.box(-212, -161.8, -58.6, -42.5, -14.2, 14.2, 1.6);   // the grip mount under the receiver's rear
  var black = S.union(S.blend(1.5, round, low), mount);
  var tdy = function (x) { return K.top0 + K.topK * (x - K.topX0); };
  var bw = function (x) { return 17.5 + 1.5 * gsxSm((-380 - x) / 40); };
  var body = S.extrude(gsxShape(K.body, 0, 0.3), function (x) { return bw(x); }, function (x, y) { return 3 + 6 * gsxSm((y - (tdy(x) - 16)) / 9); });
  var lever = S.union(S.extrude(gsxShape(K.lever, 0, 0.25), 6.0, 2.0),
    S.sub(S.box(-338.5, -329.5, -92.5, -83, -3.2, 3.2, 0.8), 0.3, S.cyl("z", -5, 5, -334, -89.2, 1.6, 0)));   // the latch pin's tab under the body
  var cuts = [], deg = Math.atan(K.topK) * 180 / Math.PI;
  K.rows.forEach(function (off, ri) {
    K.cols.forEach(function (cx, ci) {
      if (ri === 2 && ci < K.row3) return;
      var cy = tdy(cx) - off, pr = gsxRectPrism(cx - 11.75, cx + 11.75, cy - 2.85, cy + 2.85, 2.7, 40, 0);
      cuts.push(gsxSides(S.rotZ(pr, deg, cx, cy), bw(cx) - 3.4));
    });
  });
  var sl = K.sling;
  cuts.push(gsxRectPrism(sl[0], sl[1], sl[2], sl[3], 3.6, 40, 0.8));
  var stock = S.sub.apply(null, [S.union(body, lever), 0.5].concat(cuts));
  var pad = S.extrude(gsxShape(K.pad, 0, 0.3), 19.6, 4.5);
  var gs = gsxShape(GSX_M5.grip, 0, 0.3);
  var wg = function (x) { return 11 + 3 * gsxSm((-170 - x) / 36); };
  var grip = S.extrude(gs, function (x) { return wg(x); }, function (x) { return Math.min(0.7 * wg(x), 9); });
  var gtex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.55 || y > -74 || y < -130) return null;
    var d = -gs.d(x, y) - 4.5;
    return d > 0 ? [1, 0, 1.15, Math.min(1, d / 1.5)] : null;
  };
  var out = gsxPart().sdf("black", black, 0.6, { lip: 1.0 }).sdf("black", thrR, 0.34, { lip: 1.0 }).sdf("furniture", stock, 0.7, { lip: 1.0 })
    .sdf("rubber", pad, 0.65, { lip: 1.0 }).sdf("furniture", grip, 0.55, { lip: 1.0, tex: gtex }).out();
  return gsxM5Out(out, true);
}
// Mossberg's M-LOK forend: tall sides that reach up beside the barrel, a lower bevel and a flat bottom, hollow round
// the magazine and slide tubes; slots through the side (two short, three long), on the bevel (four) and under it
// (three; the photo cannot show the bottom, so their spacing follows the side row)
function gsxM5Forend() {
  var S = GSXS, F = GSX_M5.fe;
  var sec = gsxShape(F.sec, 0, 0.25);
  var sw = { f: function (x, y, z) { return sec.d(z, y); }, b: [F.x0 - 1, F.bot - 1, -F.hw - 1, F.x1 + 1, F.top + 1, F.hw + 1] };
  var prof = gsxShape([[F.x0, F.top + 6, 0], [F.x1, F.top + 6, 0], [F.x1, F.bot, 7], [F.x0, F.bot, 2.5]], 0, 0.25);
  var body = S.inter(sw, S.extrude(prof, F.hw + 2, 0), 2.0);
  var cuts = [S.cyl("x", F.x0 - 5, F.x1 + 5, 0, 0, 11.8, 0), S.cyl("x", F.x0 - 5, F.x1 + 5, lt.TUBE_Y, 0, 16, 0)];
  F.up.forEach(function (a) { cuts.push(gsxRectPrism(a[0], a[1], -32, -25, 3.45, 30, 0.6)); });
  var zc = 16.75, yc = -46, dz = -0.823, dy = -0.568, nz = 0.568, ny = -0.823;
  F.low.forEach(function (a) {
    var st = gsxShape([[a[0], -3.5, 3.45], [a[1], -3.5, 3.45], [a[1], 3.5, 3.45], [a[0], 3.5, 3.45]], 0, 0.25);
    cuts.push({ f: function (x, y, z) { var Z = Math.abs(z) - zc, Y = y - yc, u = Z * dz + Y * dy, n = Z * nz + Y * ny;
        return Math.max(st.d(x, u), Math.abs(n + 3.5) - 8.5); }, b: [a[0] - 1, yc - 14, -40, a[1] + 1, yc + 14, 40] });
  });
  F.bottom.forEach(function (a) {
    cuts.push(S.extrudeY(gsxShape([[a[0], -3.5, 3.45], [a[1], -3.5, 3.45], [a[1], 3.5, 3.45], [a[0], 3.5, 3.45]], 0, 0.25), F.bot - 4, F.bot + 9, 0.6));
  });
  var out = gsxPart().sdf("furniture", S.sub.apply(null, [body, 0.5].concat(cuts)), 0.6, { lip: 1.0 }).out();
  return gsxM5Out(out, true);
}
// the heavy-walled barrel: 22 mm at the receiver, 20.8 mm from 108 mm on, 20.4 at the muzzle, open bore at the
// crown, and its lug ring round the magazine tube behind the cap
function gsxM5Barrel(M) {
  var prof = [[-30, 0], [-30, 9.6], [-29, 10.8], [-1, 10.8], [0, 11.0], [100, 11.0], [108, 10.45], [300, 10.35], [M - 1.2, 10.2], [M, 9.6], [M, 9.4], [M - 60, 9.26], [M - 60, 0]];
  var S = GSXS, ty = lt.TUBE_Y;
  var ring = S.sub(S.cyl("x", 432, 458, ty, 0, 14.6, 1.0), 0, S.cyl("x", 425, 465, ty, 0, 12.95, 0));
  var lug = S.blend(2, ring, S.box(434, 456, -15.5, -8.5, -6.5, 6.5, 1.5));
  var out = new U().add("metal", fe(prof, 0, 0, 72)).build();
  return out.concat(gsxPart().sdf("metal", lug, 0.35, { lip: 1.0 }).out());
}
// the barrel clamp as on the photo: a band round the magazine tube with a saddle up to the barrel's underside
// (the platform's band went round both), a cross screw, and the sling loop at its back
function gsxM5Clamp() {
  var S = GSXS, ty = lt.TUBE_Y, x0 = 344.5, x1 = 365.5;
  var band = S.sub(S.cyl("x", x0, x1, ty, 0, 14.9, 1.0), 0, S.cyl("x", x0 - 5, x1 + 5, ty, 0, 12.85, 0));
  var sad = S.sub(S.box(x0 + 1, x1 - 1, -16, -8.6, -8, 8, 1.2), 0.3, S.cyl("x", x0 - 5, x1 + 5, 0, 0, 10.5, 0));
  var lug = S.sub(S.box(x0, x0 + 8.5, -46.5, -38, -3.2, 3.2, 1.0), 0.2, S.cyl("z", -5, 5, x0 + 3.2, -44.2, 1.2, 0));
  var body = S.blend(1.2, band, sad, lug);
  var screws = S.cyl("z", -9.4, -7.4, 355, -12.4, 2.6, 0.5);   // the cross screw's head is on the left (the photo's right side shows none)
  var loop = S.torusZ(x0 + 2.4, -49.6, 0, 3.7, 0.85);
  return gsxPart().sdf("metal", body, 0.45, { lip: 1.0 }).sdf("steel", S.union(screws, loop), 0.25, { lip: 1.0 }).out();
}
// the magazine cap: 27.8 mm across where the photo's is (the platform's is 32), knurled over its back half, then a
// taper to a round nose
function gsxM5Cap() {
  var S = GSXS, ty = lt.TUBE_Y;
  var cap = S.revolveX(gsxShape([[457.5, 0, 0], [457.5, 13.9, 0.6], [470.5, 13.9, 0.8], [472, 10.4, 0.8], [481.5, 10.2, 3.5], [483.6, 5, 2], [483.6, 0, 0]], 0, 0.2), ty, 0);
  var tex = function (x, y, z) { return x > 459 && x < 469.2 ? [8, ty, 72 * 1000 + 1.25, Math.min(1, (x - 459) / 0.8, (469.2 - x) / 0.8)] : null; };
  return gsxPart().sdf("metal", cap, 0.42, { lip: 1.0, tex: tex }).out();
}
// Mossberg's ghost ring: a long base on the receiver top, rising to two protective wings at the back with the
// aperture between them, two screws on its low front end
function gsxM5Rs() {
  var S = GSXS, R = GSX_M5.rs, r = R.ring;
  var base = S.sub(S.extrude(gsxShape(R.out, 0, 0.25), 7.6, 1.0), 0.4, S.box(-128, -103.5, 23.2, 40, -5.4, 5.4, 0.6));
  var ap0 = S.sub(S.cyl("x", r[0] - 1.5, r[0] + 1.5, r[1], 0, r[2], 0.5), 0.2, S.cyl("x", r[0] - 4, r[0] + 4, r[1], 0, r[3], 0));
  // turned 10 degrees about y: faces seen exactly edge-on in a side view get wrong depths in software rasterisers
  // and show through the wing as a dotted line (gunsemble-photoreal-artifacts)
  var ca = Math.cos(0.1745), sa = Math.sin(0.1745);
  var ap = { f: function (x, y, z) { var dx = x - r[0]; return ap0.f(r[0] + dx * ca - z * sa, y, dx * sa + z * ca); }, b: [r[0] - 3, r[1] - r[2] - 1, -r[2] - 1, r[0] + 3, r[1] + r[2] + 1, r[2] + 1] };
  var parts = [base, ap];
  R.screws.forEach(function (s) { parts.push(S.cyl("y", s[1], s[2], s[0], 0, s[3], 0.45)); });
  return gsxPart().sdf("metal", S.union.apply(null, parts), 0.28, { lip: 1.0 }).out();
}
// hookpost on the shotgun's parts list (called first in gsxSgAssemble): the 590A1 with its factory stock gets the
// photo's receiver, guard, stock and grip; its factory barrel, forend and ghost ring sights get theirs; the pieces
// that sit on the receiver's top (other rear sights, optic rails and optics) come down to its lower top
function gsxM5Post(res, t) {
  if (!res || !res.parts || !gsxM5On(t) || !gsxM5Fac(t, "stock")) return;
  var P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo) { var p = by(k); if (p && geo) p.geo = geo; return p; };
  var cache = function (k, fn) { return H("sg/m590/" + k, function () { return gsxM5Try(k, fn); }); };
  var shift = function (k, dx, dy) { var p = by(k); if (p) { var a = p.at || [0, 0, 0]; p.at = [a[0] + dx, a[1] + dy, a[2] || 0]; } return p; };
  var dTop = GSX_M5.rcv.T - lt.REC_TOP;
  put("receiver", cache("receiver", gsxM5Rcv));
  put("trigger-group", cache("tg", gsxM5Tg));
  put("trigger-pin", cache("pin", gsxM5Pin));
  put("stock", cache("stock", gsxM5Stock));
  var sf = by("safety"); if (sf && sf.geo) { var sk = sf.geo; sf.geo = H("sg/m590/safety/" + ((sk[0] && sk[0].geo && sk[0].geo.uuid) || "x"), function () { return gsxM5Safety(sk); }); }
  var bo = shift("bolt", 0, -4.5);                            // under the lower top; still fills the port
  if (bo && Array.isArray(bo.geo)) bo.geo = bo.geo.map(function (it) { return { geo: it.geo, mat: "blued" }; });   // dark in the port, as on the photo
  // the bolt slide and elevator narrowed to 72 %: their end faces, edge-on in a side view, sat 5 mm inside the walls
  // and showed through as dotted lines (gunsemble-photoreal-artifacts); they are hidden inside except when exploded
  ["bolt-slide", "elevator"].forEach(function (k) {
    var q = by(k); if (!q || !Array.isArray(q.geo) || !q.geo.length) return;
    var src = q.geo; q.geo = H("sg/m590/narrow/" + k + "/" + ((src[0].geo && src[0].geo.uuid) || "x"), function () {
      return src.map(function (it) { var g = it.geo.clone(); g.scale(1, 1, 0.72); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
    });
  });
  // the action bars and slide tube are blackened on the 590A1 (the photo shows them dark between receiver and forend)
  var ab = by("action-bars"); if (ab && Array.isArray(ab.geo)) ab.geo = ab.geo.map(function (it) { return { geo: it.geo, mat: "black" }; });
  var bar = by("barrel");
  if (gsxM5Fac(t, "barrel") && bar) {
    var M = null, mc = by("mag-cap"); bar.geo.forEach(function (it) { it.geo.computeBoundingBox(); M = M == null ? it.geo.boundingBox.max.x : Math.max(M, it.geo.boundingBox.max.x); });
    if (M != null) put("barrel", cache("barrel/" + Math.round(M * 10), function () { return gsxM5Barrel(M); }));
    put("barrel-clamp", cache("clamp", gsxM5Clamp));
    if (by("mag-cap")) put("mag-cap", cache("cap", gsxM5Cap));
  }
  if (gsxM5Fac(t, "forend")) put("forend", cache("forend", gsxM5Forend));
  var si = typeof Ha === "function" ? Ha(t, "sights") : null, rs = by("rear-sight");
  if (rs && si && si.p && si.p.kind === "ghost") put("rear-sight", cache("rs", gsxM5Rs));
  else if (rs) shift("rear-sight", 0, dTop);
  ["optic-rail", "optic-mount", "optic"].forEach(function (k) { shift(k, 0, dTop); });
  // the shell carrier hangs on the trigger housing pins: this receiver's pins sit 25 mm further forward than the
  // platform's, and its top is 5.9 mm lower; there the plate's rear no longer stands above the sloping top
  ["shell-carrier", "carrier-shells"].forEach(function (k) { shift(k, 25, dTop); });
}
