// Gunsemble realism, break-action controls (2026-12-23): top lever, tang safety, trigger guard and trigger plate,
// for the over/under and the side-by-side. Drawn after Beretta's own 686 Silver Pigeon I photos (FA0195_2.png:
// a slim, round blued bow, a blued lever lying along the tang with a fluted thumb piece, a ribbed blued safety) and
// Stoeger's Coach Gun Supreme detail photo (CoachGunSingleTriggerDetail2.png: the same slim blued bow, curled into
// its tang under the grip; blued lever and trigger plate on the polished action). Shape only, no markings.
// The original drew the lever as a flat slab floating over the wrist, the guard as a band 6 to 8 mm deep with a
// long flat tang, and lever, guard and plate in the receiver's finish.
var GSX_BAC = {
  // the lever lies flat on the top strap to x knee, then along the tang's top at the wrist's slope (coe's angle)
  lever: { knee: -66.8, slope: 0.29167, thick: 3.6, curl: 1.2 },
  // the guard: its band's half thickness (side view) and half width, and the centre line of the bow from its front
  // root in the trigger plate to where it curls up into the tang (x, y below the plate's bottom n)
  guard: { half: 1.6, wide: 4.5, edge: 1.3,
    bow: [[-14.5, 1.5], [-13.6, -8], [-16.5, -20], [-24.5, -29.5], [-38, -34], [-52, -32.6], [-63.5, -26], [-70.5, -15], [-73, -6], [-75, -1.2]],
    tang: [-75, -126], screw: -118 }
};

// a smooth ramp: 0 below -w, u above w, rounded between (the lever's bend)
function gsxBacRamp(u, w) { return u <= -w ? 0 : u >= w ? u : (u + w) * (u + w) / (4 * w); }

// a closed outline of a band of half thickness h along polyline L (side view), with round ends
function gsxBacBand(L, h) {
  var n = L.length, nor = [], left = [], right = [];
  for (var i = 0; i < n; i++) {
    var a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    nor.push([-dy / l, dx / l]);
  }
  for (var j = 0; j < n; j++) { left.push([L[j][0] + nor[j][0] * h, L[j][1] + nor[j][1] * h]); right.push([L[j][0] - nor[j][0] * h, L[j][1] - nor[j][1] * h]); }
  var cap = function (p, nv, sgn) {
    var out = [], a0 = Math.atan2(nv[1], nv[0]);
    for (var k = 1; k < 8; k++) { var t = a0 + sgn * Math.PI * k / 8; out.push([p[0] + Math.cos(t) * h, p[1] + Math.sin(t) * h]); }
    return out;
  };
  return left.concat(cap(L[n - 1], nor[n - 1], -1), right.reverse(), cap(L[0], [-nor[0][0], -nor[0][1]], -1));
}

// a Catmull-Rom curve through the points, k pieces between each pair (the bow drawn as a smooth curve)
function gsxBacSpline(P, k) {
  var out = [], n = P.length;
  for (var i = 0; i + 1 < n; i++) {
    var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    for (var j = 0; j < k; j++) {
      var t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(function (c) { return 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3); }));
    }
  }
  out.push(P[n - 1].slice());
  return out;
}

// a field warped so that a part drawn flat follows y + dy(x): f(x, y - dy(x), z)
function gsxBacWarp(s, dy, lo, hi) {
  return { f: function (x, y, z) { return s.f(x, y - dy(x), z); }, b: [s.b[0], s.b[1] + lo, s.b[2], s.b[3], s.b[4] + hi, s.b[5]] };
}

function gsxBaLever(t, e) {
  var r = Ns[t];
  if (!r) return null;
  var n = r.sxs ? -28 : -22, a = r.recTop, K = GSX_BAC.lever;
  // plan view (x along the gun, z across): round boss over the spindle, the blade angling back to the right, the
  // broad thumb piece at its end (the original's outline)
  var S = GSXS.shape([GSXS.fillet([[n + 9, -4, 5], [n + 7, 7, 6], [n - 16, 8.5, 12], [-66, 15.2, 5], [-78.5, 14.8, 4.5], [-81, 7.5, 4], [-67, 2.2, 10], [n - 16, -7.5, 10], [n - 2, -9.5, 6]])], 0.2);
  var y0 = a + 0.2, y1 = y0 + K.thick, body = GSXS.extrudeY(S, y0, y1, 1.0);
  // flutes along the thumb piece's top
  var fl = [];
  for (var fz = 4.6; fz <= 13.4; fz += 2.2) fl.push(GSXS.capsule(-69.5, y1 + 0.18, fz, -79.5, y1 + 0.18, fz, 0.55));
  // (cut one by one: a union handed to sub can be sampled outside its own grid, which throws)
  var solid = GSXS.sub.apply(null, [body, 0.25].concat(fl));
  // bent down at the knee to lie on the tang, the thumb piece's end turned up a little for the thumb
  var dy = function (x) { return -K.slope * gsxBacRamp(K.knee - x, 4) + K.curl * gsxSm((-72 - x) / 10); };
  var P = gsxPart().sdf("blued", gsxBacWarp(solid, dy, -6, 1.5), 0.3, { lip: 1.0 });
  P.kit("blued", de(4.6, a - 14, a + .4, n, 0, 20));
  var out = P.out();
  if (e) {
    var M = new ut().makeTranslation(n, 0, 0).multiply(new ut().makeRotationY(Li(24))).multiply(new ut().makeTranslation(-n, 0, 0));
    out.forEach(function (o) { o.geo.applyMatrix4(M); });
  }
  return out;
}

// the safety and barrel selector on the tang: a ribbed slide on its plate, the selector's gold dot (the original's
// layout), in the tang's frame (coe)
function gsxBaSafety(t) {
  var e = Ns[t];
  if (!e) return null;
  var slide = GSXS.box(-101, -84, 2.0, 5.5, -4.6, 4.6, 1.4), gr = [];
  for (var x = -98.8; x <= -91; x += 2.4) gr.push(GSXS.capsule(x, 5.75, -5, x, 5.75, 5, 0.6));
  var M = coe(e), xf = function (g) { g.applyMatrix4(M); return g; };
  var P = gsxPart().sdf("blued", GSXS.sub.apply(null, [slide, 0.2].concat(gr)), 0.25, { lip: 1.0 }, xf);
  var plate = z(-104, -80, -1.5, .4, -5.5, 5.5, .6), dot = z(-88.6, -86.4, 5.0, 5.75, -1.5, 1.5, .5);
  plate.applyMatrix4(M); dot.applyMatrix4(M);
  P.kit("steel", plate).kit("gold", dot);
  return P.out();
}

// the trigger guard: a slim round bow from the trigger plate, curled up at the back into a tang that runs along
// the grip's underside to a rounded end held by a screw
function gsxBaGuard(t, e) {
  var r = Ns[t];
  if (!r) return null;
  var n = r.plateBot, bot = MW(t, e).bot, K = GSX_BAC.guard;
  var L = gsxBacSpline(K.bow.map(function (p) { return [p[0], n + p[1]]; }), 8);
  var bow = GSXS.extrude(GSXS.shape([gsxBacBand(L, K.half)], 0.2), K.wide, K.edge);
  // the tang: a strip along the stock's underside, a little into the wood, narrowing to its round end
  var T = [], x0 = K.tang[0], x1 = K.tang[1];
  for (var i = 0; i <= 24; i++) { var x = x0 + (x1 - x0) * i / 24; T.push([x, bot(x) - 0.6]); }
  var tw = function (x) { return K.wide - 1.0 * gsxSm((x0 - x) / (x0 - x1)); };
  var tang = GSXS.extrude(GSXS.shape([gsxBacBand(T, 1.4)], 0.2), function (x) { return tw(x); }, 1.1);
  var P = gsxPart().sdf("blued", GSXS.blend(1.6, bow, tang), 0.3, { lip: 1.0 });
  var sy = bot(K.screw);
  P.kit("steel", de(2, sy - 2.3, sy - 1.6, K.screw, 0, 14));
  return P.out();
}

// the trigger plate. Side-by-side: blued, showing as a dark strip under the action as on Stoeger's guns. Over/under:
// inlet flush into the action's bottom (the receiver now reaches down to the plate's underside, real_ba_rcv.js),
// narrow enough to stay inside the rounded belly, in the receiver's finish: from the side it no longer shows, as
// on Beretta's 686
function gsxBaPlate(res, t) {
  var e = Ns[t];
  if (!Array.isArray(res) || !e) return null;
  if (e.sxs) { res.forEach(function (o) { if (o && o.mat === "receiver") o.mat = "blued"; }); return res; }
  var w = e.half - GSX_BAR.edgeBelly - 0.6;
  return new U().add("receiver", z(_d + .2, 6, e.plateBot, e.recBot + 1, -w, w, 1.2, 2))
    .add("steel", de(2.4, e.plateBot - .35, e.plateBot + .2, -66, 0, 14), de(2.4, e.plateBot - .35, e.plateBot + .2, 0, 0, 14)).build();
}

// the side-by-side's extractor: one piece between the chambers, low in the middle of the breech (each barrel's part
// is one half), so it is hidden when the gun is shut and rises from the breech when it opens. The original laid a
// bright bar on the outside of each barrel's breech, where a side-by-side has none.
function gsxBaEject(t, e, r) {
  var n = Ns[t];
  if (!n || !n.sxs) return null;
  var s = Math.sign(n.bores[e][1]) || 1, z0 = s > 0 ? 0.05 : -3.4, z1 = s > 0 ? 3.4 : -0.05;
  var o = new U().add("steelBright", X(.3, 14, -8.2, -2.6, z0, z1), X(.05, 2.8, -9.4, -1.6, z0, z1));
  return r && o.transform(new ut().makeTranslation(-uLe, 0, 0)), o.build();
}
