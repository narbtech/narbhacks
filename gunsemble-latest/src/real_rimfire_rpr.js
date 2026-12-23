// Ruger Precision Rimfire (8400): the moulded chassis with its Quick-Fit butt, Ruger's AR-pattern grip and the
// 15-inch M-LOK handguard, traced off Ruger's own right-side product photo (ruger.com/productImages/8400/detail/1.jpg,
// 1500 x 363; shape only, no markings, logos or medallions drawn). Scale 0.667 mm a pixel: the scope base's
// Picatinny slots repeat every 15 px (10 mm), the handguard's M-LOK slots every 60 px (40 mm) and the handguard is
// 570 px long (15 in), all three agree. x = 0.667 * px - 528.4 puts the thread protector's end on the model's
// (437.4, 18 in from the breech at -20); y = 0.667 * (88.75 - py) puts the bore on the barrel's axis. The photo's
// butt sits at a mid length of pull (13.8 in; Ruger lists 12 to 15.5). Widths are not in the photo and are guessed.
// Ruger: glass-filled nylon chassis and butt, a flat Picatinny bag rider and a sling-tether window under the butt, a
// metal QD pocket, length of pull and comb height set by levers, a 45-degree reversible selector, an AR-pattern grip,
// a 15 in hard-anodized aluminium handguard with M-LOK slots on all four sides.
var GSX_RPRON = 0, GSX_RPRH = 0;   // the RPR chassis is fitted; Ruger's own bolt handle is fitted on it
var GSX_RPR = {
  // the rifle's magazines sit 35 mm further forward than the 10/22 layout's (the photo's well runs -49..-2)
  magDx: 35,
  // handguard: octagon 40.4 mm across the flats, on the bore, from the receiver's front to 371 (the photo's end);
  // slots 31.8 x 7.6 on every face, 7 a face from x 59.6 every 40.1 (read off the photo)
  hg: { x0: 0.5, x1: 371, a: 20.2, ri: 16.4, s0: 59.6, n: 7, pitch: 40.1, len: 31.8, sw: 7.6 },
  hgBot: -20.2,
  // the chassis: nose under the handguard, magazine well, guard, the seam over the grip, the neck rising to the
  // receiver's tang, the arm the butt slides on (under the comb, into the butt plate's bracket)
  chassis: [[1.0, 0.0, 0.8], [1.0, -20.4, 0], [24.0, -20.4, 1.0], [28.0, -24.0, 2.0], [26.0, -30.0, 2.0], [16.0, -30.5, 3.0],
    [-1.0, -47.5, 2.0], [-4.0, -52.5, 2.0], [-50.0, -54.0, 0], [-96.0, -55.8, 4.0], [-101.5, -57.5, 3.0], [-104.9, -60.9, 0],
    [-112.9, -76.2, 3.0], [-162.0, -76.2, 3.0], [-168.5, -72.0, 0], [-219.6, -30.8, 1.0], [-240.3, -30.8, 3.0],
    [-249.6, -33.5, 2.0], [-279.6, -61.5, 3.0], [-292.9, -70.9, 2.0], [-298.3, -72.2, 0], [-360.0, -72.5, 0],
    [-392.0, -70.0, 0], [-452.0, -68.0, 1.0], [-458.0, -68.0, 0], [-458.0, -40.0, 0], [-405.0, -39.5, 0], [-312.0, -39.5, 0],
    [-299.6, -28.8, 2.0], [-278.9, -10.2, 3.0], [-262.3, -10.2, 1.0], [-257.6, -6.2, 1.0], [-224.9, -6.2, 2.0],
    [-215.6, -3.5, 2.0], [-192.0, 1.5, 3.0], [-170.0, 0.5, 0]],
  guard: [[-159.5, -50.0, 4.0], [-155.0, -45.5, 3.0], [-131.0, -45.5, 4.0], [-121.0, -53.5, 3.0], [-108.5, -54.5, 3.0],
    [-108.5, -61.5, 0], [-115.5, -71.5, 4.0], [-153.5, -71.5, 4.0], [-159.5, -66.0, 4.0]],
  // the arm's three windows (the last with the slanted strut behind it)
  wins: [[[-432.5, -51.0, 3.4], [-411.5, -51.0, 3.4], [-411.5, -58.0, 3.4], [-432.5, -58.0, 3.4]],
    [[-358.0, -48.5, 1.5], [-334.0, -48.5, 1.5], [-334.0, -56.5, 1.5], [-358.0, -56.5, 1.5]],
    [[-313.6, -45.5, 1.5], [-301.5, -45.5, 1.5], [-301.0, -57.0, 1.5], [-329.0, -57.5, 1.5]]],
  grip: [[-161.0, -40.0, 0], [-166.9, -77.5, 2.0], [-195.6, -132.9, 3.0], [-192.9, -138.2, 0], [-192.9, -142.9, 1.5],
    [-196.9, -145.6, 2.0], [-220.2, -141.6, 0], [-236.9, -136.2, 0], [-249.6, -132.0, 3.0], [-246.9, -124.2, 2.0],
    [-236.3, -103.6, 0], [-225.6, -87.5, 0], [-217.6, -76.9, 0], [-213.6, -73.5, 3.0], [-206.9, -61.5, 4.0],
    [-206.9, -48.0, 4.0], [-211.6, -40.2, 3.0], [-217.6, -38.9, 2.0], [-221.0, -33.0, 1.0], [-221.0, -28.0, 0], [-161.0, -28.0, 0]],
  // the grip's stippled panel (corners read off the photo)
  gripPanel: [[-213.0, -78.0, 5.0], [-183.5, -80.0, 5.0], [-205.5, -128.5, 5.0], [-236.0, -127.0, 5.0]],
  // the comb: a flat-topped cheek piece over a tower that clamps round the arm and reaches below it (rear edge
  // slanting from -411/-22 to -392/-85, front edge straight down at -363), read off the photo on a millimetre grid
  comb: [[-411.5, -8.0, 0], [-409.0, -2.4, 3.0], [-308.0, -2.0, 3.0], [-306.0, -6.0, 0], [-306.0, -26.5, 0], [-310.0, -31.2, 2.0],
    [-363.0, -31.5, 1.2], [-363.5, -80.0, 0], [-368.0, -85.0, 2.5], [-391.0, -85.0, 2.5], [-411.5, -23.0, 2.0]],
  plate: [[-455.7, -10.2, 1.5], [-457.0, -8.8, 1.0], [-465.0, -8.8, 0], [-465.0, -124.0, 0], [-459.0, -121.6, 1.0], [-455.7, -118.0, 1.0]],
  bracket: [[-456.5, -36.0, 0], [-447.0, -36.0, 2.0], [-447.0, -77.0, 2.0], [-456.5, -77.0, 0]],
  // under the arm: the column with the comb's lever, the tether window, the bag rider with its slots
  lower: [[-455.8, -92.0, 0], [-448.4, -95.5, 2.0], [-430.4, -96.9, 1.5], [-417.7, -86.2, 1.5], [-393.0, -86.2, 1.0],
    [-391.0, -84.2, 1.0], [-391.0, -73.0, 0], [-360.3, -73.0, 0], [-366.0, -80.0, 1.0], [-366.3, -90.9, 2.0], [-398.3, -121.6, 1.5],
    [-459.0, -121.6, 0], [-455.8, -118.0, 0]],
  tether: [[-426.3, -100.2, 1.0], [-417.7, -92.2, 1.0], [-383.7, -92.2, 1.5], [-379.0, -95.5, 1.5], [-382.3, -99.5, 1.0], [-397.0, -100.5, 1.0]],
  rider: [-432, -422, -412, -402],
  qd: [-448.0, -110.6],
  pad: [[-465.0, -7.5, 0], [-483.0, -7.5, 2.0], [-487.0, -8.8, 2.0], [-489.7, -14.2, 3.0], [-489.7, -30.8, 0], [-488.4, -48.2, 0],
    [-487.0, -68.2, 0], [-485.7, -86.9, 0], [-484.4, -105.6, 0], [-483.0, -111.6, 0], [-483.0, -129.6, 3.0], [-480.4, -133.6, 3.0],
    [-470.4, -133.6, 2.0], [-466.4, -129.6, 2.0], [-465.0, -124.0, 0]],
  selector: [-173.3, -30.0],
  // bolt handle (read off the photo): it leaves the bolt at x -106.5 just under the scope base, runs out past the
  // chassis side and drops nearly straight to a pear-shaped knob whose round end sits over the guard's front (knob
  // -129..-105 across, its bottom at y -52.5), the flat end face with a hex socket turned down and back
  handle: { x: -106.5, elbow: [-107.1, 3.0, 21.5], neck: [-110.1, -21.5, 26.0], ball: [-118.0, -41.5, 31.5], r: 11.5, face: 8.6 },
  // the loading port: a round-ended window on the right, x -59..-13, y -1.3..10.3 (the 10/22-layout receiver's is
  // an open slot -112..-42 reaching over the top)
  port: [-59, -13, -1.3, 10.3]
};
function gsxRprOn(l) { return !!(l && l.p && l.p.gsxRpr); }
// the receiver's channel, the magazine well's mouth and the bolt handle's notch (the model's handle at -162..-140)
function gsxRprCuts(S) {
  // the receiver's channel and the magazine well; Ruger's handle passes outside the chassis, any other handle (straight
  // out and 24 degrees down) gets a notch
  var c = [S.box(-196, 3, -21.6, 40, -14.4, 14.4, 0.6), S.box(-49.5, -6.0, -70, -44, -13.2, 13.2, 1.5)], hx = GSX_RPR.handle.x;
  if (!GSX_RPRH) c.push(S.box(hx - 15, hx + 15, -8, 12, 13.5, 30, 1.0));
  return c;
}
function gsxRprChassis() {
  var F = GSX_RPR, S = GSXS;
  var sh = S.shape([F.chassis, F.guard].concat(F.wins).map(function (l) { return S.fillet(l.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 0]; })); }), 0.3);
  // half widths: 18.5 round the action, narrowing along the neck to the 10.5 mm arm; the guard 6.5, flaring into
  // the chassis over 16 mm and into the grip at its back
  var w = function (x, y) {
    var body = gsxLerp(10.5, 18.5, gsxSs(-330, -200, x));
    var g = gsxSs(-46, -62, y) * (1 - gsxSs(-100, -88, x)) * gsxSs(-176, -158, x);
    return gsxLerp(body, 6.5, g);
  };
  var r = function (x, y) { return gsxLerp(2.2, 2.6, gsxSs(-330, -200, x)); };
  var body = S.extrude(sh, w, r);
  var cuts = gsxRprCuts(S), nb = cuts.length;
  // the side panel set in 1.2 mm above its V (a moulded chevron under the receiver); the step is a 45-degree slope,
  // since a square 1.2 mm step drew a dotted line of white specks along it
  [-1, 1].forEach(function (sd) {
    cuts.push({ f: function (x, y, z) {
      var v = x < -51.8 ? -7.4 - 8.8 * (x + 101.8) / 50 : -16.2 + 13.3 * (x + 51.8) / 50;
      return Math.max(((v - y) + (18.5 - sd * z)) * 0.7071, x - 0.5, -104 - x, 17.3 - sd * z);
    }, b: [-105, -17, sd > 0 ? 17 : -20, 1, 2, sd > 0 ? 20 : -17] });
    // two slanted pockets on the neck, 1.8 mm deep
    [[-290, -267], [-268, -246]].forEach(function (q) {
      cuts.push({ f: function (x, y, z) {
        var u = x - (q[0] + q[1]) / 2 - (y + 25.5) * 0.62;
        var zz = sd * z, wz = w(x, y);
        return Math.max(Math.abs(u) - 6.0, Math.abs(y + 25.5) - 7.0, wz - 1.8 - zz);
      }, b: [q[0] - 12, -34, sd > 0 ? 9 : -20, q[1] + 12, -17, sd > 0 ? 20 : -9] });
    });
    // the length-of-pull marks along the arm's window, top and bottom: 0.9 mm ticks every 2.4, 0.6 deep
    cuts.push({ f: function (x, y, z) {
      var u = x + 357, k = Math.max(0, Math.min(23, Math.round(u / 2.4))), dx = Math.abs(u - k * 2.4) - 0.45;
      var dy = Math.min(Math.abs(y + 46.1), Math.abs(y + 59.1)) - 1.5;
      return Math.max(dx, dy, w(x, y) - 0.6 - sd * z, -358 - x, x + 300);
    }, b: [-358.5, -61, sd > 0 ? 8 : -14, -299.5, -44, sd > 0 ? 14 : -8] });
  });
  var frame = S.sub.apply(null, [body, 0.6].concat(cuts.slice(0, nb)));
  return S.sub.apply(null, [frame, 0].concat(cuts.slice(nb)));
}
function gsxRprGrip() {
  var F = GSX_RPR, S = GSXS;
  var sh = gsxShape(F.grip, 0, 0.25), pan = gsxShape(F.gripPanel, 0, 0.25);
  var panel = function (x, y) { return gsxSs(0.2, 0.9, -pan.d(x, y)); };
  var body = S.extrude(sh, function (x, y) { return 14.2 - 0.4 * panel(x, y); }, 4.6);
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.45) return null;
    var p = panel(x, y);
    return p > 0.02 ? [1, 0, 0.7, p] : null;
  };
  return { s: body, tex: tex };
}
function gsxRprButt() {
  var F = GSX_RPR, S = GSXS;
  var plate = S.extrude(gsxShape(F.plate, 0, 0.25), 16.0, 2.5);
  var bracket = S.extrude(gsxShape(F.bracket, 0, 0.25), 14.6, 2.0);
  var lowSh = S.shape([F.lower, F.tether].map(function (l) { return S.fillet(l.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 0]; })); }), 0.3);
  var lower = S.extrude(lowSh, function (x, y) { return gsxLerp(11.0, 12.6, gsxSs(-388, -372, x) * gsxSs(-92, -80, y)); }, 2.0);
  var boss = S.cyl("z", -12.8, 12.8, F.qd[0], F.qd[1], 8.3, 1.2);
  var all = S.blend(1.6, plate, bracket, lower, boss);
  var cuts = [S.cyl("z", -16, 16, F.qd[0], F.qd[1], 4.4, 0)];
  // the bag rider's slots across its flat bottom
  F.rider.forEach(function (c) { cuts.push(S.box(c - 1.75, c + 1.75, -123, -118.8, -14, 14, 0.3)); });
  return S.sub.apply(null, [all, 0.4].concat(cuts));
}
function gsxRprComb() {
  var F = GSX_RPR, S = GSXS;
  // half widths: 17 for the cheek piece, 14 for the tower (the arm inside it is 10.5)
  return S.extrude(gsxShape(F.comb, 0, 0.25), function (x, y) { return gsxLerp(14.0, 17.0, gsxSs(-40, -31, y)); }, function (x, y) { return gsxLerp(2.0, 5.5, gsxSs(-31, -14, y)); });
}
function gsxRprPadSdf() {
  var F = GSX_RPR, S = GSXS;
  var pad = S.extrude(gsxShape(F.pad, 0, 0.25), 16.6, 3.6);
  var ribs = [];
  for (var y = -22; y > -126; y -= 6.5) {
    var fx = -489.7 - 0.0829 * (y + 30.8);
    ribs.push(S.box(Math.min(fx, -489.7) - 3, fx + 0.9, y - 0.8, y + 0.8, -18, 18, 0.3));
  }
  return S.sub.apply(null, [pad, 0.3].concat(ribs));
}
// the handguard: an octagon tube on the bore with a slot in every face (the photo shows three rows from the side)
function gsxRprHandguard() {
  var G = GSX_RPR.hg, C = Math.SQRT1_2, R = 3.8, L2 = G.len / 2 - R;
  var f = function (x, y, z) {
    var ay = Math.abs(y), az = Math.abs(z);
    var oct = Math.max(ay, az, (ay + az) * C) - G.a;
    var d = Math.max(oct, G.ri - Math.sqrt(y * y + z * z), G.x0 - x, x - G.x1);
    if (d > 3) return d;
    // nearest face: its normal angle in 45-degree steps
    var ang = Math.atan2(z, y), k = Math.round(ang / (Math.PI / 4)), th = k * Math.PI / 4;
    var s = y * Math.cos(th) + z * Math.sin(th), t = -y * Math.sin(th) + z * Math.cos(th);
    var j = Math.round((x - G.s0 - G.len / 2) / G.pitch);
    if (j < 0) j = 0; if (j > G.n - 1) j = G.n - 1;
    var xc = G.s0 + G.len / 2 + j * G.pitch, qx = Math.max(Math.abs(x - xc) - L2, 0);
    var slot = Math.max(Math.sqrt(qx * qx + t * t) - R, G.a - 6.5 - s);
    return Math.max(d, -slot);
  };
  return { f: f, b: [G.x0, -G.a - 0.5, -G.a - 0.5, G.x1, G.a + 0.5, G.a + 0.5] };
}
function gsxRprStock() {
  var g = gsxRprGrip();
  var part = gsxPart().sdf("polymer", gsxRprChassis(), 0.6, { lip: 1.0 })
    .sdf("polymer", g.s, 0.55, { lip: 1.0, tex: g.tex })
    .sdf("polymer", gsxRprButt(), 0.55, { lip: 1.0 })
    .sdf("polymer", gsxRprComb(), 0.6, { lip: 1.2 })
    .sdf("black", gsxRprHandguard(), 0.6, { lip: 1.1 });
  // the comb's lever on the tower's right face: a hinge block and a long wire bail hanging below the tower
  // (a tube round a stadium, x -386.4..-374.6, its bottom at y -89.9); the QD pocket's steel cup both sides
  var S = GSXS, bail = { f: function (x, y, z) {
    var yy = Math.max(-84, Math.min(-66, y)), ds = Math.hypot(x + 380.5, y - yy) - 4.8;
    return Math.hypot(ds, z - 15.2) - 1.1;
  }, b: [-388, -91.5, 13.6, -373, -59, 16.8] };
  part.sdf("black", S.union(S.box(-387, -374, -62, -51, 13.4, 16.4, 0.8), bail), 0.25, { lip: 1.0 });
  var q = GSX_RPR.qd, cup = S.sub(S.union(S.cyl("z", 10.6, 13.4, q[0], q[1], 5.6, 0.5), S.cyl("z", -13.4, -10.6, q[0], q[1], 5.6, 0.5)), 0, S.cyl("z", -16, 16, q[0], q[1], 4.4, 0));
  part.sdf("steel", cup, 0.3, { lip: 1.0 });
  return part.out();
}
function gsxRprPad() { return gsxPart().sdf("rubber", gsxRprPadSdf(), 0.6, { lip: 1.0 }).out(); }
// the trigger group inside the chassis (hidden when assembled) and the Marksman trigger's curved blade
function gsxRprHousing() { return gsxPart().sdf("black", GSXS.box(-166, -112, -44, -22.5, -8, 8, 1.0), 0.6, { lip: 1.0 }).out(); }
function gsxRprTrigger() {
  var sh = gsxShape([[-130.5, -36, 0], [-130.8, -46, 0], [-133.0, -52, 0], [-134.0, -57, 0], [-133.6, -62, 0], [-132.2, -66.5, 1.2],
    [-135.6, -66.8, 1.0], [-137.6, -62, 0], [-138.2, -56.5, 0], [-137.0, -51, 0], [-135.6, -46, 0], [-136.0, -36, 0]], 0, 0.2);
  return gsxPart().sdf("black", GSXS.extrude(sh, 3.0, 0.9), 0.3, { lip: 1.0 }).out();
}
// the AR-pattern selector: a steel drum showing on both sides, its lever on the left
function gsxRprSafety() {
  var s = GSX_RPR.selector, S = GSXS;
  var drum = S.union(S.cyl("z", 18.0, 19.4, s[0], s[1], 4.2, 0.5), S.cyl("z", -19.4, -18.0, s[0], s[1], 4.2, 0.5));
  var lever = S.box(s[0] - 1, s[0] + 14, s[1] - 2.6, s[1] + 2.6, -21.2, -18.6, 1.0);
  return gsxPart().sdf("steel", drum, 0.3, { lip: 1.0 }).sdf("black", lever, 0.3, { lip: 1.0 }).out();
}

// ---------- the action: receiver with the RPR's port and handle slot, and Ruger's bolt handle ----------
// The 10/22-layout bolt receiver (same section, length and pins as the base), with the port moved to where Ruger's
// is, as a round-ended window under the round top, and the handle slot at the RPR's handle
function gsxRprReceiver() {
  var R = ot.REC_HALF, P = GSX_RPR.port, hx = GSX_RPR.handle.x;
  var t = N([[-R, ot.REC_BOTTOM, 1.5], [R, ot.REC_BOTTOM, 1.5], [R, 5, 0]].concat(mn(0, 5, R, 0, 180, 18).slice(1, -1), [[-R, 5, 0]]), 0);
  var e = Pe(t, O1, 0, 1.6, 2);
  // (the base's slot under the receiver is left out: it is buried in the chassis, and its front face, seen edge-on
  // 3.7 mm inside the wall, drew a hairline on the chassis side)
  e = Qe(e, bt([q(N([[P[0], P[3]], [P[1], P[3]], [P[1], P[2]], [P[0], P[2]]], 5.4), 3, 22), X(hx - 7, hx + 7, -6, 24, 7, 22)]));
  var r = new U().add("metal", e);
  [ot.HAMMER_X, ot.TRIGGER_X].forEach(function (n) { r.add("metal", Q(3.6, -R - 0.25, R + 0.25, n, ot.PIN_Y, 20)); });
  return r.build();
}
// exact distance to a cone with round ends (radius r1 at a, r2 at b)
function gsxRoundCone(a, b, r1, r2) {
  var bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  var R = Math.max(r1, r2) + 0.5, sg = rr > 0 ? 1 : rr < 0 ? -1 : 0;
  return { f: function (x, y, z) {
    var px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * bx + py * by + pz * bz, zz = yy - l2;
    var qx = px * l2 - bx * yy, qy = py * l2 - by * yy, qz = pz * l2 - bz * yy, x2 = qx * qx + qy * qy + qz * qz;
    var k = sg * rr * rr * x2;
    if ((zz > 0 ? 1 : zz < 0 ? -1 : 0) * a2 * zz * zz * l2 > k) return Math.sqrt(x2 + zz * zz * l2) * il2 - r2;
    if ((yy > 0 ? 1 : yy < 0 ? -1 : 0) * a2 * yy * yy * l2 < k) return Math.sqrt(x2 + yy * yy * l2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  }, b: [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.min(a[2], b[2]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, Math.max(a[2], b[2]) + R] };
}
// the handle: a collar on the bolt, a short arm out through the slot, a stem dropping outside the chassis, and the
// pear-shaped knob screwed on it (flat end face with a hex socket)
function gsxRprHandle() {
  var S = GSXS, Hd = GSX_RPR.handle, x0 = Hd.x, c = Hd.ball, nk = Hd.neck;
  var collar = S.cyl("z", 5, 12.5, x0, 3, 4.6, 0.8);
  var arm = S.blend(1.6, gsxRoundCone([x0, 3.4, 10], Hd.elbow, 3.6, 3.2), gsxRoundCone(Hd.elbow, nk, 3.2, 2.9));
  var ux = c[0] - nk[0], uy = c[1] - nk[1], uz = c[2] - nk[2], ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
  ux /= ul; uy /= ul; uz /= ul;
  var pear = gsxRoundCone([nk[0] - ux, nk[1] - uy, nk[2] - uz], c, 3.3, Hd.r), F = Hd.face;
  var knob = { f: function (x, y, z) {
    var dx = x - c[0], dy = y - c[1], dz = z - c[2], al = dx * ux + dy * uy + dz * uz;
    var ex = dx - al * ux, ey = dy - al * uy, ez = dz - al * uz, rad = Math.sqrt(ex * ex + ey * ey + ez * ez);
    var body = Math.max(pear.f(x, y, z), al - F);
    var hole = Math.max(rad - 2.5, F - 4 - al);
    return Math.max(body, -hole);
  }, b: pear.b };
  return gsxPart().sdf("steel", S.union(collar, arm), 0.3, { lip: 1.0 }).sdf("black", knob, 0.3, { lip: 1.0 }).out();
}

