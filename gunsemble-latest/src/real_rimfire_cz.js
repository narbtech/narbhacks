// ---------- CZ 457 Varmint MTR drawn after CZ's right-side product photo (shape only: no lettering, proof marks or
// serial). It had been the 10/22-pattern rimfire with a slab "varmint" stock, scaled down 13% to the 34 in overall
// length CZ's page prints (that figure belongs with a 16-inch barrel; the MTR's barrel is 20.5 in and Shooting Times
// measured the rifle at 38 in, which the photo agrees with: 0.4424 mm a pixel at 38 in, 13.8 in length of pull).
// Every piece is drawn in the photo's numbers: x from the breech face, y from the bore; GSX_CZ.dx moves it onto the
// rimfire builder's own axis, whose breech face is at x -20 (its barrels end at jT(len), its muzzle parts at G9(len)).
var GSX_CZ = {
  id: "cz-457-varmint-mtr", dx: -20,
  // the walnut stock's side outline (photo mm, [x, y, corner radius]); its top runs along the receiver's and the
  // barrel's sides where the wood comes up to meet them
  stock: [[-425, -14.0, 0.5], [-422, -13.3, 0], [-338, -9.7, 0], [-245.5, -7.5, 0], [-203, -7.4, 4], [-193.3, -8.4, 0], [-189.3, -9.9, 0],
    [-185.4, -14.2, 0], [-181.4, -21.7, 0], [-177.4, -25.2, 0], [-172, -26.4, 3], [-168.1, -26.1, 0], [-163.2, -24.8, 0], [-151.7, -19.5, 0],
    [-142.9, -15.9, 0], [-134.9, -13.2, 0], [-128.5, -10.0, 0], [-124.5, -6.6, 1.5], [-110, -5.3, 0], [-80, -5.0, 0], [-62, -2.9, 0],
    [-2.2, -2.7, 0], [3.5, 0.2, 1], [6.2, 0.9, 0], [34, 0.7, 0], [340.2, 0.4, 1.0], [343.6, -0.3, 0], [347.3, -6.6, 0], [354.8, -34.5, 2.5],
    [353.5, -37.6, 0], [284.5, -37.7, 0], [75.2, -40.3, 0], [15.5, -40.4, 0], [10.2, -41.1, 0], [-19.5, -42.0, 0], [-30.5, -42.5, 0],
    [-89.8, -46.5, 0], [-111, -46.9, 0], [-116.5, -48.3, 2], [-122.5, -52.5, 0], [-126.5, -57.5, 0], [-127.9, -67.2, 0], [-128.7, -97.3, 0],
    [-130.8, -110.2, 0], [-131.2, -119.4, 0], [-126.5, -129.6, 2.5], [-126.5, -134.5, 2.5], [-133.2, -138.0, 0], [-139.4, -140.2, 0],
    [-151.7, -142.5, 0], [-169.9, -142.9, 4], [-181.8, -141.6, 0], [-194.7, -138.9, 0], [-206.6, -134.5, 0], [-217.2, -129.6, 0],
    [-237.1, -120.8, 0], [-254.8, -117.2, 6], [-292.4, -116.8, 0], [-303.0, -117.7, 0], [-360.6, -129.2, 0], [-392.4, -134.5, 0],
    [-410.1, -137.6, 0], [-422.5, -140.3, 0], [-425, -141.6, 0.5]],
  // the stippled panels: the grip's (round the palm), the forend's long one and the strip above it
  grip: [[-208, -20.1, 3], [-198, -21, 0], [-190, -27, 0], [-182, -39, 0], [-174, -46, 0], [-162, -49, 3], [-144, -49, 0], [-138, -50, 0],
    [-134.5, -55, 3], [-134, -61, 0], [-134, -122, 3], [-148, -127, 0], [-168, -128, 0], [-188, -126, 0], [-198, -122, 0], [-208, -112, 0],
    [-216, -94, 0], [-220, -71, 0], [-220, -51, 0], [-217, -37, 0], [-212, -25, 0]],
  fePanel: [[57, -9.2, 1], [334, -9.2, 3], [336.7, -12, 0], [336.7, -24, 3], [333, -27.8, 0], [63, -27.8, 1]],
  feStrip: [[57, -1.4, 0.8], [328.5, -1.4, 1.5], [329.8, -5.5, 1.5], [52.5, -5.5, 0.8]],
  // the rubber pad behind the wood (its back bulges a little above the middle)
  pad: [[-424.6, -13.6, 0], [-440.6, -14.2, 2.5], [-442.4, -19.9, 0], [-443.7, -26.1, 0], [-444.6, -33.6, 0], [-444.6, -52.2, 0],
    [-443.7, -61.1, 0], [-442.4, -100, 0], [-442.0, -145.0, 2.5], [-424.6, -141.9, 0]],
  // sling studs: two under the forend (sling and bipod), one under the butt
  studs: [[234, -38.3], [304, -37.9], [-363, -129.6]],
  // the action: round receiver (11 mm dovetail along its top), port, the bolt handle's slot and notch, the safety
  rcv: { x0: -125.4, x1: 31.7, r: 13.9, top: 13.7, rearTop: -109, rearLow: [-125.4, 4.4] },
  port: [-39.8, -1.5, 0.7, 10.3], slot: [-109, -63.5, 4.4, 10.3], notch: [-77.5, -63.5, -8, 10.3],
  safety: [-87, -0.5, 3.7], dot: [-101, -1.5, 1.4],
  knob: [-76.7, -30.2, 28.6, 8.8],
  // the trigger guard (outer and inner outlines) and the curved trigger's centre line
  // the guard read again at 5x off CZ's photo: a slim bow (3 mm at the back, 2.6 at the bottom, 3.5 in front) round an
  // oval opening, flaring into the stock at both ends
  // (few corners with large rounds: points along a curve with small rounds drew as a polygon)
  guardO: [[-105.6, -45.5, 0], [-103.4, -50.5, 3], [-103.3, -77.2, 12], [-53.6, -76.7, 13], [-53.2, -51, 3], [-49.5, -46.6, 1.5], [-47.5, -45.5, 0]],
  guardI: [[-100.4, -46.8, 6], [-100.4, -74.3, 9], [-56.5, -74.1, 10], [-56.5, -46.8, 6]],
  // the trigger's centre line: its top arm runs forward along the opening's top, the blade curves down and back
  trig: [[-73.5, -46.6], [-80.3, -47.2], [-86.4, -48.5], [-90, -50.3], [-92.4, -53.7], [-93.5, -58.1], [-93.1, -62.5], [-91.8, -66.9], [-89.2, -70.3], [-86.9, -72.0]],
  // the magazine (the app's CZ magazine, moved to the photo's place ahead of the guard) and its catch
  magD: [38.4, 5.4], cat: [13, 16.2, -45.6, -41.8],
  barrelR: 10.7, muzzle: 520.7, thread: 13
};
function gsxCzOn(t) { return !!t && t.firearmId === GSX_CZ.id && !!t.picks && t.picks.stock === "ff-cz457mtr-stock"; }
function gsxCzLin(P, x) {
  if (x <= P[0][0]) return P[0][1];
  for (var i = 1; i < P.length; i++) if (x <= P[i][0]) { var a = P[i - 1], b = P[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }
  return P[P.length - 1][1];
}
// onto the builder's axis; solid parts are left alone by the sculpt pass
function gsxCzOut(list, solid) {
  (list || []).forEach(function (o) { if (o && o.geo) { o.geo.translate(GSX_CZ.dx, 0, 0); o.geo.computeBoundingBox(); o.geo.computeBoundingSphere(); if (solid && o.geo.userData) o.geo.userData.gsxSolid = true; } });
  return list;
}
// the stock's half width: a full butt, a slim grip and wrist, the action's sides, a wide beavertail forend
// (a monotone cubic through the widths: straight segments left a kink at every point, which drew as a light or
// dark band down the stock's side)
var gsxCzWf = null;
function gsxCzW(x, y) {
  if (!gsxCzWf) gsxCzWf = gsxCzPchip([[-445, 20.6], [-415, 20.6], [-300, 20.0], [-230, 18.4], [-205, 16.9], [-140, 16.9], [-118, 19.2], [30, 19.2], [70, 23.5], [355, 23.0]]);
  return gsxCzWf(x);
}
// a smooth curve through [x, value] points (Fritsch-Carlson): it never overshoots, and its slope is continuous
function gsxCzPchip(P) {
  var n = P.length, m = new Array(n).fill(0);
  for (var k = 1; k < n - 1; k++) {
    var h0 = P[k][0] - P[k - 1][0], h1 = P[k + 1][0] - P[k][0], d0 = (P[k][1] - P[k - 1][1]) / h0, d1 = (P[k + 1][1] - P[k][1]) / h1;
    if (d0 * d1 > 0) { var w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[k] = (w1 + w2) / (w1 / d0 + w2 / d1); }
  }
  return function (x) {
    if (x <= P[0][0]) return P[0][1];
    if (x >= P[n - 1][0]) return P[n - 1][1];
    var i = 1; while (x > P[i][0]) i++;
    var a = P[i - 1], b = P[i], h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m[i - 1] + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * m[i];
  };
}
// edge rounds: the butt and grip are round; along the action and forend the top edges stay crisp, the bottom round
function gsxCzR(x, y) {
  var back = Math.min(0.6 * gsxCzW(x, y), 11.2), t = gsxSm((-4 - y) / 16), front = 2.6 + 4.6 * t;
  var k = gsxSm((x + 135) / 18);
  return back + (front - back) * k;
}
function gsxCzSh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
function gsxCzStock() {
  var K = GSX_CZ, S = GSXS, R = K.rcv;
  var sh = gsxCzSh(K.stock, 0.35);
  var st = S.extrude(sh, gsxCzW, gsxCzR);
  var cuts = [
    S.cyl("x", R.x0 - 0.3, R.x1 + 1.5, 0, 0, R.r + 0.25, 0),          // the receiver's bed
    S.cyl("x", R.x1, 362, 0, 0, K.barrelR + 0.9, 0),                  // the barrel floats in its channel
    S.box(-24.3, 13.3, -62, -4, -10.2, 10.2, 0.6),                    // the magazine well
    S.box(-91, -70, -60, -8, -3.6, 3.6, 0.5),                         // the trigger's slot
    S.box(-78.5, -63.5, -9.5, 3, 12.5, 40, 1.2)                       // the relief under the bolt handle's arm
  ];
  st = S.sub.apply(null, [st, 0.6].concat(cuts));
  // CZ's stippled panels are lasered into the wood: sunk a little below the oiled surface inside a sloped wall, the
  // wood there burnt to a dull grey brown with no sheen (in CZ's photo the panels are as light as the wood but far
  // less saturated). The recess follows the side faces only (|z| near the half width), so the barrel channel and
  // the trigger slot inside the same outline keep their shape.
  var pg = gsxCzSh(K.grip, 0.3), pf = gsxCzSh(K.fePanel, 0.3), ps = gsxCzSh(K.feStrip, 0.25), DEP = 0.9, WALL = 0.9;
  var pd = function (x, y) { return x < -125 ? pg.d(x, y) : (x > 45 ? Math.min(pf.d(x, y), ps.d(x, y)) : 1); };
  st = S.displace(st, function (x, y, z) {
    var d = pd(x, y); if (d >= 0) return 0;
    return -DEP * gsxSm(-d / WALL) * gsxSm((Math.abs(z) - gsxCzW(x, y) + 9) / 3);
  }, DEP);
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.5) return null;
    var f = Math.max(0, Math.min(1, (-pd(x, y) - 0.5) / 0.6));
    return f > 0.02 ? [1, 1.0, 1.0, f] : null;
  };
  var studs = K.studs.map(function (s) { return S.union(S.cyl("y", s[1] - 3.6, s[1] + 2.5, s[0], 0, 3.0, 0.5), S.torusZ(s[0], s[1] - 6.7, 0, 3.0, 1.15)); });
  return gsxCzOut(gsxPart().sdf("furniture", st, 0.6, { lip: 1.25, tex: tex }).sdf("steel", S.union.apply(null, studs), 0.2, { lip: 1.0 }).out(), true);
}
// the rubber pad: the butt's own section where it meets the wood, rounding off toward its back; a fine texture there
function gsxCzPad() {
  var K = GSX_CZ, S = GSXS, pp = gsxCzSh(K.pad, 0.3);
  var rf = function (x, y) { return 5 + (gsxCzR(x, y) + 0.25 - 5) * gsxSm((x + 444) / 15); };
  var body = S.extrude(pp, function (x, y) { return gsxCzW(x, y) + 0.25; }, rf);
  var pad = S.inter(body, S.plane(1, 0, 0, -425), 0);
  var tex = function (x, y, z, nx) { return nx < -0.55 ? [1, 0, 0.6, 1] : null; };
  return gsxCzOut(gsxPart().sdf("rubber", pad, 0.6, { lip: 1.2, tex: tex }).out(), true);
}
// the receiver: a round body with the 11 mm dovetail grooved along its top, cut down over the port, its back sloping
// to the bolt's shroud; the port, the bolt handle's slot and notch on the right
function gsxCzRcvSdf() {
  var K = GSX_CZ, S = GSXS, R = K.rcv;
  var body = S.cyl("x", R.x0, R.x1, 0, 0, R.r, 0.8);
  body = S.inter(body, S.plane(0, 1, 0, R.top), 0.4);
  // the back: from the dovetail's end down to the shroud
  var ax = R.rearTop, ay = R.top, bx = R.rearLow[0], by = R.rearLow[1], nx = -(ay - by), ny = ax - bx, L = Math.hypot(nx, ny); nx /= L; ny /= L;
  body = S.inter(body, S.plane(nx, ny, 0, nx * ax + ny * ay), 0.8);
  var cut = [
    S.cyl("x", -118, R.x1 + 1, 0, 0, 8.8, 0),                                  // the bolt's raceway
    S.box(R.x0 - 1, R.x1 + 1, 7.4, 30, 5.6, 30, 0), S.box(R.x0 - 1, R.x1 + 1, 7.4, 30, -30, -5.6, 0),   // the dovetail's shoulders
    S.cyl("x", R.x0 - 1, R.x1 + 1, 8.3, 5.6, 1.0, 0), S.cyl("x", R.x0 - 1, R.x1 + 1, 8.3, -5.6, 1.0, 0),   // its undercut
    S.box(-39.8, -4.4, 11.4, 30, -30, 30, 0.6),                                 // the top cut down over the port
    S.box(K.port[0], K.port[1], K.port[2], K.port[3], 3, 30, 2.4),
    S.box(K.slot[0], K.slot[1], K.slot[2], K.slot[3], 3, 30, 1.2),
    S.box(K.notch[0], K.notch[1], K.notch[2], K.notch[3], 3, 30, 1.2)
  ];
  return S.sub.apply(null, [body, 0.4].concat(cut));
}
function gsxCzReceiver() {
  return gsxCzOut(gsxPart().sdf("metal", gsxCzRcvSdf(), 0.36, { lip: 1.0 }).out(), true);
}
// the bolt: bright where it shows in the port and the slot, the extractor dark at the front of the port
function gsxCzBolt() {
  var S = GSXS;
  var body = S.cyl("x", -118, -0.5, 0, 0, 8.35, 0.6);
  var ext = S.box(-19, -12.5, 2.8, 9.8, 6.4, 8.55, 0.4);
  return gsxCzOut(gsxPart().sdf("steelBright", body, 0.4, { lip: 1.0 }).sdf("steel", ext, 0.25, { lip: 1.0 }).out(), true);
}
// the handle: its root in the notch, an arm out over the stock's edge, the stem down to the ball
function gsxCzHandle() {
  var K = GSX_CZ, S = GSXS, k = K.knob;
  var h = S.blend(1.6,
    S.cyl("z", 6, 14, -70.8, -3.2, 5.6, 0.8),
    S.capsule(-70.8, -3.2, 12, -71.6, -3.8, 22, 4.2, 4.0),
    S.capsule(-71.6, -3.8, 22, -75.6, -23.5, 27.5, 3.8, 3.1),
    S.ellipsoid(k[0], k[1], k[2], k[3], k[3], k[3] - 0.2));
  return gsxCzOut(gsxPart().sdf("metal", h, 0.3, { lip: 1.0 }).out(), true);
}
// the safety at the receiver's right rear, the red dot behind it that shows when it is off
function gsxCzSafety() {
  var K = GSX_CZ, S = GSXS, s = K.safety, d = K.dot;
  var knob = S.cyl("z", 10, 15.4, s[0], s[1], s[2], 0.7);
  var dot = S.cyl("z", 11, 13.15, d[0], d[1], d[2], 0.2);
  return gsxCzOut(gsxPart().sdf("steel", knob, 0.22, { lip: 1.0 }).sdf("redAnodized", dot, 0.18, { lip: 1.0 }).out(), true);
}
// the guard: a bow on a flat plate under the stock, the plate running back under the grip's front
function gsxCzGuard() {
  var K = GSX_CZ, S = GSXS;
  var bow = S.sub(S.extrude(gsxCzSh(K.guardO, 0.25), 4.0, 1.3), 0.6, S.extrude(gsxCzSh(K.guardI, 0.25), 30, 0));
  var plate = S.box(-104, -50, -46.7, -45.0, -4.0, 4.0, 0.4);
  var g = S.sub(S.union(bow, plate), 0.4, S.box(-89, -71.5, -52, -40, -2.6, 2.6, 0.5));
  return gsxCzOut(gsxPart().sdf("metal", g, 0.22, { lip: 1.0 }).out(), true);
}
// a smooth curve through points (Catmull-Rom, n steps a span), so an offset outline of it has no visible corners
function gsxCzSpline(P, n) {
  var out = [];
  for (var i = 0; i < P.length - 1; i++) {
    var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (var j = 0; j < n; j++) {
      var t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); }));
    }
  }
  out.push(P[P.length - 1].slice(0, 2));
  return out;
}
// the curved trigger blade, bright, its top up through the plate into the action
function gsxCzTrigger() {
  var K = GSX_CZ, S = GSXS, C = gsxCzSpline(K.trig, 5), L = [], Rr = [];
  for (var i = 0; i < C.length; i++) {
    var a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
    var nx = -ty / l, ny = tx / l, hw = 1.5 - 0.4 * i / (C.length - 1);
    L.push([C[i][0] + nx * hw, C[i][1] + ny * hw, 0]); Rr.push([C[i][0] - nx * hw, C[i][1] - ny * hw, 0]);
  }
  var tip = C[C.length - 1];
  var pts = L.concat([[tip[0] + 0.6, tip[1] - 0.9, 0.6]], Rr.reverse());
  var blade = S.extrude(gsxCzSh(pts, 0.2), 2.3, 0.9);
  var top = S.box(-84, -72.5, -47.8, -36, -2.3, 2.3, 0.5);
  return gsxCzOut(gsxPart().sdf("steelBright", S.blend(1.2, blade, top), 0.18, { lip: 1.0 }).out(), true);
}
// the magazine catch at the front of the well
function gsxCzCatch() {
  var c = GSX_CZ.cat;
  return gsxCzOut(gsxPart().sdf("metal", GSXS.box(c[0], c[1], c[2], c[3], -4.2, 4.2, 0.6), 0.25, { lip: 1.0 }).out(), true);
}
// the heavy barrel: straight from the receiver to the threads, 1/2x28 there under the thread protector
function gsxCzBarrel() {
  var K = GSX_CZ, r = K.barrelR, e = K.muzzle, s = e - K.thread;
  var prof = [[1.0, 0], [-0.5, 8.4], [0, 8.9], [0, r], [s - 1, r], [s, r - 1], [s, 6.2], [e - 0.6, 6.2], [e, 5.6], [e, 2.9], [e - 1.2, 2.9], [e - 1.2, 0]];
  return gsxCzOut(new U().add("metal", fe(prof, 0, 0, 72)).build());
}
// where the rimfire builder's parts go on the 457 (the photo's layout), for the base pieces that stay
function gsxCzPost(res, t) {
  if (!res || !res.parts || !gsxCzOn(t)) return;
  var K = GSX_CZ, P = res.parts, F = res.anchors || (res.anchors = {}), dx = K.dx;
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("rimfire/cz457/" + k, function () { return gsxPs90Try("cz457-" + k, fn); }); };
  var pk = t.picks || {};
  for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "cross-pins") P.splice(i, 1);
  put("receiver", cache("receiver", gsxCzReceiver), "CZ's 457 receiver: round, with an 11 mm dovetail milled along its top for rimfire scope rings, and drilled and tapped for a rail. The barrel is held in it by two screws, so the owner can swap barrels.");
  put("bolt", cache("bolt", gsxCzBolt), "Turn-bolt with the extractor at its face: it opens with a 60-degree lift, short enough that the handle clears a low-mounted scope.");
  var hp = by("bolt-handle");
  if (hp) {
    if (pk.boltHandle === "rf-bh-bolt") hp.geo = cache("handle", gsxCzHandle);
    else if (hp.geo) hp.geo = gsxBerShift(hp.geo, -70.8 + dx - U9);
  }
  if (pk.barrel === "ff-cz457mtr-barrel") put("barrel", cache("barrel", gsxCzBarrel));
  if (pk.trigger === "ff-cz457mtr-trigger") {
    put("trigger-housing", cache("guard", gsxCzGuard), "Trigger guard on its plate under the stock, with the fully adjustable trigger above it: the pull sets from 1.8 to 3.4 pounds.");
    put("trigger", cache("trigger", gsxCzTrigger), "Curved, bright trigger blade on CZ's adjustable trigger.");
  }
  put("safety", cache("safety", gsxCzSafety), "Two-position safety at the right rear of the receiver: forward to fire, when the red dot behind it shows.");
  put("mag-release", cache("catch", gsxCzCatch), "Catch at the front of the magazine well: press it and the magazine drops free.");
  var mg = by("magazine"), ms = mg && mg.product && mg.product.p && mg.product.p.style;
  if (mg && mg.geo && (ms === "cz5" || ms === "cz10" || !ms)) mg.geo = H("rimfire/cz457/mag/" + (ms || "x"), function () { return gsxShiftXY(Pie(ms || "cz5"), K.magD[0], K.magD[1]); });
  var tk = by("takedown-screw"); if (tk) tk.at = [31, 4.85, 0];   // ahead of the magazine, its head flush with the wood
  var sp = put("stock", cache("stock", gsxCzStock), "Turkish walnut target stock, oil-finished: a straight comb, a large, steep grip with a palm shelf, and a wide flat beavertail forend for a rest, with laser-stippled panels where the hands go and three sling studs.");
  put("butt-plate", cache("pad", gsxCzPad), "Rubber recoil pad with a fine textured back, so the butt stays put on the shoulder.");
  // the rail slot: the dovetail is the receiver's own top, so the factory "rail" is drawn by the receiver; a one-piece
  // rail sits on that top (moved onto the 457's receiver), and the optic with it
  var sb = by("scope-base"), op = by("optic"), kind = sb && sb.product && sb.product.p ? sb.product.p.kind : null;
  var top = K.rcv.top, rx0 = -110 + dx, rx1 = K.rcv.x1 + dx, odx = 0, ody = 0;
  if (kind === "factory" || pk.rail === "ff-cz457mtr-rail") {
    if (sb) sb.geo = H("rimfire/cz457/dovetail", function () { return new U().add("metal", X(-60, -59, 11, 12, -0.5, 0.5)).build(); });
    odx = (rx0 + rx1) / 2 - (ot.RAIL_X0 + ot.RAIL_X1) / 2; ody = top - ot.RAIL_TOP;
    F.rail = [-40 + dx, top + 2, 6];
  } else if (sb && sb.geo && Die[kind]) {
    var w = Die[kind];
    odx = (rx0 + rx1) / 2 - (w.x0 + w.x1) / 2; ody = -5;   // its saddle (r 13.7 about y 5) onto the 457's round top
    sb.geo = H("rimfire/cz457/rail/" + kind, function () { return gsxShiftXY(sb.geo, odx, ody); });
    F.rail = [F.rail ? F.rail[0] + odx : -60 + dx, (F.rail ? F.rail[1] : w.top) + ody, 0];
  }
  if (op && op.at) {
    op.at = [op.at[0] + odx, op.at[1] + ody, op.at[2]];
    if (F.optic) F.optic = [F.optic[0] + odx, F.optic[1] + ody, F.optic[2]];
  } else F.optic = [-60 + dx, top + 8, 0];
  // a sling from the front stud to the butt's; a bipod would go on the front one
  var sl = by("sling"), slc = pk.sling ? No(t, "sling") : null;
  if (sl && slc) { var sty = slc.p && slc.p.style; sl.geo = H("rimfire/cz457/sling/" + sty, function () { return JIe(sty, [K.studs[0][0] + dx, K.studs[0][1]], [K.studs[2][0] + dx, K.studs[2][1]]); }); }
  F.trigger = [-87 + dx, -62, 8]; F.magazine = [-5.5 + dx, -48, 10]; F.boltHandle = [K.knob[0] + dx, K.knob[1], K.knob[2] + 9];
  F.action = [-60 + dx, 10, 14]; F.stock = [-330 + dx, -70, 21]; F.barrel = [200, K.barrelR + 4, 0];
  F.bipod = [K.studs[1][0] + dx, K.studs[1][1] - 10, 0];
  F.sling = [(K.studs[0][0] + K.studs[2][0]) / 2 + dx, -140 - (slc ? 60 : 0), 0];
  res.gsxCz = true;
}
// the size fit: CZ's page prints 34 in overall for the MTR (with 406 mm beside "20 in"), which cannot hold its 20.5-inch
// barrel; the drawing above is CZ's photo at its true size, so it is not scaled to that figure
function gsxCzFitPost(res, t, e) {
  if (t && t.id === "rimfire" && e === GSX_CZ.id) return { applied: false, fit: null, reason: "CZ's page gives 34 in overall, which its 20.5-inch barrel cannot fit, so the model follows CZ's photo instead" };
  return null;
}
