// Magpul X-22 Backpacker stock (MAG808) for Ruger's 10/22 Takedown, as Ruger ships it on the 10/22 Carbon Fiber
// Takedown (32034). Traced off Magpul's own right-side photo of the stock alone (magpul.com, MAG808 image 2,
// 1200 x 1200; shape only, no markings or logos drawn). Scale 0.6636 mm a pixel, set by Magpul's 13.75 in length of
// pull from the model's trigger (-136) to the pad's face, with the takedown joint on the model's 14 (the base's split):
// x = 14 + 0.6636 (px - 864), y = 0.6636 (500 - py), which puts the stock's top along the receiver on the bore, as on
// Magpul's photo of the whole rifle (image 1). At that scale the tang's hump lands on the receiver's rear end and the
// grip's front strap just behind the trigger guard, as on the rifle photo. Widths are not in the photos: they follow
// the base's own tables (17.6 round the action, 15 at the wrist, 18.5 at the butt).
// Magpul: the barrel with its forend snaps into the bottom of the stock for carrying (the cradle between the toe and
// the grip); a hinged compartment under the comb holds three 10-round magazines (the comb, a standard cheek piece,
// is its lid); the grip's compartment is O-ring sealed (its cap); QD sling sockets front and rear on both sides; an
// anti-slip rubber butt pad.
var GSX_X22ON = 0;   // the X-22 Backpacker is fitted (set in the rimfire builder)
var GSX_X22 = {
  // the outline from the pad's face to the forend's nose, [x, y, corner r]: the comb (the cheek piece ends in a step
  // at -449), its nose, the wrist's dip, the tang's hump over the receiver's rear, the top along the receiver on the
  // bore, the forend's chamfered nose, the belly, the grip's front strap, its cap and heel, the cradle under the butt
  // (the stowed barrel and forend lie in it), the toe, the pad's face (upright, then leaning 5 degrees)
  out: [
    [-484.2, -23.5, 3.2], [-451.0, -23.4, 1.5], [-446.5, -22.2, 1.5], [-336, -21.1, 0], [-283.5, -20.9, 4],
    [-253.6, -42.5, 8], [-236.2, -42.5, 8], [-211, -16.4, 8], [-193, 0.0, 6], [-178, 6.8, 8], [-160, 7.8, 5],
    [-146.5, -0.3, 4], [144.5, -0.3, 2.0], [158.8, -9.7, 2.5], [151.7, -40.2, 7], [-185.7, -40.2, 13],
    [-220.4, -100.5, 7], [-262.5, -107.4, 3], [-269.6, -103.5, 2], [-272.5, -99.6, 1.5], [-279.5, -98.4, 2],
    [-282.6, -88.0, 0], [-284.0, -77.2, 4], [-424.5, -96.9, 6], [-430.6, -121.0, 8], [-426.4, -140.0, 2.5],
    [-440.5, -156.9, 4], [-473.6, -157.3, 7], [-484.0, -44.5, 30]
  ],
  padT: 11,                                   // the rubber pad's thickness
  joint: 14,                                  // the takedown joint (the base's split)
  // the front strap's grooves: a point on the strap line, its direction (down the strap), the first groove, pitch, count
  rib: { p: [-192.4, -51.9], d: [-0.4986, -0.8668], u0: -5.5, pitch: 3.1, n: 16 },
  // the comb's lid: its parting line down the sides (rear edge at the cheek piece's step, front edge at the nose)
  lid: [[-448.8, -19.0], [-448.8, -32.2], [-302, -30.4], [-293, -27.5], [-287.0, -19.0]],
  cap: [[-273.0, -99.5], [-214.0, -97.5]],    // the grip cap's parting line
  qd: [[-460.3, -55.0], [-11.2, -29.9]],      // QD sockets (read off the photo), both sides
  relief: [-95, -33.5, -7.5],                 // the charging handle's relief in the right wall: flat -95..-33.5, floor
  forePad: [129.05, -23.6, 13.55, 8.5, 3.5],  // the ribbed pad near the forend's nose: centre, half sizes, corner r
  magDy: 3.8,                                 // the BX-1 sits flush with this stock's belly (-40.2)
  screwDy: 5.3                                // the takedown screw's head flush with it too
};
function gsxX22Face(y) { return y > -44.5 ? -484.0 : -484.0 + 0.0922 * (-44.5 - y); }
function gsxX22Joint(y) { return gsxX22Face(y) + GSX_X22.padT; }
// half widths: 17.6 round the action and over the tang, 15 at the wrist and grip, 18.5 along the butt, 16.5 at the toe,
// the forend narrowing to 16.8 at its nose
function gsxX22W(x, y) {
  if (x > 14) return gsxLerp(17.6, 16.8, gsxSs(20, 150, x));
  var a = gsxLerp(15.0, 17.6, gsxSs(-218, -188, x));
  var b = gsxLerp(18.5, a, gsxSs(-305, -270, x));
  return gsxLerp(b, 16.5, gsxSs(-96, -110, y) * (1 - gsxSs(-428, -405, x)));
}
// edge rounds: 7 along the comb's top edges (the photo's wide bevel), 4.5 along the butt's bottom, the toe and the
// pad, 5 on the wrist, grip and tang, 1.8 along the top edges round the action and the forend, 3 along the belly
function gsxX22R(x, y) {
  var act = gsxSs(-205, -185, x), butt = 1 - gsxSs(-300, -275, x);
  var rb = gsxLerp(4.5, 7.0, gsxSs(-44, -26, y));
  var ra = gsxLerp(3.0, gsxLerp(5.0, 1.8, gsxSs(-152, -140, x)), gsxSs(-30, -6, y));
  return gsxLerp(gsxLerp(5.0, rb, butt), ra, act);
}
// distance in the side view from a polyline
function gsxX22Line(L, x, y) {
  var d = 1e9;
  for (var i = 0; i + 1 < L.length; i++) {
    var ax = L[i][0], ay = L[i][1], bx = L[i + 1][0] - ax, by = L[i + 1][1] - ay, px = x - ax, py = y - ay;
    var t = (px * bx + py * by) / (bx * bx + by * by); t = t < 0 ? 0 : t > 1 ? 1 : t;
    var ex = px - bx * t, ey = py - by * t, e = Math.sqrt(ex * ex + ey * ey);
    if (e < d) d = e;
  }
  return d;
}
// a groove of half width hw along a sheet (distance function sd), depth dp below the body's surface
function gsxX22Groove(body, sd, hw, dp, b) {
  return { f: function (x, y, z) { var s = sd(x, y, z) - hw; if (s > 2) return s; return Math.max(s, -body.f(x, y, z) - dp); }, b: b };
}
var GSX_X22_SDF = null;
// the stock as one solid, butt pad to forend nose: the moulding, the joints as parting grooves; withPad adds the
// pad's ribs (only the pad's own mesh needs them)
function gsxX22Sdf(withPad) {
  var F = GSX_X22, S = GSXS;
  if (!GSX_X22_SDF) {
    var sh = gsxShape(F.out, 0, 0.3);
    var body = S.extrude(sh, gsxX22W, gsxX22R);
    // the action's channel and the parts that sit in the stock: receiver, takedown ring, V-block, takedown screw,
    // trigger group (its housing, the guard's slot through the belly, the magazine release), magazine
    // well; the relief for the charging handle in the right wall (45-degree ends); the barrel's channel in the forend
    var rl = F.relief, cuts = [
      S.box(-186.6, 14.5, -21.6, 40, -14.4, 14.4, 0.6),
      S.box(-0.2, 30.6, -17.0, 20, -15.2, 15.2, 1.0),
      S.box(-14.6, -2.4, -24.3, -20.9, -7.6, 7.6, 0.6),
      S.cyl("y", -47, -33, -27, 0, 5.8, 0.6), S.cyl("y", -34, -20, -27, 0, 3.0, 0),
      S.box(-184.6, -87.4, -31.6, -20.9, -10.6, 10.6, 0.6),
      // the guard's slot follows Ruger's photo (real_rimfire_tg.js, placed for the X-22): 5.6 deep each side round the
      // bow, 6.9 round the front block and its safety seat; the release lever's root has its own narrow slot
      S.box(-159.7, -116.0, -47, -31.6, -5.6, 5.6, 0.8),
      S.box(-120.0, -98.2, -47, -31.6, -6.9, 6.9, 0.8),
      S.box(-93.6, -86.6, -52, -20.9, -3.4, 3.4, 0.5),
      S.box(-86.4, -35.4, -47, -20.9, -13.1, 13.1, 1.2),
      { f: function (x, y, z) {
        var fl = rl[2] + Math.max(0, rl[0] - x, x - rl[1]);
        return Math.max((fl - y) * 0.7071, 13.9 - z);
      }, b: [-104, -8, 13.5, -24, 2, 20] },
      S.cyl("x", 13, 170, 0, 0, 12.5, 0)
    ];
    // QD sockets: a recess 1.6 deep (the steel cup sits in a hole 7 deep)
    F.qd.forEach(function (q) {
      var w = gsxX22W(q[0], q[1]);
      cuts.push(S.cyl("z", w - 1.6, w + 3, q[0], q[1], 6.4, 0), S.cyl("z", -w - 3, -w + 1.6, q[0], q[1], 6.4, 0));
    });
    var moul = S.sub.apply(null, [body, 0.6].concat(cuts));
    // parting lines (sharp): the takedown joint, the pad's joint, the comb's lid, the grip's cap; the QD cups' holes.
    // The front strap's grooves and the forend pad's ribs are moulded with rounded edges (sharp 1 mm grooves at the
    // mesh's 0.5 mm drew white specks along them)
    var R = F.rib, fp = F.forePad, fine = [
      gsxX22Groove(body, function (x) { return Math.abs(x - F.joint); }, 0.45, 1.0, [13, -42, -19, 15, 1, 19]),
      gsxX22Groove(body, function (x, y) { return Math.abs(x - gsxX22Joint(y)) * 0.9958; }, 0.45, 0.9, [-476, -159, -20, -460, -21, 20]),
      gsxX22Groove(body, function (x, y) { return gsxX22Line(F.lid, x, y); }, 0.5, 0.6, [-450, -34, -20, -285, -18, 20]),
      gsxX22Groove(body, function (x, y) { return gsxX22Line(F.cap, x, y); }, 0.45, 0.6, [-275, -101, -17, -212, -95, 17])
    ], soft = [
      gsxX22Groove(body, function (x, y) {
        var px = x - R.p[0], py = y - R.p[1], u = px * R.d[0] + py * R.d[1], v = px * -R.d[1] + py * R.d[0];
        var k = Math.round((u - R.u0) / R.pitch); k = k < 0 ? 0 : k > R.n - 1 ? R.n - 1 : k;
        return Math.max(Math.abs(u - R.u0 - k * R.pitch) - 0.7, -v - 5.0) + 0.7;
      }, 0.7, 0.9, [-222, -96, -17, -183, -42, 17]),
      { f: function (x, y, z) {
        var qx = Math.abs(x - fp[0]) - (fp[2] - fp[4]), qy = Math.abs(y - fp[1]) - (fp[3] - fp[4]);
        var ox = Math.max(qx, 0), oy = Math.max(qy, 0), d = Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - fp[4];
        var side = gsxX22W(x, y) - Math.abs(z);
        var border = Math.max(Math.abs(d) - 0.5, side - 0.7);
        var k = Math.round((y - fp[1]) / 2.7); k = k < -2 ? -2 : k > 2 ? 2 : k;
        var rib = Math.max(Math.abs(y - fp[1] - k * 2.7) - 0.55, d + 1.3, side - 0.5);
        return Math.min(border, rib);
      }, b: [114, -33.5, -18, 144, -13.5, 18] }
    ];
    F.qd.forEach(function (q) {
      var w = gsxX22W(q[0], q[1]);
      fine.push(S.cyl("z", w - 7, w + 3, q[0], q[1], 5.4, 0), S.cyl("z", -w - 3, -w + 7, q[0], q[1], 5.4, 0));
    });
    GSX_X22_SDF = { body: body, moul: S.sub.apply(null, [S.sub.apply(null, [moul, 0.5].concat(soft)), 0].concat(fine)) };
  }
  var s = GSX_X22_SDF.moul;
  if (!withPad) return s;
  // the pad's face: grooves across it 2.6 mm apart, 1.2 wide and 0.9 deep, running round its edges
  return S.sub(s, 0, { f: function (x, y, z) {
    var k = Math.round((y + 25.6) / 2.6), dy = Math.abs(y + 25.6 - k * 2.6) - 0.6;
    return Math.max(dy, x - gsxX22Face(y) - 0.9, -155.5 - y, y + 25.0);
  }, b: [-486, -156, -20, -472, -24.5, 20] });
}
function gsxX22Solid(list) { list.forEach(function (o) { if (o.geo && o.geo.userData) o.geo.userData.gsxSolid = true; }); return list; }
// the split leaves the cut's vertices a hair either side of the joint: put them on it, so the takedown split sees each
// half wholly on its side (a half reaching 1e-5 over was cut again with CSG: seconds, and stray triangles)
function gsxX22Fix(g, lo, hi) {
  if (!g) return g;
  var P = g.attributes.position.array;
  if (lo !== undefined || hi !== undefined) for (var i = 0; i < P.length; i += 3) { if (lo !== undefined && P[i] < lo) P[i] = lo; if (hi !== undefined && P[i] > hi) P[i] = hi; }
  g.attributes.position.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
// the stock: the rear half (to the takedown joint) and the forend, meshed once and split along the joints (two
// geometries of one material, so the takedown split keeps them apart without cutting); the QD sockets' steel cups
function gsxX22Stock() {
  var F = GSX_X22, S = GSXS, t0 = performance.now();
  var m = gsxX22Sdf(false), s = { f: function (x, y, z) { return Math.max(m.f(x, y, z), gsxX22Joint(y) - 1.5 - x); }, b: [-476, m.b[1], m.b[2], m.b[3], m.b[4], m.b[5]] };
  var g = gsxGeo(s, 0.5, { lip: 1.1 });
  var a = gsxSplitGeo(g, function (x, y) { return x - gsxX22Joint(y); });          // [pad, the rest]
  var b = gsxSplitGeo(a[1], function (x) { return F.joint - x; });                 // [forend, rear half]
  gsxTimes.push(["x22 stock", Math.round(performance.now() - t0), g.index ? g.index.count / 3 : 0]);
  var cups = [];
  F.qd.forEach(function (q) {
    // a steel cup 0.4 proud of the recess's floor, the QD hole 4.75 (0.375 in) across inside it, closed at the bottom
    var w = gsxX22W(q[0], q[1]);
    cups.push(S.sub(S.cyl("z", w - 7.5, w - 1.2, q[0], q[1], 6.0, 0.4), 0, S.cyl("z", w - 6.5, w + 3, q[0], q[1], 4.75, 0)),
      S.sub(S.cyl("z", -w + 1.2, -w + 7.5, q[0], q[1], 6.0, 0.4), 0, S.cyl("z", -w - 3, -w + 6.5, q[0], q[1], 4.75, 0)));
  });
  var out = [{ geo: gsxX22Fix(b[1], undefined, F.joint), mat: "furniture" }].concat(gsxPart().sdf("steel", S.union.apply(null, cups), 0.3, { lip: 1.0 }).out());
  out.push({ geo: gsxX22Fix(b[0], F.joint), mat: "furniture" });
  return gsxX22Solid(out);
}
// the rubber butt pad: the same solid's rear 11 mm with the grooves across its face
function gsxX22Pad() {
  var s = gsxX22Sdf(true), pad = { f: function (x, y, z) { return Math.max(s.f(x, y, z), x - gsxX22Joint(y) - 1.5); }, b: [-486, -159, -20, -459, -21.5, 20] };
  var g = gsxGeo(pad, 0.5, { lip: 1.1 });
  var a = gsxSplitGeo(g, function (x, y) { return x - gsxX22Joint(y); });
  return gsxX22Solid([{ geo: gsxX22Fix(a[0]), mat: "rubber" }]);
}
// parts that move with this stock: the magazine and the takedown screw sit higher (flush with its belly)
function gsxShiftXY(o, dx, dy) {
  if ((!dx && !dy) || !o || !o.map) return o;
  return o.map(function (it) { var g = it.geo.clone(); g.translate(dx || 0, dy || 0, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return Object.assign({}, it, { geo: g }); });
}
