// ---------- Ruger PC Carbine (19102) drawn after Ruger's own photo (2026-12-24) ----------
// Shape and proportions only, no markings. Ruger's right-side product photo (ruger.com/productImages/19102/detail/1.jpg,
// 1500 x 398): the receiver rail's teeth stand at 16.22 px, so 0.6165 mm a pixel for its 10 mm pitch, and the barrel
// then measures 16.12 in from the front of the port to the thread end, as Ruger lists it. x runs from the breech face
// (the platform's barrel starts there), y from the bore. Model x = (px - 800) * 0.6165, y = (92.5 - py) * 0.6165.
// The PC Carbine is not built like the Scorpion the carbine platform is drawn after: it is laid out like a large
// 10/22. A one-piece glass-filled nylon stock holds the aluminium receiver (rail on top, the port and the slot of the
// oversized charging handle on the right), Ruger's 10/22-pattern trigger housing hangs under it with the cross-bolt
// safety in the front of the guard and the bolt lock just ahead of it, and the magazine goes up through an
// interchangeable magazine well with the release at its front. The barrel and forend come off as one takedown
// assembly: a knurled ring at the back of the barrel, a forend with a short Picatinny rail under its front, a heavy
// fluted barrel with the ghost ring rear sight on its unfluted back section and the protected blade at its front.
// Drawn only when the build's firearm is the PC Carbine (or one of its factory parts is on); its own stock, barrel
// and forend cannot be swapped (real_fit_parts.js).
var GSX_RPC = {
  id: "ruger-pc-carbine-19102",
  railTop: 21, railX0: -155.5, railX1: 13,
  // the forend's accessory rail (under its front, teeth down) and where a light or grip sits on it
  fx0: 220.5, fx1: 262, fy: 33.7,
  // sling swivel studs: under the butt and under the forend, where the strap's loops hang
  studR: [-373, -129.6], studF: [205, -37.2],
  hw: 15.5,                                   // receiver half width
  mag: { tilt: -15, px: -17.3, py: -70.4 }      // magazine: raked 15 degrees, turned about the front of its mouth
};
function gsxRpcOn(t) {
  if (!t) return false;
  if (t.firearmId === GSX_RPC.id) return true;
  var c = t.picks && typeof il === "function" ? il(t, "stock") : null;
  return !!(c && c.p && c.p.gsxOnlyFa === GSX_RPC.id);
}
function gsxRpcTry(name, fn) { return gsxPs90Try("rpc-" + name, fn); }
function gsxRpcSolid(list) { list.forEach(function (o) { if (o.geo && o.geo.userData) o.geo.userData.gsxSolid = true; }); return list; }
// the magazine and the cuts it passes through lean 4 degrees across the gun (x moves 0.07 mm per mm of z): faces that
// run straight across are seen exactly edge-on in the side views, and an edge-on face up to ~7 mm inside a wall wins
// the depth test as a hairline (see the artifacts notes); leaned, they stay hidden behind the stock and well
var GSX_RPC_LEAN = 0.07;
function gsxRpcShear(s, k) {
  var b = s.b, e = Math.abs(k) * Math.max(Math.abs(b[2]), Math.abs(b[5]));
  return { f: function (x, y, z) { return s.f(x - k * z, y, z); }, b: [b[0] - e, b[1], b[2], b[3] + e, b[4], b[5]] };
}
function gsxRpcLeanGeo(g) { g.applyMatrix4(new ut().set(1, 0, GSX_RPC_LEAN, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)); return g; }
// where an optic (which 0) or a magnifier (which 1) sits by default: the optic's mount centred on the receiver
// rail a little behind its middle, the magnifier behind a dot
function gsxRpcX(t, span, which) {
  var P = function (v) { return Math.round((v - 5) / 10) * 10 + 5; }, c = -80;
  if (!which) {
    var j = il(t, "magnifier"), W = il(t, "optic");
    if (j && W && W.tags && W.tags.indexOf("dot") >= 0) c = -45;
    return P(c - (span[0] + span[1]) / 2);
  }
  return P(-118 - (span[0] + span[1]) / 2);
}
// a light or grip on the forend's rail: centred on it
function gsxRpcRailX(span) { return Math.round((241 - (span[0] + span[1]) / 2 - 5) / 10) * 10 + 5; }
// soft inside test of a convex polygon (counter-clockwise), with a border of width e
function gsxRpcIn(P, x, y, e) {
  var v = 1;
  for (var i = 0; i < P.length; i++) {
    var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var d = ((x - a[0]) * -dy + (y - a[1]) * dx) / L;   // > 0 inside (left of a->b)
    v *= gsxSm(d / e + 0.5);
  }
  return v;
}
// distance to a polyline (open)
function gsxRpcSeg(P, x, y) {
  var m = 1e9;
  for (var i = 0; i < P.length - 1; i++) {
    var a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    var u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
    m = Math.min(m, Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy));
  }
  return m;
}

// ---------- receiver: the side profile (the rear chamfered at 36.5 degrees, the front boss ahead of the rail), the
// port with the bolt behind it, the charging handle's slot on both sides, the barrel's seat in the front face
function gsxRpcRcvShape() {
  return gsxShape([[-200, -24, 0], [45, -24, 0], [45, 17.6, 1.6], [43.4, 19.6, 1.2], [21.2, 19.6, 1.2], [19.2, 18.1, 1.2], [12.6, 18.1, 0.5], [12.6, 15, 0],
    [-170, 15, 0], [-200, -12, 0]], 0, 0.3);
}
function gsxRpcReceiver() {
  var S = GSXS, R = GSX_RPC;
  var body = S.extrude(gsxRpcRcvShape(), R.hw, 1.0);
  // the rail's foot at the rear, cut back with the chamfer like the rest of the receiver
  body = S.union(body, S.box(-166, -155, 14, 20.6, -10.6, 10.6, 0.4));
  body = S.inter(body, S.plane(-0.74, 1, 0, 136.0));
  var slot = gsxShape([[-97.5, -9.3, 5.9], [-47.5, -9.3, 5.9], [-47.5, 2.8, 5.9], [-97.5, 2.8, 5.9]], 0, 0.2);
  var cuts = [
    S.box(-106, 8, -10.2, 10.8, -12, 12, 1.5),                      // bolt cavity
    S.cyl("x", -1, 47, 0, 0, 10.7, 0),                               // barrel seat
    S.box(-36.5, 6.8, -10, 10.5, 11, 20, 2.0),                       // ejection port
    S.box(-38.2, 8.5, -11.6, 12.1, 14.6, 20, 1.6),                   // its chamfered mouth
    S.extrude(slot, 4.2, 0.4, 15.4), S.extrude(slot, 4.2, 0.4, -15.4)  // charging handle slots
  ];
  body = S.sub.apply(null, [body, 0.3].concat(cuts));
  return gsxPart().sdf("receiver", body, 0.45, { lip: 1.1 })
    .kit("receiver", Gr(R.railX0, R.railX1, R.railTop, { phase: Ba.RAIL_PHASE, neck: 6 }))
    .out();
}
// bolt: the steel block behind the breech, its face at the breech face, with the extractor on the right
function gsxRpcBolt() {
  var k = new U();
  k.add("gsxNitride", z(-92, 0, -9.4, 9.8, -11.6, 11.6, 1.2));
  k.add("steel", X(-20, 4.5, -2.6, -0.4, 11.4, 11.9), X(-30, -19, -2.2, -1.0, 11.4, 11.95), Q(1.3, 11.3, 12.0, -25, -1.5, 14));
  return k.build();
}
// recoil spring and guide rod behind the bolt
function gsxRpcSpring() {
  var k = new U(), m = [];
  for (var x = -166; x < -94; x += 4.2) m.push(le(4.6, x, x + 2.2, 2, 0, 12));
  k.add("steelBright", bt(m), le(4.0, -166, -94, 2, 0, 12));
  k.add("steel", le(2.2, -168, -92, 2, 0, 12));
  return k.build();
}
// charging handle: the oversized round knob on its stem through the slot, a ring round a dished face
function gsxRpcCh() {
  var S = GSXS, cx = -47.5, cy = -3.25;
  var knob = S.cyl("z", 15.2, 26.8, cx, cy, 6.6, 1.2);
  knob = S.sub(knob, 0.4, S.cyl("z", 25.8, 30, cx, cy, 4.4, 0.6), S.cyl("z", 23.5, 30, cx, cy, 1.4, 0));
  var stem = S.cyl("z", 9.5, 16, cx, cy, 3.4, 0.5);
  return gsxPart().sdf("black", S.union(knob, stem), 0.25, { lip: 1.0 }).out();
}

// ---------- the stock: one moulding from the butt to the takedown joint, traced off the photo. The walls come up the
// receiver's sides to the line in the photo; a groove outlines the panel on the butt, the grip carries a stippled
// field, a dish lies at the top of the wrist, and the butt's swivel stud is moulded in under the toe line
var GSX_RPC_ST = {
  out: [[-436.5, -19.0, 2.5], [-414, -18.95, 0], [-350, -18.3, 0], [-300, -17.7, 0], [-262, -17.2, 0], [-246, -17.1, 3], [-241.7, -18.4, 0],
    [-236.7, -21.5, 0], [-231.8, -23.3, 0], [-224.4, -24.3, 3], [-217, -22.6, 0], [-212.1, -20.0, 0], [-207.1, -16.3, 0], [-171, 9.5, 1.2],
    [-168, 6.5, 0], [-165, 4.6, 0], [-160, 3.3, 0], [-155, 2.0, 0], [-150, 0.9, 0], [-140, -1.0, 0], [-130, -2.1, 0], [-110, -2.5, 0],
    [-107, -2.8, 1.5], [-104.5, -4.8, 0], [-102.5, -7.6, 0], [-100.5, -9.8, 0], [-98, -11.2, 1.5], [-95, -11.6, 0], [-40, -11.8, 0],
    [3, -12.1, 2], [6, -10.2, 0], [8.5, -6.8, 0], [10.5, -3.8, 0], [12.5, -2.0, 0], [15, -1.2, 0], [18, -0.9, 0], [45.5, -0.9, 0.8],
    [45.5, -46.1, 1.2], [14.5, -46.1, 0], [-57, -46.3, 0], [-152, -46.4, 0], [-160.3, -46.5, 0], [-165.2, -47.3, 3], [-170.2, -47.9, 0],
    [-175.1, -49.7, 0], [-180, -52.9, 0], [-185, -55.8, 0], [-189.9, -60.3, 0], [-194.8, -64.5, 0], [-199.7, -69.9, 0], [-204.7, -77.5, 0],
    [-207.1, -81.9, 0], [-209.6, -86.6, 0], [-212.1, -93.7, 0], [-214.5, -102.7, 0], [-217, -106.4, 2], [-224.4, -108.5, 0],
    [-231.8, -107.25, 0], [-236.7, -105.9, 0], [-244.1, -104.0, 0], [-249.1, -103.0, 0], [-251.5, -101.5, 0], [-254, -99.8, 0],
    [-256.5, -97.8, 0], [-258.9, -96.6, 0], [-261.4, -93.5, 0], [-264, -92.9, 3], [-266.3, -92.8, 0], [-300, -103.6, 0], [-340, -117.4, 0],
    [-362, -122.6, 0], [-380, -130.6, 0], [-409.4, -140.3, 0], [-416, -142.6, 3], [-436.5, -142.9, 2.5]],
  // the butt's panel groove (rear, bottom, front) and the grip's stippled field (counter-clockwise)
  groove: [[-420.2, -18], [-391.5, -68.3], [-285.6, -59.1], [-276.4, -18]],
  grip: [[-254, -93.5], [-217.5, -92], [-187, -43.5], [-213, -25.5]],
  nose: [-250, -32, 14]            // the butt's raised side ends in a rounded nose over the wrist
};
function gsxRpcStW(x, y) {
  var hb = gsxLerp(21, 19.5, gsxSm((x + 430) / 140)), hf = gsxLerp(16, 17, gsxSm((x + 215) / 45));
  var N = GSX_RPC_ST.nose, u = (y - N[1]) / N[2];
  var xb = y > N[1] - N[2] ? N[0] + N[2] * Math.sqrt(Math.max(0, 1 - u * u)) : N[0] + (y - N[1] + N[2]) * 0.348;
  var w = gsxLerp(hf, hb, gsxSm((xb - x) / 3.5 + 0.5));
  w = gsxLerp(w, 15, gsxSm((-45 - y) / 15) * gsxSm((x - xb) / 4) * gsxSm((-168 - x) / 10));
  var gd = gsxRpcSeg(GSX_RPC_ST.groove, x, y);
  w -= 0.5 * Math.exp(-gd * gd / 0.35);
  var f = gsxRpcIn(GSX_RPC_ST.grip, x, y, 1.0);
  return w - 0.45 * f;
}
function gsxRpcStR(x, y) {
  var r = gsxLerp(6.5, 4.5, gsxSm((x + 250) / 40));
  r = gsxLerp(r, 1.1, gsxSm((x + 180) / 12) * gsxSm((y + 18) / 6));
  r = gsxLerp(r, 3.0, gsxSm((x + 165) / 10) * gsxSm((-30 - y) / 6));
  return gsxLerp(r, 1.0, gsxSm((x - 36) / 6));
}
function gsxRpcStock() {
  var S = GSXS;
  var st = S.extrude(gsxShape(GSX_RPC_ST.out, 0, 0.4), gsxRpcStW, gsxRpcStR);
  var cuts = [
    S.inter(S.extrude(gsxRpcRcvShape(), GSX_RPC.hw + 0.1, 0), S.plane(-0.74, 1, 0, 136.4)),   // the receiver's bed
    S.box(-153.2, -85.8, -60, -23.5, -6.6, 6.6, 0),                                            // the trigger housing
    gsxRpcShear(S.extrude(gsxShape(gsxRpcMagPoly(-72, -20, 0.4), 0, 0.3), 11.8, 0), GSX_RPC_LEAN)                        // the magazine's way up
  ];
  st = S.sub.apply(null, [st, 0.4].concat(cuts));
  var stud = S.union(S.cyl("y", -136.5, -128, GSX_RPC.studR[0], 0, 2.7, 0.5),
    S.sub(S.cyl("z", -2.4, 2.4, GSX_RPC.studR[0], -134.6, 3.2, 0.6), 0, S.cyl("z", -4, 4, GSX_RPC.studR[0], -134.6, 1.5, 0)));
  var G = GSX_RPC_ST.grip;
  var tex = function (x, y, zz, nx, ny, nz) {
    if (Math.abs(nz) < 0.55 || x > -180 || x < -260 || y > -24) return null;
    var f = gsxRpcIn(G, x, y, 1.2);
    return f > 0.02 ? [1, 0, 0.85, f] : null;
  };
  var pp = gsxRpcPad();
  return gsxRpcSolid(gsxPart().sdf("furniture", st, 0.6, { lip: 1.25, tex: tex }).sdf("steel", stud, 0.25, { lip: 1.0 })
    .sdf("rubber", pp[0], 0.6, { lip: 1.2 }).sdf("polymer", pp[1], 0.6, { lip: 1.2 }).out());
}
// buttpad (soft rubber, ribbed across its back) and the one 1/2-inch spacer fitted
function gsxRpcPad() {
  var S = GSXS;
  var o = gsxShape([[-469.2, -23.5, 4], [-450.5, -19.5, 0], [-450.5, -142.6, 0], [-469.2, -138.8, 4]], 0, 0.3);
  var pad = S.extrude(o, 21.2, 4.0);
  var rib = [];
  for (var y = -48; y > -126; y -= 4.1) rib.push(S.box(-475, -467.6, y - 1.0, y + 1.0, -30, 30, 0.6));
  pad = S.sub.apply(null, [pad, 0.5].concat(rib));
  var sp = gsxShape([[-450.6, -19.2, 0], [-436.4, -19.0, 0], [-436.4, -142.9, 0], [-450.6, -142.7, 0]], 0, 0.3);
  var spacer = S.sub(S.extrude(sp, 21.1, 2.4), 0.4, S.box(-449.4, -437.8, -136.8, -27.8, 20.4, 30, 0.8), S.box(-449.4, -437.8, -136.8, -27.8, -30, -20.4, 0.8));
  return [pad, spacer];
}

// ---------- forend: from the takedown joint to the nose, the bottom rising 2.5 degrees, the barrel lying in its
// channel, a stippled field on each side inside a raised border, the short rail under the nose and the stud ahead of it
var GSX_RPC_FE = {
  out: [[45.6, -0.9, 0.8], [270.5, -0.9, 2.5], [273.6, -4.5, 2], [272.6, -11, 0], [271.3, -13.9, 0], [270, -16.7, 0], [267.6, -23.8, 1.5],
    [264.5, -28.5, 0.8], [220.2, -28.5, 0.8], [218.4, -36.5, 0.8], [45.6, -44.2, 1.2]],
  field: [[56, -3.3], [76, -29.3], [256, -21.6], [260.5, -12], [257.5, -3.3]]
};
function gsxRpcFeW(x, y) {
  var w = gsxLerp(18.4, 17.0, gsxSm((x - 60) / 200));
  var F = GSX_RPC_FE.field;
  // the field's border: soft inside test of the (convex) field, 0.5 mm down
  return w - 0.5 * gsxRpcIn(F, x, y, 1.0);
}
function gsxRpcForend() {
  var S = GSXS, R = GSX_RPC;
  var fe = S.extrude(gsxShape(GSX_RPC_FE.out, 0, 0.35), gsxRpcFeW, function (x, y) { return gsxLerp(1.0, 3.6, gsxSm((x - 47) / 8)); });
  fe = S.sub(fe, 0.6, S.cyl("x", 40, 280, 0, 0, 11.2, 0));
  var stud = S.union(S.cyl("y", -43.5, -36, R.studF[0], 0, 2.6, 0.5),
    S.sub(S.cyl("z", -2.3, 2.3, R.studF[0], -42.7, 3.0, 0.6), 0, S.cyl("z", -4, 4, R.studF[0], -42.7, 1.45, 0)));
  var F = GSX_RPC_FE.field;
  var tex = function (x, y, zz, nx, ny, nz) {
    if (Math.abs(nz) < 0.55 || y > -2 || x < 54) return null;
    var f = gsxRpcIn(F, x, y, 1.4);
    return f > 0.02 ? [1, 0, 0.85, f] : null;
  };
  return gsxRpcSolid(gsxPart().sdf("furniture", fe, 0.6, { lip: 1.2, tex: tex })
    .sdf("steel", stud, 0.25, { lip: 1.0 })
    .kit("black", Gr(R.fx0, R.fx1, R.fy, { roll: 180, phase: Ba.RAIL_PHASE, neck: 6 }))
    .out());
}

// ---------- barrel: the heavy unfluted back section under the rear sight, a short taper, six straight flutes ending
// under the front sight, the 1/2x28 tenon; the thread protector (knurled, a ring groove at its back) when nothing is
// on the muzzle. The knurled ring at the back of the barrel is the barrel-nut part.
function gsxRpcBarrel(prot) {
  var L = 409.4, sh = 395.4;
  var prof = [[0, 4.6], [0, 10.0], [1, 10.5], [44, 10.5], [44, 10.0], [124, 10.0], [134, 8.9], [sh, 8.9], [sh, 6.3], [L - 0.8, 6.3], [L, 5.5], [L - 1, 4.6], [0, 4.6]];
  var b = fe(prof, 0, 0, 48), fl = [];
  for (var k = 0; k < 6; k++) fl.push(Ft(z(136, 372, 7.5, 11.5, -1.55, 1.55, 1.55, 3), 50 + k * 60));
  b = Qe(b, bt(fl));
  var g = new U().add("gsxNitride", b);
  if (prot) {
    var p = [[sh + 0.1, 0], [sh + 0.1, 8.7], [sh + 0.6, 9.1], [sh + 1.6, 9.1], [sh + 1.6, 8.5], [sh + 2.6, 8.5], [sh + 2.6, 9.1]];
    for (var x = sh + 3.6; x < 409.2; x += 1.15) p.push([x, 9.1], [x + 0.35, 8.75], [x + 0.75, 9.1]);
    p.push([410.0, 9.1], [410.8, 8.3], [410.8, 0]);
    g.add("black", fe(p, 0, 0, 40));
  }
  return g.build();
}
// the knurled ring at the back of the barrel (straight knurl)
function gsxRpcCollar() {
  var k = new U(), m = [];
  k.add("black", it(13.7, 10.6, 47.4, 56.2, 0, 0, 48));
  for (var a = 0; a < 360; a += 7.5) m.push(Ft(X(47.9, 55.7, 13.5, 14.2, -0.55, 0.55), a));
  k.add("black", bt(m));
  return k.build();
}

// ---------- sights: the ghost ring rear on its stepped base on the barrel's back section, and the protected blade
// at the front: a base on the barrel, two wings with the slanted back, the blade between them
function gsxRpcRear() {
  var S = GSXS;
  var base = S.extrude(gsxShape([[77.6, 9.0, 0], [79.2, 16.6, 1], [84.5, 16.8, 0.8], [85.2, 21.5, 0.8], [100.2, 21.8, 1.5], [102.5, 23.0, 1.5], [105.6, 22.6, 1.2],
    [106.6, 17.2, 0.8], [116.4, 17.0, 1.2], [118.2, 9.0, 0]], 0, 0.2), function (x, y) { return y > 18 ? 5.6 : 7.0; }, 0.9);
  base = S.sub(base, 0.2, S.cyl("x", 70, 125, 0, 0, 10.05, 0));
  var ring = S.sub(S.cyl("x", 87.6, 92.2, 28.8, 0, 5.8, 0.9), 0.3, S.cyl("x", 85, 95, 28.8, 0, 2.2, 0));
  var stem = S.box(87.2, 98.5, 20.5, 25.2, -2.8, 2.8, 0.8);
  var knob = S.cyl("z", -7.8, 7.8, 95.5, 18.6, 2.4, 0.5);
  return gsxPart().sdf("black", S.union(base, ring, stem, knob), 0.25, { lip: 1.1 }).out();
}
function gsxRpcFront() {
  var S = GSXS;
  var base = S.box(368.6, 394.2, 6.5, 12.6, -5.6, 5.6, 1.0);
  base = S.sub(base, 0.2, S.cyl("x", 360, 400, 0, 0, 8.95, 0));
  var wing = gsxShape([[369.6, 9.0, 0], [371.2, 12.2, 2], [377.8, 25.0, 2], [380.6, 29.3, 1.5], [391.2, 29.3, 1.2], [393.1, 27.6, 1], [393.4, 9.8, 0.8]], 0, 0.2);
  var wings = S.union(S.extrude(wing, 1.0, 0.45, 4.5), S.extrude(wing, 1.0, 0.45, -4.5));
  wings = S.sub(wings, 0.2, S.box(375, 396, 20.9, 22.1, -7, 7, 0.4));
  var blade = S.extrude(gsxShape([[379.5, 11, 0], [383.2, 26.2, 0.6], [386.8, 26.2, 0.6], [388.5, 11, 0]], 0, 0.15), 0.9, 0.3);
  return gsxPart().sdf("black", S.union(base, wings, blade), 0.22, { lip: 1.1 }).out();
}

// ---------- trigger group: the 10/22-pattern housing's guard (traced: the bow and the opening), its front block with
// the cross-bolt safety, the curved trigger, the bolt lock lever ahead of the guard
var GSX_RPC_TG = {
  out: [[-152.6, -44, 0], [-152.4, -47.6, 1], [-150.9, -48.1, 1.5], [-148.7, -50.2, 1.5], [-147.4, -52.2, 1.5], [-146.5, -54.8, 2], [-146.4, -62.5, 2],
    [-145.6, -65.4, 1.5], [-144.6, -67.5, 1.5], [-143.8, -68.9, 1.5], [-141.4, -71.6, 2], [-138, -73.9, 2], [-133.1, -75.6, 2], [-126.5, -77.0, 2],
    [-118.2, -77.8, 2], [-115.3, -77.8, 2], [-112.6, -77.5, 2], [-109.3, -76.4, 2], [-105.5, -73.9, 2], [-103.4, -71.9, 2], [-100, -67.5, 2],
    [-95.9, -62.7, 2], [-90.5, -56.0, 1.5], [-88.6, -53.6, 1], [-86.8, -51.5, 1], [-86.4, -44, 0]],
  hole: [[-141.5, -52.6, 0.5], [-142.7, -54.4, 1], [-143.4, -57.7, 1.5], [-143.9, -59.5, 1.5], [-143.6, -62, 1.5], [-142.8, -64.3, 1.5], [-142, -66.2, 1.5],
    [-139.8, -68.9, 1.5], [-137.5, -70.5, 1.5], [-134, -72, 1.5], [-127.7, -73.5, 2], [-119.65, -74.75, 2], [-114.9, -74.85, 2], [-112.5, -74.4, 2],
    [-109.6, -73.2, 2], [-107.1, -71.5, 2], [-104.65, -68.8, 2], [-103.3, -66.1, 2], [-102.5, -63.2, 2], [-102.3, -59.1, 2], [-102.7, -57.1, 2],
    [-103.3, -55.4, 2], [-104.65, -53.1, 2], [-105.9, -51.5, 2], [-107.2, -50.2, 2], [-109, -49, 2], [-110.3, -48.2, 1.5], [-112, -47.6, 1.2],
    [-114.3, -47.2, 0.8], [-116, -47.7, 1], [-118.9, -48, 2], [-121, -48.65, 2], [-123.2, -49.3, 2], [-125, -49.9, 2], [-127.3, -50.7, 2],
    [-129.6, -52.35, 2], [-131.5, -53.9, 1.5], [-132.8, -55.5, 0.5], [-136, -53.6, 0.5]],
  trig: [[-141.6, -45, 0], [-141.3, -53.1, 0.5], [-139.7, -54.3, 0.5], [-138.7, -54.7, 0.5], [-139.6, -56.4, 1], [-140.2, -57.9, 1], [-138.6, -60.2, 1.5],
    [-137.7, -62.8, 2], [-136.6, -66.2, 2], [-134.8, -69.1, 1.5], [-133.1, -70.6, 1], [-131.7, -71.55, 0.8], [-130.6, -70.6, 0.8], [-130.8, -69.4, 1],
    [-132.2, -67.4, 2], [-133.3, -64.8, 2], [-134.0, -61.5, 2], [-133.7, -58.4, 2], [-132.8, -56, 1.5], [-131.3, -53.8, 1], [-130.6, -45, 0]],
  lock: [[-89.4, -46.6, 0], [-88.4, -50.4, 1], [-86.9, -53.1, 1], [-85.2, -54.0, 1], [-79.8, -51.8, 1.5], [-77, -51.2, 1.5], [-70.5, -51.1, 1.2],
    [-69.4, -50.2, 1], [-68.7, -47.4, 0.8], [-69.6, -46.6, 0]],
  safety: [-97.8, -52.0, 3.1, 4.1]
};
function gsxRpcGuard() {
  var S = GSXS, T = GSX_RPC_TG;
  var sh = S.shape([S.fillet(T.out), S.fillet(T.hole)], 0.25);
  var g = S.extrude(sh, function (x, y) { return 5.0 + 1.3 * gsxSm((x + 108) / 8); }, 1.2);
  var s = T.safety;
  g = S.blend(0.8, g, S.cyl("z", -6.9, 6.9, s[0], s[1], s[3], 0.5));
  return gsxPart().sdf("polymer", g, 0.3, { lip: 1.2 })
    .kit("polymer", q(N([[-152.4, -47], [-86.6, -47], [-86.6, -24.5], [-152.4, -24.5]], 1.5), -6.3, 6.3, 0.6))
    .out();
}
function gsxRpcTrigger(mat) {
  var S = GSXS;
  return gsxPart().sdf(mat || "black", S.extrude(gsxShape(GSX_RPC_TG.trig, 0, 0.2), 3.0, 0.8), 0.25, { lip: 1.0 }).out();
}
function gsxRpcSafety() {
  var s = GSX_RPC_TG.safety;
  return gsxPart().sdf("gsxNitride", GSXS.cyl("z", -8.2, 8.2, s[0], s[1], s[2], 0.7), 0.25, { lip: 1.0 })
    .kit("redAnodized", Q(s[2] + 0.12, -7.7, -7.25, s[0], s[1], 24)).out();
}
function gsxRpcLock() {
  var S = GSXS;
  return gsxPart().sdf("black", S.extrude(gsxShape(GSX_RPC_TG.lock, 0, 0.2), 2.6, 0.6), 0.25, { lip: 1.0 }).out();
}

// ---------- magazine well (interchangeable: Ruger's SR-Series and Security-9 well is the one fitted) with its flared
// mouth and the raised pad round the release at its front; the release button on both sides (it is reversible)
var GSX_RPC_MW = {
  out: [[-56.5, -38, 0], [-56.5, -62, 0.8], [-57.6, -63.3, 0.8], [-57.6, -68.6, 1.2], [-56, -70, 1.2], [-0.5, -70, 1.5], [2.4, -68, 1.2], [3.0, -65.5, 1],
    [2.2, -62.8, 1], [4.2, -58.6, 3], [8, -52, 4], [11.5, -47.6, 3], [14.6, -45.4, 0], [14.6, -38, 0]],
  pad: [-13, -46.4, 16.5, 8.6]
};
// the magazine's outline in the side view: walls raked back 15 degrees from the front of the well's mouth, as deep as
// Ruger's magazine (33.2 mm along the bore), from y0 up to y1
function gsxRpcMagPoly(y0, y1, g) {
  var M = GSX_RPC.mag, t = Math.tan(-M.tilt * Math.PI / 180), xf = function (y) { return M.px + (y - M.py) * t; };
  g = g || 0;
  return [[xf(y0) + g, y0, 0], [xf(y1) + g, y1, 0], [xf(y1) - 33.2 - g, y1, 0], [xf(y0) - 33.2 - g, y0, 0]];
}
function gsxRpcWell() {
  var S = GSXS, W = GSX_RPC_MW, P = W.pad;
  var w = function (x, y) {
    var dx = (x - P[0]) / P[2], dy = (y - P[1]) / P[3], pad = gsxSm((1 - Math.sqrt(dx * dx + dy * dy)) / 0.18);
    return 16.4 + 1.1 * gsxSm((-61.5 - y) / 1.2) + 1.5 * pad;
  };
  var mw = S.extrude(gsxShape(W.out, 0, 0.25), w, 1.0);
  mw = S.sub(mw, 0.5, gsxRpcShear(S.extrude(gsxShape(gsxRpcMagPoly(-80, -30, 0.35), 0, 0.25), 11.5, 0), GSX_RPC_LEAN));
  return gsxPart().sdf("polymer", mw, 0.4, { lip: 1.2 }).out();
}
function gsxRpcMagRel() {
  var S = GSXS, bs = gsxShape([[-21.8, -50.2, 4.3], [-2.4, -50.2, 4.3], [-2.4, -41.0, 4.3], [-21.8, -41.0, 4.3]], 0, 0.15);
  return gsxPart().sdf("black", S.union(S.extrude(bs, 1.6, 0.8, 17.6), S.extrude(bs, 1.6, 0.8, -17.6)), 0.25, { lip: 1.0 }).out();
}
// magazine: the steel body (black, the front of its sides bright, two witness slots) and the polymer base pad with
// its finger lip at the front, as traced off the 10-round magazine; more rounds make the body 2.5 mm a round longer
function gsxRpcMag(rounds) {
  var S = GSXS, n = Math.max(0, Math.min(40, (rounds || 10) - 10)) * 2.5, M = GSX_RPC.mag, t = Math.tan(-M.tilt * Math.PI / 180);
  var body = gsxRpcLeanGeo(q(N(gsxRpcMagPoly(-88.6 - n, -14), 1.2), -11.0, 11.0, 0.8));
  var strip = function (a, b, y0, y1, z0, z1) {
    var xf = function (y) { return M.px + (y - M.py) * t; };
    return q(N([[xf(y0) - b, y0], [xf(y0) - a, y0], [xf(y1) - a, y1], [xf(y1) - b, y1]]), z0, z1, 0);
  };
  var br = [];
  [[10.95, 11.15], [-11.15, -10.95]].forEach(function (zz) {
    br.push(strip(0.6, 7.6, -88 - n, -70.4, zz[0], zz[1]), strip(28.2, 29.4, -82, -72, zz[0], zz[1]), strip(17.4, 18.6, -82, -72, zz[0], zz[1]));
  });
  var pad = gsxShape([[-55.1, -88.2, 0.8], [-55.7, -91.6, 1], [-57.1, -96.6, 1.2], [-56.3, -98.2, 1.2], [-47.8, -98.7, 2], [-29.1, -97.9, 2], [-21.1, -96.6, 1.5],
    [-18.3, -95.3, 1.5], [-17.6, -93.7, 1], [-18.2, -90.4, 1], [-18.9, -88.8, 0.6], [-21.8, -88.4, 0.5], [-22.3, -87.4, 0]].map(function (p) {
      return [p[0] - n * t, p[1] - n, p[2]];
    }), 0, 0.2);
  return gsxPart().sdf("polymer", S.extrude(pad, 12.0, 1.6), 0.35, { lip: 1.1 }).kit("black", body).kit("steel", gsxRpcLeanGeo(bt(br))).out();
}
// the magazine's label point: on the near side of its body, low down, where the leader line can reach it
function gsxRpcMagAt(rounds) {
  var n = Math.max(0, Math.min(40, (rounds || 10) - 10)) * 2.5;
  return [-38 - n * 0.268, -85 - n, 11];
}
// sling: a two-point strap from the stud under the butt to the stud under the forend (the PC Carbine has no
// single-point mount); the padded sling as the wide comfort strap
function gsxRpcSling(style) {
  return gsxSlingRF(style === "padded" ? "comfort" : "std", GSX_RPC.studR, GSX_RPC.studF);
}
