// ---------- S&W M&P FPC (12575) drawn after Smith & Wesson's own photos (2026-12-23) ----------
// Shape and proportions only, no markings. Smith & Wesson's right- and left-side product photos (4500 px wide, the
// gun 4296 px = 30.375 in overall, so 0.1796 mm a pixel; the M-LOK slots read 31.8 mm at a 40.2 mm pitch, which
// checks the scale). The bore line is the barrel's centre and x runs from the breech face, 16.25 in behind the
// muzzle, which lands at the front edge of the ejection port as it should.
// The FPC is not built like the Scorpion the carbine platform is drawn after: a short aluminium receiver with the
// hinge block ahead of the port, an M&P9 pistol's grip frame with the magazine going up through the grip and the
// trigger under the breech, a round receiver tube back to a fixed stock with the charging handle riding under it,
// and a polymer handguard whose own top rail carries the optic (there is no rail on the receiver). Drawn only when
// the build's firearm is the FPC; its stock, barrel and handguard are its own and cannot be swapped.
var GSX_FPC = {
  id: "smith-wesson-mp-fpc",
  railTop: 30.3, railRear: 57,
  hg: { x0: 56.2, x1: 360.8, yb: -17.7, yt: 24.7, hw: 17.5 },
  slot0: 105.4, slotPitch: 40.2, slotLen: 31.8,
  hgScrewsX: [63.8, 101.1, 141.3, 180.8, 221.0, 261.3, 301.2, 347.3],
  rcvScrewsX: [-98.2, -82.1, -66.1],
  mag: { tilt: -20.3, px: -3, py: -15 }
};
function gsxFpcOn(t) {
  if (!t) return false;
  if (t.firearmId === GSX_FPC.id) return true;
  var c = t.picks && typeof il === "function" ? il(t, "stock") : null;
  return !!(c && c.p && c.p.gsxOnlyFa === GSX_FPC.id);
}
function gsxFpcTry(name, fn) { return gsxPs90Try("fpc-" + name, fn); }
// where an optic (which 0) or a magnifier (which 1) sits by default: at the back of the handguard's rail, the
// magnifier behind the dot when there is one
function gsxFpcX(t, span, which) {
  var P = function (v) { return Math.ceil((v - 5) / 10) * 10 + 5; }, rear = GSX_FPC.railRear + 1;
  if (!which) {
    var j = il(t, "magnifier"), W = il(t, "optic");
    if (j && W && W.tags && W.tags.indexOf("dot") >= 0) { var ms = Qr(j.p && j.p.model).span; rear = P(rear - ms[0]) + ms[1] + 3; }
  }
  return P(rear - span[0]);
}
function gsxFpcRotZ(deg, cx, cy) {
  var a = deg * Math.PI / 180;
  return new ut().makeTranslation(cx, cy, 0).multiply(new ut().makeRotationZ(a)).multiply(new ut().makeTranslation(-cx, -cy, 0));
}
// hex-socket screw heads on a side face at z, both sides when both
function gsxFpcScrews(pts, z, r, both) {
  var g = [];
  pts.forEach(function (p) {
    var zz = p[2] != null ? p[2] : z;
    g.push(Qe(Q(r, zz - 0.35, zz + 0.55, p[0], p[1], 20, r - 0.25), Q(r * 0.45, zz + 0.12, zz + 0.7, p[0], p[1], 6)));
  });
  return both ? g.concat(g.map(function (m) { return Ur(m.clone()); })) : g;
}
// receiver: the top rising about 6 degrees to the hinge, the hinge block on both sides, the port with the bolt in
// it on the right, the catch under the port, a raised pad and three screws at the rear; the receiver tube behind
function gsxFpcUpper() {
  var S = GSXS, F = GSX_FPC;
  var o = gsxShape([[-107, -16, 0], [-107, 16.6, 1.2], [-104.5, 18.8, 2], [-70, 18.8, 12], [36, 28.4, 10], [49.5, 28.8, 3], [53.9, 26.6, 2.5], [53.9, -16, 0]], 0, 0.3);
  var r = function (x, y) { return 0.7 + 4.3 * gsxSm((y - 6) / 10); };
  var body = S.extrude(o, 15, r);
  var blk = gsxShape([[6.5, -10.3, 4], [53.9, -10.3, 3], [53.9, 12.3, 3], [6.5, 12.3, 4]], 0, 0.3);
  body = S.blend(1.0, body, S.extrude(blk, 18.2, 2.6));
  [1, -1].forEach(function (s) { body = S.blend(0.5, body, S.box(-103, -52, -1.0, 10, s > 0 ? 0 : -15.8, s > 0 ? 15.8 : 0, 1.2)); });
  var cuts = [S.box(-50.8, -0.7, -6.6, 9.4, 11.2, 22, 2.4), S.box(-103, 5, -14.4, -1.6, -22, -14.4, 1.2)];
  [1, -1].forEach(function (s) { cuts.push(S.box(-21.7, -5.7, -14.6, -6.6, s > 0 ? 13.6 : -22, s > 0 ? 22 : -13.6, 1.0)); });
  body = S.sub.apply(null, [body, 0.4].concat(cuts));
  var bolt = Qe(z(-52, 0.4, -5.8, 8.6, -11, 11.4, 1.2), X(-44, -10, 0.9, 2.5, 10.7, 12));
  var screws = gsxFpcScrews(F.rcvScrewsX.map(function (x) { return [x, -7.8, 15.1]; }), 0, 2.3, false)
    .concat(gsxFpcScrews(F.rcvScrewsX.map(function (x) { return [x, -7.8, 14.5]; }), 0, 2.3, false).map(function (m) { return Ur(m); }));
  var pins = [Q(3.4, 14.6, 15.45, 45.6, 21.8, 24, 3.0)]; pins.push(Ur(pins[0].clone()));
  return gsxPart().sdf("receiver", body, 0.55, { lip: 1.0 })
    .kit("steelBright", bolt)
    .kit("black", screws.concat(pins, [z(-18, -9.4, -13.6, -9.2, 10, 14.3, 0.6)]))
    .kit("steelBright", z(-18, -9.4, -13.6, -9.2, -14.3, -10, 0.6))
    .kit("receiver", le(15.6, -230, -106.5, 0, 0, 48))
    .out();
}
// charging handle: a saddle under the receiver tube with a grasping wing up each side
function gsxFpcCh() {
  var S = GSXS;
  // outline read off the photo: the bar under the tube, the wing climbing in a hollow curve from the back to the
  // grasping hook (its front face upright), then a low run forward to the receiver
  var o = gsxShape([[-175.3, -24.2, 1.5], [-111, -24.2, 1.5], [-111, -1.5, 1.5], [-122.5, -1.2, 1], [-124.2, 5.7, 1.5], [-141.5, 5.7, 3], [-150, 0, 8],
    [-162, -10, 8], [-170.4, -15, 3], [-175.3, -17, 1]], 0, 0.3);
  var hook = function (x, y) { return gsxSm((x + 146) / 3) * gsxSm((-121 - x) / 2) * gsxSm((y + 3) / 3); };
  var ch = S.extrude(o, function (x, y) { return 21 + 2.6 * hook(x, y); }, 2.0);
  ch = S.sub(ch, 0.4, S.cyl("x", -200, -100, 0, 0, 15.9, 0));
  return gsxPart().sdf("furniture", ch, 0.6, { lip: 1.1 }).out();
}
// grip frame: the M&P9 grip (palm swell at the back, the coarse texture on its rear two thirds, a finer one ahead),
// the squared trigger guard ahead of it under the breech, the beavertail along the receiver, the magazine well's
// mouth at the bottom of the grip, and the oval fold-latch button above the front of the guard
function gsxFpcFrame() {
  var S = GSXS, M = GSX_FPC.mag;
  var outer = S.fillet([[-107, -16, 0], [53.9, -16, 0], [53.9, -22, 2], [51.9, -30.8, 4], [48.2, -41.6, 4], [45.4, -49, 4], [41.5, -55.5, 4], [35.6, -59.7, 3],
    [10, -59.7, 4], [0, -57.6, 4], [-9, -57.2, 2], [-12.8, -59.5, 3], [-17.4, -68.5, 6], [-26.4, -95.5, 6], [-29, -101, 3], [-33.5, -104.4, 1.5],
    [-80.1, -104.4, 2], [-79.9, -95.5, 6], [-76.3, -77.5, 8], [-70.6, -63.1, 8], [-65.6, -52.4, 8], [-59.4, -41.6, 8], [-58, -33, 4],
    [-60.2, -27.2, 3], [-64.5, -23.6, 3], [-92, -22.9, 4], [-107, -21.8, 1]]);
  var hole = S.fillet([[-5, -31.5, 2.5], [41, -31.5, 2.5], [43.4, -38, 4], [43.4, -44, 4], [40.5, -52, 4], [35, -55.7, 3], [2, -55.8, 3], [-3, -52.5, 3],
    [-7, -48.5, 3], [-8, -43, 3], [-5.5, -36.5, 3]]);
  var sh = S.shape([outer, hole], 0.35);
  var guard = function (x, y) { return gsxSm((-31.8 - y) / 2.4) * gsxSm((x + 1.5) / 3); };
  var swell = function (x, y) { return Math.exp(-Math.pow((x + 71) / 11, 2) - Math.pow((y + 64) / 20, 2)); };
  var w = function (x, y) { return gsxLerp(gsxLerp(15, 14.4 + 0.8 * swell(x, y), gsxSm((-26 - y) / 5)), 5.2, guard(x, y)); };
  var r = function (x, y) {
    var g = guard(x, y), a = gsxLerp(0.6, 2.4, gsxSm((-17.5 - y) / 2.5));
    return gsxLerp(gsxLerp(a, 5.2, gsxSm((-36 - y) / 6) * (1 - g)), 2.0, g);
  };
  var body = S.extrude(sh, w, r);
  body = S.sub(body, 0.6, S.rotZ(S.box(M.px - 33.0, M.px + 0.6, M.py - 122, M.py - 84, -11.9, 11.9, 1.5), M.tilt, M.px, M.py));
  var oval = gsxShape([[35.3, -27.7, 3.1], [48.1, -27.7, 3.1], [48.1, -21.3, 3.1], [35.3, -21.3, 3.1]], 0, 0.2);
  var latch = S.union(S.extrude(oval, 0.9, 0.7, 15.7), S.extrude(oval, 0.9, 0.7, -15.7));
  var front = function (y) { var u = (y + 66) / 31; return -44 + 4.8 * Math.max(0, 1 - u * u); };
  var tex = function (x, y, zz, nx, ny, nz) {
    if (Math.abs(nz) < 0.6 || y > -34 || y < -101 || x < -79 || Math.abs(zz) < 11) return null;
    var e = Math.min(y + 101, -34 - y, x + 79), xf = front(y);
    if (x < xf - 1.2) return [1, 0, 1.15, Math.min(1, e / 2.5)];
    if (x > xf + 1.2 && x < -12 - (y + 60) * 0.38) return [1, 0, 0.7, Math.min(1, (x - xf - 1.2) / 1.5, e / 2.5)];
    return null;
  };
  return gsxPart().sdf("furniture", body, 0.6, { lip: 1.1, tex: tex }).sdf("black", latch, 0.3, { lip: 1.0 }).out();
}
// M&P trigger: flat face, the lower half hinged (the line across it), standing under the breech
function gsxFpcTrigger(mat) {
  var S = GSXS;
  var o = gsxShape([[-1, -31.0, 0.5], [14, -31.0, 0.5], [14.6, -36, 1.5], [14.8, -41.5, 2.5], [17.2, -45.5, 3], [19.2, -49.5, 2], [17.8, -53.2, 1.6], [13.4, -53.6, 1.6],
    [10, -49.8, 3], [4.5, -45.2, 3.5], [3.2, -40, 2.5], [3.0, -36.5, 2], [-1, -34.4, 1]], 0, 0.2);
  var b = S.sub(S.extrude(o, 3.4, 1.2), 0.15, S.box(9, 21, -42.7, -41.9, -5, 5, 0));
  return gsxPart().sdf(mat || "steel", b, 0.3, { lip: 1.0 }).out();
}
// magazine release: the M&P button behind the guard on both sides, with the screw that moves it across
function gsxFpcMagRel() {
  var b = Q(4.1, 14.0, 15.9, -16, -50.2, 28, 3.5), s = X(-18.6, -13.4, -50.65, -49.75, 15.55, 16.05);
  return new U().add("furniture", b, Ur(b.clone())).add("black", s, Ur(s.clone())).build();
}
// M&P9 magazine: the steel body up through the grip (seen only when it is out) and the polymer base; the 23-round
// magazine's base is the long one with the finger rest, the 17-round's sits nearly flush
function gsxFpcMag(rounds) {
  var S = GSXS, M = GSX_FPC.mag, long = !(rounds <= 17);
  var body = Px(z(M.px - 32.5, M.px, M.py - 102, M.py, -11.3, 11.3, 1.4), gsxFpcRotZ(M.tilt, M.px, M.py));
  var pts = long ? [[-80.4, -104.6, 1], [-33.8, -104.6, 1], [-29.6, -106.2, 1.5], [-27.8, -109, 2], [-25.4, -120.8, 2.5], [-27.5, -122.8, 2], [-44, -122.6, 4], [-73, -119.2, 4], [-79.8, -115, 3], [-80.6, -108, 1.5]]
    : [[-80.4, -104.6, 1], [-33.8, -104.6, 1], [-31, -106.5, 2], [-31.5, -110.5, 2], [-79.5, -110.5, 2], [-80.6, -107, 1]];
  var pad = S.extrude(gsxShape(pts, 0, 0.25), 12.4, 1.8);
  var tex = function (x, y, zz, nx, ny, nz) {
    if (Math.abs(nz) < 0.7 || y > -107 || x > -31 || x < -77) return null;
    return [1, 0, 0.8, Math.min(1, (-107 - y) / 1.5, (x + 77) / 1.5, (-31 - x) / 1.5)];
  };
  return gsxPart().sdf("furniture", pad, 0.45, { lip: 1.0, tex: tex }).kit("black", body).out();
}
// polymer handguard: hollow, M-LOK slots on both sides and underneath, see-through slots above and below the side
// rows, a row of screws above and below, the latch hook under the front, and its own Picatinny rail on top
function gsxFpcHg() {
  var S = GSXS, F = GSX_FPC, H = F.hg;
  var hg = S.box(H.x0, H.x1, H.yb, H.yt, -H.hw, H.hw, 2.6);
  var cuts = [S.box(H.x0 + 2.4, H.x1 - 2.4, H.yb + 2.8, H.yt - 3.0, -H.hw + 2.8, H.hw - 2.8, 1.2), S.cyl("x", H.x0 - 2, H.x1 + 2, 0, 0, 9.6, 0)];
  for (var k = 0; k < 6; k++) {
    var s = F.slot0 + F.slotPitch * k, e = s + F.slotLen;
    cuts.push(S.box(s, e, -2.9, 4.1, -H.hw - 3, H.hw + 3, 3.45), S.box(s, e, H.yb - 3, H.yb + 3.5, -3.5, 3.5, 3.45),
      S.box(s + 0.6, e - 0.6, 13.2, 17.1, -H.hw - 3, H.hw + 3, 1.9), S.box(s + 0.6, e - 0.6, -14.6, -11.2, -H.hw - 3, H.hw + 3, 1.6));
  }
  hg = S.sub.apply(null, [hg, 0.35].concat(cuts));
  hg = S.blend(0.8, hg, S.box(353.5, H.x1, H.yb - 3.3, H.yb + 1, -4, 4, 1.2));
  var sp = [];
  F.hgScrewsX.forEach(function (x) { sp.push([x, 21.3], [x, -13.4]); });
  return gsxPart().sdf("furniture", hg, 0.7, { lip: 1.1 })
    .kit("black", gsxFpcScrews(sp, H.hw + 0.05, 2.15, true))
    .kit("receiver", Gr(H.x0 + 0.6, H.x1 - 0.6, F.railTop, { phase: Ba.RAIL_PHASE, neck: 5.8 }))
    .out();
}
// buttstock: tall polymer butt with the long toe, the lower front panel set in, the sling hole through the toe and
// the swivel stud under it
function gsxFpcButt() {
  var S = GSXS;
  var o = gsxShape([[-355.8, 18.6, 1.5], [-264, 18.6, 3], [-261, 19.5, 2], [-229.5, 19.5, 2.5], [-227.4, 15.4, 2], [-229.8, -16.5, 3], [-233.1, -20, 3],
    [-250.5, -32.6, 6], [-259.2, -59.5, 6], [-262.5, -68.4, 3], [-321, -68.6, 3], [-327.2, -73.9, 4], [-330.4, -82, 6], [-332.8, -100.9, 6], [-335.5, -106.4, 2.5],
    [-340, -107.6, 2], [-344.8, -105.6, 2.5], [-347.6, -98, 6], [-352, -70.3, 10], [-357.6, -14.6, 10], [-358.3, 3.3, 6], [-357.8, 13, 3]], 0, 0.4);
  var w = function (x, y) {
    var xl = -343.9 - (y + 16.1) * 0.3002, m = gsxSm((x - xl) / 0.9) * gsxSm((-16.5 - y) / 0.9);
    return 27.5 - 2.6 * m - 3.5 * gsxSm((-70 - y) / 6);
  };
  var butt = S.sub(S.extrude(o, w, 4.0), 0.4, S.cyl("z", -40, 40, -336, -90.6, 3.2, 0));
  var stud = S.blend(0.5, S.cyl("y", -77, -67, -300, 0, 3.8, 0.4), S.cyl("y", -78.6, -74.2, -300, 0, 7.4, 0.9));
  return gsxPart().sdf("furniture", butt, 1.0, { lip: 1.2 }).sdf("black", stud, 0.4, { lip: 1.0 }).out();
}
