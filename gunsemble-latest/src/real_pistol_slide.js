// Gunsemble photoreal pass, striker pistol: laid out to a real pistol. This file: the layout table, the slide and
// the parts that ride in it.
// The base app drew this pistol with a slide 3.3 mm too tall, a frame too shallow between the slide and the grip,
// a trigger guard too low and too far back and a rail hung under the dust cover. Everything here is placed from
// measurements on a left-side photograph of a full-size pistol of this pattern (Wikimedia Commons, "Glock 17 Gen 5
// Gun white bg crop.png", CC BY 2.0), scaled to its 186 mm slide: x 0 at the slide's rear face, +x to the muzzle,
// y 0 on the bore line, +z the right side, millimetres. Shape and proportions only: no markings are drawn and no
// drawings were used. The app's own constants (Ds, dT) are patched to the same layout in hooks.py, so what the
// app still builds itself follows. Same parts, options and behaviour as before.
var GSX_PS = {
  top: 10.5, bot: -11.2, hw: 12.75,   // slide: top line, lower edge of the flats, half width
  bevY: 8.5, bevZ: 9.4,               // top bevels from (hw, bevY) to (bevZ, top): about 30 degrees, as on the real slide
  chinY: -19.8, chinZ: 7.3,           // the recoil spring ring under the nose; it rides inside the frame's dust cover
  fTop: -11.7,                        // frame: top line
  fwB: 13.6, fwD: 12.6,               // frame: half width of the body, and of the dust cover (a step narrower)
  fFront: -1.1,                       // frame: front face, from the slide's nose
  dcBot: -26.5,                       // dust cover underside = underside of the accessory rail
  pinT: [83.3, -22.1], pinL: [88.8, -16.5], pinH: [19.1, -38.2],   // trigger pin, locking block pin, trigger housing pin
  lock: [95, -19.1],                  // slide lock (take-down tabs)
  stop: [54.7, -15.2],                // slide stop lever: centre of its pad
  catchC: [55.6, -45.8]               // magazine catch: centre of its button
};
// heights on the base app's slide flat (-14.5 to 7.7) carried over to the real flat
function gsxPsY(y) { var P = GSX_PS; return P.bot + (y + 14.5) * (P.bevY - P.bot) / 22.2; }
// the slide's cross-section as [z, y] corner points (third number: corner radius)
function gsxPsSection(bot, cut) {
  var P = GSX_PS, hw = P.hw, bz = P.bevZ, by = P.bevY;
  if (cut) { bz = cut[0]; by = cut[1]; }
  return [[-(hw - 0.35), bot], [hw - 0.35, bot], [hw, bot + 0.35], [hw, by, 0.5], [bz, P.top, 0.9], [-bz, P.top, 0.9], [-hw, by, 0.5], [-hw, bot + 0.35]];
}
// one flat-bottomed groove cut into both flats: x0 its rear edge, w its width, from y0 up to y1, d deep, leaning
// `lean` degrees (top toward the muzzle)
function gsxPsGroove(out, x0, w, y0, y1, d, lean) {
  var hw = GSX_PS.hw, t = Math.min(0.42, w * 0.16);
  var g = Tr(N([[x0 + t, hw - d], [x0 + w - t, hw - d], [x0 + w, hw + 0.02], [x0 + w, hw + 1.6], [x0, hw + 1.6], [x0, hw + 0.02]]), y0, y1);
  if (lean) g = Ut(g, -lean, [x0 + w / 2, (y0 + y1) / 2, 0]);
  out.push(g, Ur(g));
}
// a window through both walls: x0..x1, y0..y1, corner radius r, leaning like the grooves
function gsxPsWindow(out, x0, x1, y0, y1, r, lean) {
  var g = q(N([[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]]), 8.4, 14.5);
  if (lean) g = Ut(g, -lean, [(x0 + x1) / 2, (y0 + y1) / 2, 0]);
  out.push(g, Ur(g));
}
// t style, e {dL, optic, front}
function gsxPistolSlide(t, e) {
  e = e || {};
  var P = GSX_PS, r = e.dL ?? 0, optic = e.optic ?? true, front = e.front ?? true, L = Ds.SLIDE_LEN + r, hw = P.hw;
  var oem = t === "standard";
  var lean = ["window", "duty", "zps5", "ggp5", "ggp3"].includes(t) ? 25 : 0;
  var duty = t === "duty";
  var a = Pe(N(gsxPsSection(P.bot)), 0, L, oem ? 0.7 : 0.45, 2);
  // inside: open underneath from the breech face forward, the breech block solid above the striker channel
  a = Qe(a, bt([q(N([[4, -20], [L - 9.5, -20], [L - 9.5, 7.3], [72, 7.3], [72, -6.2], [4, -6.2]]), -9.2, 9.2), le(3.3, -2, 66, 0.8, 0, 16)]));
  var s = [], o2 = [], side = function (g) { s.push(g, Ur(g)); };
  // ejection port: right side and over the top to just past the centre; its lower edge is relieved
  s.push(Pe(N([[-4.3, 20], [-4.3, 11.2], [-2.5, 9.4], [-2.5, -1.5], [11.85, -1.5], [13.7, -3.35], [20, -3.35], [20, 20]]), 73, 105));
  // barrel bore, rear sight dovetail, optic deck, the pocket the cover plate slides into
  s.push(le(7.5, L - 14, L + 6, 0, 0, 32), X(7, 14.2, 8.6, 12, -14, 14), X(-1, 1.75, -13, 5.75, -8.95, 8.95));
  if (optic) s.push(X(Ds.DECK_X0, Ds.DECK_X1, Ds.DECK_Y, 12, -14, 14));
  // extractor seat on the right flat
  s.push(X(51.6, 73.4, -3.1, 1.45, hw - 1.1, hw + 1));
  // nose: the flats run in toward the muzzle
  var nb = oem ? 6.6 : 5.2, na = oem ? 17 : 13;
  side(Ku(X(L - nb, L + 9, -20, 14, hw, hw + 9), na, [L - nb, 0, hw]));
  // rear grooves
  var yg0 = -10.2, yg1 = 8.3, k, x, S;
  if (oem) for (k = 0; k < 7; k++) gsxPsGroove(s, 10 + k * 5.1, 3, yg0, yg1, 0.7, 0);
  else if (!["zps1", "piranha", "reptile"].includes(t)) for (k = 0; k < 8; k++) gsxPsGroove(s, 8.6 + k * 4.3, 2.5, yg0 + (lean ? 0.5 : 0), yg1 - (lean ? 0.9 : 0), 0.85, lean);
  // front grooves: n of them ending 13.3 mm (factory) or 16.6 mm behind the nose
  var fr = function (n) {
    if (oem) for (var j = 0; j < n; j++) gsxPsGroove(s, L - 16.3 - (n - 1 - j) * 4.95, 3, -10.4, 7.7, 0.7, 0);
    else for (var j2 = 0; j2 < n; j2++) gsxPsGroove(s, 128.6 + r + (7 - n) * 4.3 + j2 * 4.3, 2.5, yg0 + (lean ? 0.5 : 0), yg1 - (lean ? 0.9 : 0), 0.85, lean);
  };
  var topWin = function (cx, len, w) { s.push(Tr(Ar(cx, 0, len, w), 5, 12)); };
  var scallop = function (cx) { var g = de(80, -16, 12, cx, hw + 77.9, 96); o2.push(g, Ur(g)); };
  switch (t) {
    case "standard": if (front) fr(r < -18 ? 4 : r < -10 ? 5 : 7); break;
    case "window":
      for (k = 0; k < 3; k++) { S = 124 + r + k * 11.5; gsxPsWindow(s, S, S + 4.6, gsxPsY(-9), gsxPsY(6.6), 0.8, lean); }
      topWin(136 + r, 34, 7.4);
      for (k = 0; k < 2; k++) gsxPsGroove(s, 111.1 + r + k * 4.3, 2.5, yg0 + 0.5, yg1 - 0.9, 0.85, lean);
      break;
    case "duty": fr(7); break;
    case "hypercomp": topWin(141 + r, 30, 8.4); break;
    case "zps1": scallop(26); scallop(144 + r); break;
    case "zps4": scallop(144 + r); break;
    case "zps5":
      scallop(146 + r);
      for (k = 0; k < 2; k++) { S = 113 + r + k * 9; gsxPsWindow(s, S, S + 4.2, gsxPsY(-8), gsxPsY(5.6), 0.8, lean); }
      break;
    case "piranha":
      // teeth along both shoulders
      [8, 124 + r].forEach(function (b) { for (var j = 0; j < 9; j++) { x = b + j * 4.2; side(Ft(X(x, x + 2.2, 6.4, 14.4, 9.2, 17.2), 45, [x, 10.4, 13.2])); } });
      break;
    case "reptile":
      // three staggered rows of diamond pockets
      [9, 128 + r].forEach(function (b) { for (var row = 0; row < 3; row++) for (var j = 0; j < 6; j++) { var v = b + j * 5.6 + row % 2 * 2.8, yk = gsxPsY(-9 + row * 5.6) + 0.6; side(Ut(X(v - 1.7, v + 1.7, yk - 1.7, yk + 1.7, hw - 0.75, hw + 1.25), 45, [v, yk, 0])); } });
      break;
    case "special": fr(7); topWin(140 + r, 26, 6.4); break;
    case "ggp5": fr(7); topWin(141 + r, 30, 7.6); o2.push(X(104 + r, 158 + r, 9.7, 12, -14, 14)); break;
    case "ggp3": fr(4); gsxPsWindow(s, 110 + r, 134 + r, gsxPsY(-3.4), gsxPsY(2.6), 0.8, 0); break;
  }
  // the nose's front edges: the factory slide is rounded over top and bottom, the others carry a plain chamfer
  if (oem) s.push(q(N([[L - 4.7, 11.5], [L - 3.3, 9.7], [L - 2.4, 8.7], [L - 1.6, 7], [L - 0.75, 5.5], [L - 0.2, 3.4], [L + 0.02, 1], [L + 2, 1], [L + 2, 11.5]]), -14, 14),
    q(N([[L + 0.02, -4], [L - 0.5, -6.8], [L - 1.1, -8.6], [L - 1.1, -21], [L + 2, -21], [L + 2, -4]]), -14, 14));
  else if (t !== "hypercomp") s.push(q(N([[L - 4.4, 10.8], [L + 1, 10.8], [L + 1, 8.1]]), -9.6, 9.6));
  a = Qe(a, bt(s));
  if (duty) { var dc = Pe(N([[13.6, 5.9], [13.6, 11.6], [7.9, 11.6]]), 104 + r, L + 1); o2.push(dc, Ur(dc)); }
  for (k = 0; k < o2.length; k += 2) a = Qe(a, o2[k + 1] ? bt([o2[k], o2[k + 1]]) : o2[k]);
  // the recoil spring ring under the nose
  var chin = Pe(N([[-P.chinZ, P.chinY, 3.4], [P.chinZ, P.chinY, 3.4], [P.chinZ, P.bot + 0.6], [-P.chinZ, P.bot + 0.6]]), L - 9.5, L - (oem ? 1.1 : 0.3), 0.4);
  chin = Qe(chin, le(2.95, L - 12, L + 4, Ds.SPRING_Y, 0, 20));
  var w = new U().add("slide", a, chin);
  if (t === "hypercomp") {
    // the compensator the kit hangs on the nose: the slide's own section carried forward, two ports on top
    var b = Pe(je(N(gsxPsSection(P.bot - 0.6)), jt(0, 0, 5.4)), L - 0.5, L + 25, 0.8);
    b = Qe(b, bt([X(L + 4, L + 9, 2, 20, -5.4, 5.4), X(L + 13, L + 18, 2, 20, -5.4, 5.4)]));
    w.add("slide", b);
  }
  return w.build();
}
// ---- parts that ride in the slide
// a base part reshaped point by point (fn) and moved; a fresh copy, so the base's cached shapes stay as they are
function gsxPsMoved(o, dx, dy, fn) {
  if (!Array.isArray(o)) return null;
  return o.map(function (it) {
    var g = it.geo.clone();
    if (fn) {
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) { var v = fn(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v[0], v[1], v[2]); }
      p.needsUpdate = true;
    }
    if (dx || dy) g.translate(dx || 0, dy || 0, 0);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
// cover plates sit flush in the slide's rear face (the base app stood them 1.7 to 2.5 mm proud of it)
function gsxPistolPlate(o) { return gsxPsMoved(o, 0, 0, function (x, y, z) { return [x + 1.55, 5.6 + (y - 5.6) * 0.923, z]; }); }
function gsxPistolBackplate(o) { return gsxPsMoved(o, 0, 0, function (x, y, z) { return [(x - 0.2) * 0.704 + 1.75, 5.6 + (y - 5.6) * 0.923, z]; }); }
// extractor: a bar let into the right flat, its claw at the port's rear edge
function gsxPistolExtractor() {
  var hw = GSX_PS.hw;
  return new U().add("steel", z(51.8, 73.2, -2.95, 1.3, hw - 1, hw + 0.1, 0.3), X(70.5, 73.6, -2.7, 1.25, 10.5, hw - 0.9)).build();
}
function gsxPistolOpticCover() {
  var P = GSX_PS, x0 = Ds.DECK_X0, x1 = Ds.DECK_X1;
  return new U().add("slide", Pe(N([[-P.hw, 8.05], [P.hw, 8.05], [P.hw, P.bevY, 0.5], [P.bevZ, P.top, 0.9], [-P.bevZ, P.top, 0.9], [-P.hw, P.bevY, 0.5]]), x0 + 0.15, x1 - 0.15, 0.3))
    .add("steel", de(1.7, 10.3, 10.75, x0 + 7, 6, 10), de(1.7, 10.3, 10.75, x0 + 7, -6, 10), de(1.7, 10.3, 10.75, x1 - 7, 6, 10), de(1.7, 10.3, 10.75, x1 - 7, -6, 10)).build();
}
// the rear sight sits 3.2 mm further forward, where the real dovetail is
function gsxPistolRear(o) { return gsxPsMoved(o, 3.2, 0); }
