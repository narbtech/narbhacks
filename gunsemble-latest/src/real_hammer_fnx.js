// Gunsemble photoreal pass, hammer-fired pistol: the FN FNX-45 Tactical (featured build), 2026-12-23. Drawn after FN
// America's own right-side product photo of the FNX-45 Tactical (fnamerica.com; shape and proportions only, no
// markings or logos drawn). On the FNX the slide rides on top of a polymer frame (no frame walls up its sides). The
// frame is one moulding: a long tang over a deep, high web; a grip raked about 16 degrees with an inset checkered
// panel on each side and a stippled backstrap and front strap; a thick guard, squared in front; a deep dust cover
// with a four-slot rail running to the nose. The slide's upper half is set in 0.9 mm above a ledge (3.5 mm over the
// bore behind the port, 2.7 mm under it from the port forward); twelve wide serrations on the lower flats at the
// rear and twelve on the upper flats in front, all leaning 16 degrees toward the muzzle. Levers on both sides: a
// decocking/safety paddle under the slide's rear, a long slide stop (thumb tab over the grip, round pivot head ahead
// of the trigger) and an oval magazine button behind the guard; a small takedown lever on the left; a curved DA/SA
// trigger. Barrel and small parts black nitrided steel; the base pad is the long polymer one with a lip up the front
// strap. Photo scale: the slide's 1235 px are the platform's 190 mm slide (0.1538 mm a pixel; FN lists 8.6 in
// overall): x = (px - 155) * 0.1538 from the slide's rear face, y = (244.5 - py) * 0.1538 from the bore. The build
// always uses the 190 mm slide layout (hooks.py), whatever slide style it carries. The frame and its parts are
// written 2.1 mm low (frame top at the platform's slide bottom, -15.5) and lifted by GSX_FNX.lift as a whole, so the
// seam sits 13.4 mm under the bore as on the photo and the slide is that much shallower; the magazine well and the
// hammer slots are cut after the lift (magazine and hammer stay where the platform puts them). Rail face at -31.4.
// Turned on per build by the frame's p.gsxFnx (real_home_builds.js); hooks.py passes it at the slide, frame, barrel,
// grips, controls, slide stop, takedown, magazine catch, trigger, base pad, extractor, front sight and light.
var GSX_FNX = {
  lift: 2.1,            // frame, pad, trigger and levers raised 2.1 mm to the photo's seam (-13.4)
  railY: -31.4, railX0: 125.5, railX1: 184.5, dcY: -25.9, guardFront: 123.3,
  slots: [139, 149.5, 160, 170.5],
  wTop: 13.0, wTang: 13.4, wGrip: 15.4, wGuard: 5.6,   // frame half widths: dust cover, tang, grip, guard
  inset: 0.9, ledgeR: 3.5, ledgeF: -2.7, stepX: 90, port: [74.5, 108],
  frontDx: 12,          // front sight 12 mm nearer the muzzle than the platform's (the photo's sits 6 mm from the nose)
  extr: [2, -4.2]       // extractor moved down onto the lower flat, behind the port (photo: x 55-75, y -3.3..1.2)
};
function gsxFnxTry(name, fn) { return gsxPs90Try("fnx-" + name, fn); }
function gsxFnxMove(o, dx, dy) {
  if (!o || !o.map) return o;
  return o.map(function (it) { var g = it.geo.clone(); g.translate(dx, dy, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return Object.assign({}, it, { geo: g }); });
}
// grip lines (traced, frame coordinates): backstrap and front strap below the web, the grip's bottom edge
function gsxFnxBack(y) { return 0.286 * (y + 68.1); }
function gsxFnxFrontS(y) { return 57.1 + 0.318 * (y + 68.1); }
function gsxFnxBot(x) { return x < 20 ? -131.2 + 0.312 * (20 - x) : -131.2 + 0.3 * (x - 20); }
// the checkered panel: 5 mm inside both straps, 7 mm over the bottom edge, its top under the magazine button
function gsxFnxPanel(x, y) {
  var e = Math.min(-60 - 0.1667 * (x - 4) - y, y - gsxFnxBot(x) - 7, x - gsxFnxBack(y) - 5, gsxFnxFrontS(y) - 5 - x);
  return gsxSm(e + 0.5);
}
// ---- frame
function gsxFnxFrame() {
  var S = GSXS, F = GSX_FNX, TP = fn.TRIGGER_PIN, RY = F.railY - F.lift, dc = F.dcY;
  // side outline: top along the slide, the nose, the dust cover's lower edge, the guard, the front strap, the grip's
  // bottom, the backstrap, the web and the tang
  var outer = S.fillet([[-7.6, -15.5, 0], [191.2, -15.5, 0], [191.2, dc, 1.3], [129.2, dc, 1.5], [126.4, -29.5, 3], [124.6, -35.4, 3],
    [123.2, -40.5, 6], [123.2, -47, 6], [122.0, -53.5, 5], [119.4, -58.0, 5], [115.4, -61.6, 5], [110.0, -63.8, 5], [103.8, -65.2, 6],
    [94, -66.5, 8], [84, -66.6, 8], [76.5, -65.8, 5], [70.0, -64.0, 3], [64.4, -62.6, 1.2], [60.6, -64.1, 2], [57.6, -67.6, 4],
    [53.0, -81.5, 20], [47.0, -100, 20], [41.2, -118.1, 5], [39.4, -125.6, 1.2], [26.5, -131.1, 8], [20, -131.3, 6], [-13.9, -120.6, 1.6],
    [-14.4, -118.4, 3], [-10.5, -102.1, 20], [-4.5, -82.1, 20], [0.4, -66.9, 8], [3.2, -59.5, 6], [6.3, -53.4, 6], [7.6, -47.1, 6],
    [6.6, -42.1, 4], [4.6, -38.6, 3], [1.4, -36.1, 3], [-4.9, -34.1, 3], [-9.5, -32.1, 3], [-13.0, -29.3, 3.5], [-14.9, -25.1, 3.5],
    [-14.0, -20.9, 3], [-10.9, -18.1, 2], [-8.3, -16.1, 1]]);
  // the trigger opening
  var hole = S.fillet([[70.5, -35.6, 1.5], [106.5, -35.6, 2.5], [112.3, -38.1, 3], [115.5, -42.1, 3], [116.9, -46.1, 3], [116.3, -50.1, 3],
    [114.0, -54.1, 3], [110, -57, 3], [103, -59.0, 4], [90, -59.5, 6], [78, -59.1, 4], [70.5, -57.3, 3], [66.9, -54.1, 3], [64.9, -50.1, 3],
    [64.7, -46.1, 3], [65.8, -42.1, 3], [68, -38.6, 2]]);
  var sh = S.shape([outer, hole], 0.3);
  // half width: dust cover 13, tang 13.4 widening down into the 15.4 grip, guard 5.6; the panels set in 0.6
  var zones = function (x, y) { return [gsxSs(-39, -34.5, y), 1 - gsxSs(58, 64.5, x), 1 - gsxSs(30, 44, x)]; };
  var w = function (x, y) {
    var z = zones(x, y), top = gsxLerp(F.wTang, F.wTop, gsxSs(54, 62, x));
    var up = gsxLerp(top, F.wGrip, z[2] * gsxSs(-19, -33, y)), lo = gsxLerp(F.wGuard, F.wGrip, z[1]);
    return gsxLerp(lo, up, z[0]) - 0.6 * gsxFnxPanel(x, y);
  };
  // edge rounding: crisp along the slide, round on the grip (squarer at its bottom, where the pad meets it), guard 2.4
  var r = function (x, y) {
    var z = zones(x, y);
    var up = gsxLerp(0.7, gsxLerp(1.4, 4.0, z[2] * gsxSs(-20, -32, y)), gsxSs(-15.5, -18.5, y));
    var grip = gsxLerp(1.6, 5.5, gsxSs(gsxFnxBot(x) + 1, gsxFnxBot(x) + 7, y));
    return gsxLerp(gsxLerp(2.4, grip, z[1]), up, z[0]);
  };
  var body = S.extrude(sh, w, r);
  // the rail: MIL-STD-1913 section under the dust cover (face at RY, 45 degree bevels to the full 21.2 mm, a neck
  // up into the cover), its front curving up into the nose
  var RS = gsxShape([[-2, dc + 0.9], [9.4, dc + 0.9], [9.4, dc, 0.2], [10.6, RY + 3.2, 0.2], [10.6, RY + 2.8, 0.2], [7.8, RY, 0.3], [-2, RY]], 0, 0.2);
  var x0 = F.railX0, x1 = F.railX1;
  var rail = {
    f: function (x, y, z) {
      var d = RS.d(Math.abs(z), y), q = Math.max(x0 - x, x - x1 - 6.6 * Math.sqrt(Math.max(0, y - RY) / 7.6));
      return q > 0 && d > 0 ? Math.sqrt(d * d + q * q) : Math.max(d, q);
    },
    b: [x0 - 1, RY - 1, -11.6, 192.5, dc + 1.5, 11.6]
  };
  var frame = S.blend(1.2, body, rail);
  var cuts = [];
  // the slot the trigger hangs through: pointed at both ends across the frame and under a ridged roof, so none of its
  // walls faces exactly sideways (a wall seen edge-on 9 mm inside the frame still draws a hairline through it in the
  // side views; see the renderer's notes on edge-on slivers)
  cuts.push({
    f: function (x, y, z) {
      var az = Math.abs(z), side = (Math.abs(x - 81.5) * 9 + az * 18 - 162) / 20.12, roof = (y + 20 + 0.6 * az) / 1.166;
      return Math.max(side, roof, -41 - y);
    },
    b: [63.5, -41, -9, 99.5, -20, 9]
  });
  cuts.push(S.cyl("z", -20, 20, TP[0], TP[1], 1.7));                               // trigger pin hole (the pin shows in it)
  F.slots.forEach(function (c) { cuts.push(S.box(c - 2.1, c + 2.1, RY - 2, RY + 3.0, -12, 12, 0.3)); });
  frame = S.move(S.sub(frame, 0.4, ...cuts), 0, F.lift, 0);
  // after the lift, where the platform's parts stand: the magazine well, raked 12.2 degrees with the magazine (0.3 mm
  // round it), open at the bottom and into the slide; the hammer slots through the tang's top where the cocked
  // hammer stands, deeper inside for its body and the sear
  frame = S.sub(frame, 0.4, S.rotZ(S.box(23.25 - 16.6, 23.25 + 16.6, -153, -9, -12.6, 12.6, 1.0), -12.16, 23.25, -73),
    S.box(-13.5, 17, -19.6, -8, -4.4, 4.4, 0.4), S.box(-3, 17, -30, -8, -4.4, 4.4, 0.4), S.box(5, 17, -37, -8, -4.4, 4.4, 0.4));
  // moulded texture on the grip: checkering on the panels, stipple on the straps and round the panels; smooth above
  // the magazine button and along the bottom edge
  var tex = function (x, y, zz, nx, ny, nz) {
    y -= F.lift;
    if (y > -56 || y < gsxFnxBot(x) + 6 || x < gsxFnxBack(y) - 2 || x > gsxFnxFrontS(y) + 2 || (y > -66 && x > 58)) return null;
    var pm = gsxFnxPanel(x, y);
    if (Math.abs(nz) > 0.55 && pm > 0.02) return [2, 1.291, 1.45, pm];
    var e = Math.min(-56 - y, y - gsxFnxBot(x) - 6) / 1.5;
    return [1, 0, 0.75, Math.min(1, e) * (1 - pm)];
  };
  return gsxPart().sdf("metal", frame, 0.6, { lip: 1.2, tex: tex }).out();
}
// base pad: the long polymer pad under the whole grip, its lip curving up the front strap (traced; a hairline under
// the frame's bottom edge), in the frame's finish as FN's
function gsxFnxPad(me) {
  var lo = me === 20 ? 12 : 0, k = function (p) { return p[1] < -131 ? [p[0], -131 + (p[1] + 131) * 0.903, p[2]] : p; };
  var o = gsxShape([[-13.9, -120.85, 0.6], [-8, -122.95, 0], [0, -125.45, 0], [10, -128.45, 0], [20, -131.45, 2], [26.5, -131.35, 0], [30, -129.95, 0],
    [34, -128.55, 0], [38, -126.95, 0], [39.3, -126.2, 0.6], [40.5, -129, 2], [41.6, -133, 2], [42.3, -138 - lo, 3], [41.5, -142.6 - lo, 3],
    [38.5, -145.2 - lo, 3], [30, -146.4 - lo, 4], [17.5, -146.1 - lo, 4], [9.5, -144.1 - lo, 4], [3.2, -142.1 - lo, 4], [-2.6, -140.1 - lo, 3],
    [-8.2, -136.1 - lo, 3], [-10.8, -132.1 - lo * 0.5, 3], [-11.4, -128.1, 2], [-13.2, -124.1, 2]].map(k), 0, 0.25);
  var b = GSXS.extrude(o, 14.9, function (x, y) { return gsxLerp(1.2, 3.0, gsxSs(-127, -136, y)); });
  return gsxPart().sdf("metal", GSXS.move(b, 0, GSX_FNX.lift, 0), 0.4, { lip: 1.0 }).out();
}
// trigger: the curved DA/SA blade (traced), a hump at the back of its top, the tip curled forward
function gsxFnxTrigger() {
  var TP = fn.TRIGGER_PIN, w0 = GSX_FNX.wTop - 0.05;
  var o = gsxShape([[82.0, -21.0, 2.0], [88.5, -21.2, 2.5], [91.8, -27, 3], [91.2, -34.5, 4], [89.4, -38.1, 6], [87.6, -43, 8], [87.5, -48, 8],
    [88.8, -52.3, 6], [91.0, -55.2, 3], [93.4, -57.0, 1.2], [91.5, -58.0, 1.2], [86.5, -58.0, 1.5], [83.2, -56.8, 2], [82.4, -54, 6],
    [81.4, -50, 8], [80.8, -46, 6], [79.6, -43.2, 3], [76.0, -41.6, 3], [72.8, -39.8, 2.5], [71.2, -37.6, 2], [72.2, -34.2, 3], [76.5, -27, 4]], 0, 0.15);
  var L = GSX_FNX.lift;
  return gsxPart().sdf("gsxNitride", GSXS.move(GSXS.extrude(o, 3.0, 1.5), 0, L, 0), 0.3, { lip: 1.0 })
    .kit("gsxNitride", [Q(1.6, -w0, w0, TP[0], TP[1] + L, 14)]).out();
}
// decocking/safety levers, both sides: a paddle from a round end under the hammer forward and up to the thumb, three
// ridges along its front half
function gsxFnxControls() {
  var S = GSXS, o = gsxShape([[-2.0, -25.4, 2.5], [-0.4, -21.0, 3], [23.7, -16.3, 2.2], [27.0, -18.8, 2.0], [25.7, -22.0, 2.2], [1.0, -29.9, 3]], 0, 0.15);
  var out = [];
  [-1, 1].forEach(function (s) {
    var g = [];
    for (var k = -1; k <= 1; k++) { var y = -22.3 + 1.75 * k; g.push(S.rotZ(S.box(9, 26.5, y - 0.3, y + 0.3, s > 0 ? 15.75 : -17, s > 0 ? 17 : -15.75, 0.1), 13.9, 13, -22.3)); }
    out.push(S.sub(S.extrude(o, 1.75, 0.9, s * 14.5), 0.1, ...g));
  });
  return gsxPart().sdf("gsxNitride", S.move(S.union(out[0], out[1]), 0, GSX_FNX.lift, 0), 0.3, { lip: 1.0 }).out();
}
// slide stops, both sides: grooved thumb tab over the grip, a flat arm along the frame's top edge, the round pivot head
function gsxFnxSlideStop() {
  var S = GSXS, tab = gsxShape([[33.5, -15.7, 0.6], [44.6, -15.7, 0.6], [45.7, -17.6, 1], [45.3, -22.7, 1.5], [31.6, -22.9, 1.5], [31.4, -19.2, 1.0]], 0, 0.15);
  var arm = gsxShape([[40, -15.7, 0.5], [100, -15.7, 1], [100, -19.4, 1], [40, -19.4, 0.5]], 0, 0.2);
  var out = [];
  [-1, 1].forEach(function (s) {
    var g = [];
    [-18.3, -19.7, -21.1].forEach(function (y) { g.push(S.box(32.6, 44.6, y - 0.3, y + 0.3, s > 0 ? 15.5 : -16.5, s > 0 ? 16.5 : -15.5, 0.1)); });
    out.push(S.sub(S.extrude(tab, 1.55, 0.7, s * 14.45), 0.1, ...g), S.extrude(arm, 0.55, 0.3, s * 13.25),
      S.cyl("z", s > 0 ? 12.7 : -14.3, s > 0 ? 14.3 : -12.7, 102.6, -19.7, 4.6, 0.6));
  });
  return gsxPart().sdf("gsxNitride", S.move(S.union.apply(null, out), 0, GSX_FNX.lift, 0), 0.3, { lip: 1.0 }).out();
}
// takedown lever, left side only: a small paddle hanging down ahead of the slide stop's head
function gsxFnxTakedown() {
  var o = gsxShape([[109.5, -18.8, 2.5], [116.5, -18.8, 2.5], [118.5, -27.5, 1.8], [114.8, -28.6, 1.8]], 0, 0.15);
  return gsxPart().sdf("gsxNitride", GSXS.move(GSXS.extrude(o, 0.8, 0.4, -13.6), 0, GSX_FNX.lift, 0), 0.3, { lip: 0.8 }).out();
}
// magazine buttons, both sides: an oval pad behind the guard, its front end lower
function gsxFnxMagRel() {
  var o = gsxShape([[43.22, -48.26, 3.0], [57.70, -53.52, 3.0], [55.58, -59.34, 3.0], [41.10, -54.08, 3.0]], 0, 0.15);
  var b = GSXS.union(GSXS.extrude(o, 0.95, 0.6, 15.95), GSXS.extrude(o, 0.95, 0.6, -15.95));
  return gsxPart().sdf("gsxNitride", GSXS.move(b, 0, GSX_FNX.lift, 0), 0.3, { lip: 1.0 }).out();
}
// ---- slide
// one slanted groove pair (both sides) on the face at half width f, centred at xc at height ym, from y0 to y1
function gsxFnxGroove(out, xc, ym, y0, y1, f) {
  var w = 1.5, d = 0.8, t = 0.3, x0 = xc - w / 2;
  var g = Tr(N([[x0 + t, f - d], [x0 + w - t, f - d], [x0 + w, f + 0.02], [x0 + w, f + 1.6], [x0, f + 1.6], [x0, f + 0.02]]), y0, y1);
  g = Px(g, new ut().set(1, 0.29, 0, -0.29 * ym, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  out.push(g, Ur(g));
}
function gsxFnxSlide(t) {
  // FN's 190 mm slide whatever the style (the long style's layout is turned off for this build in hooks.py)
  var F = GSX_FNX, e = J5(false), r = fn.BREECH_X, n = fn.SLIDE_TOP, hw = fn.HALF_W, hi = hw - F.inset, sb = -15.5 + F.lift;
  // section: flat sides from the bottom (on the frame, 13.4 under the bore) to a broad top bevel
  var a = Pe(N([[-hw, sb], [hw, sb], [hw, 7.2, 0.5], [8.0, n, 1.0], [-8.0, n, 1.0], [-hw, 7.2, 0.5]]), 0, e, 0.8, 2);
  // inside: open underneath, the breech block solid above the firing pin
  a = Qe(a, bt([q(N([[3, -17], [e - 8, -17], [e - 8, 9.4], [r, 9.4], [r, -5.5], [3, -5.5]]), -8.9, 8.9)]));
  var s = [];
  // the upper slide set in above its ledge (45 degree step), both sides
  var slab = function (x0, x1, yl) { var g = Pe(N([[hi, yl + F.inset], [hw + 0.02, yl], [20, yl], [20, 20], [hi, 20]]), x0, x1); s.push(g, Ur(g)); };
  slab(-1, F.stepX, F.ledgeR);
  slab(F.stepX, e + 1, F.ledgeF);
  // ejection port on the right and over the top, its lower edge on the front ledge's line
  s.push(q(N([[F.port[0], F.ledgeF], [F.port[1], F.ledgeF], [F.port[1], 20], [F.port[0], 20]]), -6.5, 20));
  s.push(le(7.6, e - 9, e + 1, 0, 0, 36), le(3.3, e - 9, e + 1, fn.SPRING_Y, 0, 16), le(2.4, -1, r + 1, 0, 0, 14));
  s.push(X(4, 14, n - 3.4, 20, -20, 20));                                         // rear sight dovetail
  var l = e - 24 + F.frontDx;
  s.push(X(l, l + 10, n - 3, 20, -20, 20));                                       // front sight dovetail, near the nose
  s.push(X(87, 101, sb - 0.5, sb + 1.6, -20, -10), X(87, 101, sb - 0.5, sb + 1.6, 10, 20)); // slide stop notches
  if (t === "optic" || t === "longoptic") s.push(X(fn.DECK_X0, fn.DECK_X1, fn.DECK_Y, 20, -20, 20));
  // serrations leaning 16 degrees toward the muzzle, 3.1 mm apart: twelve on the lower flats at the rear, twelve on
  // the upper flats in front (positions read on the photo, at heights -6 and +2)
  for (var k = 0; k < 12; k++) gsxFnxGroove(s, 3.4 + 3.1 * k, -6, sb + 1.3, F.ledgeR - 0.1, hw);
  for (var j = 0; j < 12; j++) gsxFnxGroove(s, e - 63.4 + 3.1 * j, 2, F.ledgeF + 1.1, 7.9, hi);
  // rear: the top corner chamfered back (under the rear sight's base, as the base); nose: the top edge rounded over,
  // the lower front edge broken
  s.push(q(N([[-1, 8.5], [5.34, 13.6], [-1, 13.6]]), -20, 20));
  s.push(q(N([[e - 4.5, n + 0.02], [e - 2.2, n - 0.5], [e - 0.6, n - 1.7], [e + 1, n - 2.6], [e + 1, 20], [e - 4.5, 20]]), -20, 20));
  s.push(q(N([[e - 1.6, sb - 0.5], [e + 1, sb - 0.5], [e + 1, sb + 2.1]]), -20, 20));
  a = Qe(a, bt(s));
  return new U().add("slide", a).build();
}
