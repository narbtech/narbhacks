// Gunsemble photoreal pass, hammer-fired pistol: the Beretta 92 family (M9A4 featured build), 2026-12-23. Measured
// on Beretta's own M9A4 product photos (beretta.com FA0060, left side, right side and right front 3/4; shape and
// proportions only, no markings drawn): the slide is open on top from the breech to a short front bridge that
// carries the front sight; the walls stand at about the bore line, a little lower over the chamber; the slide rides on
// top of the frame (no frame walls up its sides); the flats end at a bevel line below the bore and the upper slide
// tapers in above it; front and rear serrations are 20 fine grooves leaning about 15 degrees toward the muzzle; the
// barrel is round at the chamber (no hood) and greyer and lighter than the FDE slide.
// The photo was mapped onto the platform's slide by length (rear face x 0, front face x e) and by the bore line (y 0).
// Kept from the base layout so the sights, optic deck and lockwork still fit: slide height and top (fn.SLIDE_TOP),
// the rear sight and the optic deck. The real 92's slide top is ~3.5 mm lower over the bore than this platform's,
// so the bridge and the rear section stand ~5 mm over the barrel here (on the real gun ~2 mm).
// Turned on per build by the frame's p.gsxBer (real_home_builds.js); hooks.py hands it to the slide, frame, barrel
// and front sight through GSX_BER.cur at their call sites, each with its own cache key.
var GSX_BER = {
  cur: null,
  frontDx: 11,                 // front sight moved forward onto the bridge (base: dovetail at e-24..e-14)
  faceX: 76,                   // the rear section's front face (just ahead of the breech at fn.BREECH_X 72)
  lowY: -2.7, lowX: 107,       // the walls' dip over the chamber, back to the face
  wallY: -0.5,                 // the walls' top along the barrel
  bevY: -3.9,                  // bevel line: flats below it, the upper slide tapers in above it
  serrY0: -14.3, serrY1: -4.3, serrLean: 0.268, serrP: 2.05, serrW: 1.4, serrD: 0.75,
  // decocker (G) on the slide's rear sides: drum centre and radius, the paddle reaching forward; the red dot below it
  // (left-side photo, zoomed: drum ~11 mm across at x 17.8 just over the bore line, paddle to x 35, dot at x 21.4, y -11)
  dec: { x: 17.8, y: 0.5, r: 5.6 }, dot: [21.4, -11, 1.3]
};
// slanted groove pair (both sides), x0 = groove's rear edge at the band's middle height
function gsxBerGroove(out, x0) {
  var B = GSX_BER, hw = fn.HALF_W, w = B.serrW, d = B.serrD, t = 0.3, y0 = B.serrY0, y1 = B.serrY1, ym = (y0 + y1) / 2;
  var g = Tr(N([[x0 + t, hw - d], [x0 + w - t, hw - d], [x0 + w, hw + 0.02], [x0 + w, hw + 1.6], [x0, hw + 1.6], [x0, hw + 0.02]]), y0, y1);
  g = Px(g, new ut().set(1, B.serrLean, 0, -B.serrLean * ym, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  out.push(g, Ur(g));
}
function gsxBerSlide(t) {
  var B = GSX_BER, lg = t === "long" || t === "longoptic", e = J5(lg), r = fn.BREECH_X, n = fn.SLIDE_TOP, hw = fn.HALF_W;
  // section: flats from the bottom to the bevel line, then the upper slide tapered in to a rounded top
  var sec = [[-hw, -15.5], [hw, -15.5], [hw, B.bevY, 0.4], [10.7, B.wallY, 0.8], [10.3, 8.4, 2.4], [8.2, n, 1.2],
    [-8.2, n, 1.2], [-10.3, 8.4, 2.4], [-10.7, B.wallY, 0.8], [-hw, B.bevY, 0.4]];
  var a = Pe(N(sec), 0, e, 0.8, 2);
  // inside: open underneath, close round the barrel, the breech block solid above the firing pin
  a = Qe(a, bt([q(N([[3, -17], [e - 8, -17], [e - 8, 8.4], [r, 8.4], [r, -5.5], [3, -5.5]]), -7.9, 7.9)]));
  var s = [];
  // the open top: the rear section's face, the dip over the chamber, the walls along the barrel, the bridge's
  // rear face curving up (traced on the right side; the left matches within half a millimetre)
  s.push(q(N([[B.faceX, 20], [B.faceX, B.lowY, 2.3], [B.lowX, B.lowY, 1.5], [B.lowX + 2.5, B.wallY, 1.5], [e - 24, B.wallY, 3],
    [e - 20, 0.6, 1.5], [e - 17.5, 2.6, 1.2], [e - 15.8, 5.4, 0.8], [e - 15, 8.8, 0.4], [e - 14.8, 20]]), -20, 20));
  s.push(le(7.6, e - 9, e + 1, 0, 0, 36), le(3.3, e - 9, e + 1, fn.SPRING_Y, 0, 16), le(2.4, -1, r + 1, 0, 0, 14));
  s.push(X(4, 14, n - 3.4, 20, -20, 20));                                 // rear sight dovetail
  var l = e - 24 + B.frontDx;
  s.push(X(l, l + 10, n - 3, 20, -20, 20));                               // front sight dovetail, on the bridge
  s.push(X(80, 93, -16, -12.5, -13, -9.6));                               // slide stop notch
  if (t === "optic" || t === "longoptic") s.push(X(fn.DECK_X0, fn.DECK_X1, fn.DECK_Y, 20, -20, 20));
  // serrations: 20 at the front ending 26 mm behind the nose, 18 at the rear ending 4 mm behind the face
  for (var k = 0; k < 20; k++) gsxBerGroove(s, e - 26 - B.serrW - k * B.serrP);
  for (var j = 0; j < 18; j++) gsxBerGroove(s, B.faceX - 4 - B.serrW - j * B.serrP);
  // rear: the top corner chamfered back (under the rear sight's base, as the base); nose: the top edge rounded
  // over and the lower front edge broken
  s.push(q(N([[-1, 8.5], [5.34, 13.6], [-1, 13.6]]), -20, 20));
  s.push(q(N([[e - 3.2, n + 0.02], [e - 1.4, n - 0.5], [e - 0.3, n - 1.8], [e + 1, n - 2.4], [e + 1, 20], [e - 3.2, 20]]), -20, 20));
  s.push(q(N([[e - 1.6, -16], [e + 1, -16], [e + 1, -13.4]]), -20, 20));
  a = Qe(a, bt(s));
  // the red dot shown when the decocker is up, on both flats
  var dt = B.dot, out = new U().add("slide", a);
  [-1, 1].forEach(function (k) { out.add("red", Q(dt[2], k > 0 ? hw - 0.05 : -hw - 0.1, k > 0 ? hw + 0.1 : -hw + 0.05, dt[0], dt[1], 20)); });
  return out.build();
}
// the decock-only (G) levers, both sides of the slide (the controls slot; the frame's CZ-style lever is not drawn):
// a drum on the slide's side and a ridged paddle reaching forward for the thumb, in black as on the M9A4
function gsxBerControls(t) {
  if (!GSX_BER.cur) return null;
  GSX_BER.cur = null;
  var D = GSX_BER.dec, b = new U();
  var pad = N([[18.5, -0.4, 0], [26, -0.9, 2.4], [33.4, -1.7, 1.6], [35.6, -3.9, 1.7], [34.4, -6.5, 1.2], [26, -6.9, 2], [18.5, -6.5, 0]], 0);
  [-1, 1].forEach(function (s) {
    var lo = function (a, c) { return s > 0 ? [a, c] : [-c, -a]; };
    var zd = lo(9.6, 12.7), zc = lo(12.7, 13.3), zp = lo(11.9, 14.6);
    b.add("steel", Q(D.r, zd[0], zd[1], D.x, D.y, 44));
    b.add("steel", s > 0 ? Q(D.r, zc[0], zc[1], D.x, D.y, 44, D.r - 0.6) : Q(D.r - 0.6, zc[0], zc[1], D.x, D.y, 44, D.r));
    var p = q(pad, zp[0], zp[1], 0.5, 2), g = [];
    for (var k = 0; k < 3; k++) { var y = -2.3 - k * 1.45; g.push(X(23, 36, y - 0.32, y + 0.32, s > 0 ? 14.15 : -15, s > 0 ? 15 : -14.15)); }
    b.add("steel", Qe(p, bt(g)));
  });
  return b.build();
}
// small parts (slide stop, takedown lever, magazine catch, hammer, trigger, decocker) in black, as on the M9A4,
// where the frame-finish pass (real_hammer_fin.js) would paint them FDE
function gsxBerDark(o) {
  if (!Array.isArray(o)) return o;
  return o.map(function (it) { return it && (it.mat === "metal" || it.mat === "steelBright" || it.mat === "aluminum") ? Object.assign({}, it, { mat: "steel" }) : it; });
}
// the barrel: as the base (fn.BREECH_X to the muzzle, threads and protector) without the hood block over the
// chamber, which a Beretta 92 does not have; the locking block stays underneath, inside the slide and frame
function gsxBerBarrel(t, e, r, n) {
  if (!GSX_BER.cur) return null;
  GSX_BER.cur = null;
  var a = fn.BREECH_X, i = iR(t), o = Jie(t), s = e ? o : i, l = [[a, 4.6], [a, 7.3], [104, 7.3], [105.5, 7], [i - 13, 6.9], [i - 10, 7.45]];
  if (e) {
    l.push([i + 1, 7.45], [i + 1.4, 6.3]);
    for (var u = i + 2; u < o - 1; u += 0.9) l.push([u, 6.3], [u + 0.45, 5.85]);
    l.push([o - 0.6, 6.1], [o, 5.5], [o, 5.2], [o - 0.7, 4.6]);
  } else l.push([i - 0.7, 7.45], [i, 6.8], [i, 5.4], [i - 0.8, 4.6]);
  l.push([a, 4.6]);
  var c = new U().add(n, fe(l, 0, 0, 36), q(je(N([[78, -6], [100, -6], [100, -11], [95, -18], [82, -18], [78, -12]], 1), Ar(89.5, -13, 9, 3.4, 18)), -6, 6, 0.5));
  c.add("rubber", le(4.4, a + 6, s - 2.5, 0, 0, 20));
  if (e && r) {
    // thread protector, in the barrel's finish as on the M9A4
    var u0 = i + 1.2, d = o + 0.6, f = [[u0, 6.1], [u0, 7.4]];
    for (var h = u0 + 0.8; h < d - 1.4; h += 1.6) f.push([h, 8.1], [h + 0.8, 8.1], [h + 1.6, 7.6]);
    f.push([d, 7.6], [d, 6.1], [u0, 6.1]);
    c.add(n, fe(f, 0, 0, 28));
  }
  return c.build();
}
// a part's geometry moved along x (the front sight onto the bridge)
function gsxBerShift(o, dx) {
  if (!dx || !o || !o.map) return o;
  return o.map(function (it) { var g = it.geo.clone(); g.translate(dx, 0, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return Object.assign({}, it, { geo: g }); });
}
