// Gunsemble photoreal pass, 1911: laid out to a real pistol.
// The base app drew the 1911 with a slide 16.5 mm too long and 5 mm too tall over a grip that was too small for
// it, a frame as wide as the slide and every part placed to suit. Everything here is placed from measurements on
// a left-side photograph of an M1911A1 (Wikimedia Commons, "M1911 A1 pistol.jpg"), scaled to the 190.5 mm slide:
// x 0 at the slide's rear bottom corner, +x to the muzzle, y 0 on the bore line, millimetres. No drawings were
// used. The app's own 1911 constants (gn) are patched to the same layout in hooks.py, so what the app still
// builds itself follows. Same parts, options and behaviour as before; only where things sit and how they look.
var GSX_M = {
  SL: 190.5,                                  // slide length with a 5 in barrel
  hw: 11.65, R: 12.4, top: 11.4, bot: -14.2,  // slide: half width, crown radius, top line, bottom (frame) line
  fw: 9.6,                                    // frame half width: the slide overhangs it by 2 mm a side
  tunY: -18.5, tunR: 7.75, dcR: 9.55,         // recoil spring tunnel axis; radius of the slide's lobe and of the dust cover around it
  rakeK: 0.2404,                              // the slide's rear face leans forward 13.5 degrees
  eFrame: 47.6                                // rear edge of the grip's side walls, square to the front strap
};
var gsxM19Busy = 0;
// a part the app already draws well enough, moved (and narrowed by sz) to its real place: its own builder makes the shape
function gsxM1911Moved(fn, dx, dy, sz) {
  if (gsxM19Busy) return null;
  var r; gsxM19Busy = 1;
  try { r = fn(); } finally { gsxM19Busy = 0; }
  r.forEach(function (p) { if (sz) p.geo.scale(1, 1, sz); p.geo.translate(dx, dy, 0); p.geo.computeBoundingBox(); p.geo.computeBoundingSphere(); });
  return r;
}
// ---- slide
// one cross-section of the slide in (z, y) at station x: crown arc over flat sides that end at yl; below that
// either a flat bottom, or (lobe) a ledge, a concave fillet of radius fr and the round lobe of the spring tunnel.
// Both kinds have the same number of points at matching z, so they loft into each other. c insets the ring.
function gsxM1911Ring(x, yl, lobe, fr, c) {
  var M = GSX_M; c = c || 0;
  var hw = M.hw - c, R = M.R - c, cy = M.top - M.R, yc = cy + Math.sqrt(R * R - hw * hw), r = M.tunR - c, ty = M.tunY;
  var K1 = 10, K2 = 3, K3 = 5, K5 = 4, K6 = 14, h = [], k, a;
  yl = yl + c;
  if (lobe) {
    var fy = yl - fr, fx = r + fr;
    for (k = 0; k <= K1; k++) { a = (-90 + 90 * k / K1) * Math.PI / 180; h.push([r * Math.cos(a), ty + r * Math.sin(a)]); }
    for (k = 1; k <= K2; k++) h.push([r, ty + (fy - ty) * k / (K2 + 1)]);
    for (k = 0; k <= K3; k++) { a = (180 - 90 * k / K3) * Math.PI / 180; h.push([fx + fr * Math.cos(a), fy + fr * Math.sin(a)]); }
  } else {
    for (k = 0; k <= K1; k++) h.push([r * Math.cos((-90 + 90 * k / K1) * Math.PI / 180), yl]);
    for (k = 1; k <= K2; k++) h.push([r + 0.004 * k, yl]);
    for (k = 0; k <= K3; k++) h.push([r + 0.02 + fr + fr * Math.cos((180 - 90 * k / K3) * Math.PI / 180), yl]);
  }
  h.push([hw - 0.3, yl], [hw, yl + 0.3]);
  for (k = 1; k < K5; k++) h.push([hw, yl + 0.3 + (yc - yl - 0.3) * k / K5]);
  var th0 = Math.acos(hw / R);
  for (k = 0; k <= K6; k++) { a = th0 + (Math.PI / 2 - th0) * k / K6; h.push([R * Math.cos(a), cy + R * Math.sin(a)]); }
  var pts = h.slice();
  for (k = h.length - 2; k >= 1; k--) pts.push([-h[k][0], h[k][1]]);
  return pts.map(function (p) { return [x, p[1], p[0]]; });
}
// the crown's outline above height y0 as [z, y] points from the right side over the top to the left
function gsxM1911Crown(y0, c, n) {
  var M = GSX_M, R = M.R - (c || 0), cy = M.top - M.R, a0 = Math.asin((y0 - cy) / R), out = [];
  n = n || 16;
  for (var k = 0; k <= n; k++) { var a = a0 + (Math.PI - 2 * a0) * k / n; out.push([R * Math.cos(a), cy + R * Math.sin(a)]); }
  return out;
}
// a point d mm inside the slide's raked rear face at height y
function gsxM1911Rk(y, d) {
  var M = GSX_M, th = Math.atan(M.rakeK);
  return [(y - M.bot) * M.rakeK + d * Math.cos(th), y - d * Math.sin(th)];
}
// t style (gi, default, optic), e slide length, full: the frame's dust cover runs the whole length, so no relief cut
function gsxM1911Slide(t, e, full) {
  e = e ?? gn.SLIDE_LEN;
  var M = GSX_M, r = gn, xF = Math.min(e, M.SL) - 42.3, ch = 0.5, rings = [], k;
  // the flat sides' lower edge sweeps up from the frame line to 5.6 mm above it over the first 18 mm ahead of the dust cover
  var yl = function (x) { if (full) return M.bot; var u = (x - xF) / 17.8; u = u < 0 ? 0 : u > 1 ? 1 : u; return M.bot + 5.6 * (1 - Math.pow(1 - u, 1.66)); };
  var main = function (x) { return gsxM1911Ring(x, M.bot, 0, 0.3, 0); };
  var nose = function (x, c, fr) { return gsxM1911Ring(x, yl(x), 1, full ? 0.3 : fr, c); };
  rings.push(main(-1), main(xF - 9.2), nose(xF - 9.18, 0, 0.3), nose(xF - 0.3, 0, 0.3), nose(xF, 0, 2.7));
  if (!full) for (var x = xF + 1.2; x < xF + 17.5; x += 1.2) rings.push(nose(x, 0, 2.7));
  rings.push(nose(xF + 17.8, 0, 2.7), nose(e - ch, 0, 2.7), nose(e, ch, 2.7));
  var a = fa(rings);
  // rear face raked, its top corner rounded
  var rk = gsxM1911Rk, rr = 4.5, th = Math.atan(M.rakeK), cs = Math.cos(th), sn = Math.sin(th), fcy = M.top - rr, fcx = (fcy - M.bot) * M.rakeK + rr / cs, fp = [];
  a = Qe(a, q(N([[-4, -16], rk(-16, 0), rk(13, 0), [-4, 13]]), -14, 14));
  fp.push([fcx - (rr + 2) * cs, fcy + (rr + 2) * sn], [fcx - (rr + 2) * cs, M.top + 2], [fcx, M.top + 2]);
  for (k = 0; k <= 8; k++) { var an = Math.PI / 2 + (Math.PI / 2 - th) * k / 8; fp.push([fcx + rr * Math.cos(an), fcy + rr * Math.sin(an)]); }
  a = Qe(a, q(N(fp), -14, 14));
  // inside: barrel cavity open underneath from the breech to the nose, then the two bores; breech block undercut; pin and extractor channels
  var xL = xF - 9.2;
  a = Qe(a, bt([le(9.2, r.BREECH_X, xL, 0, 0, 36), X(r.BREECH_X, xL, -15, 0, -9.2, 9.2), X(13, r.BREECH_X + 0.5, -15, -7.4, -8, 8), X(-2, 14, -15, -9.8, -3.9, 3.9)]));
  a = Qe(a, bt([le(8.9, xL - 1, e + 2, 0, 0, 40), le(5.6, xF - 11, e + 2, M.tunY, 0, 24), le(1.5, -2, r.BREECH_X + 1, 0, 0, 12), le(2.1, -2, r.BREECH_X - 3, 2.6, 7.9, 12)]));
  var i = [], o = function (s) { i.push(s, Ur(s)); }, hw = M.hw, s, sx;
  // ejection port (right side, over the top to just past the centre), sight cuts, firing pin stop pocket
  i.push(t === "gi" ? X(64.5, 95.5, -1, 20, 3.6, 20) : X(64.5, 96.5, -4.6, 20, 3.6, 20));
  if (t === "gi") i.push(X(14.6, 22, 9.6, 14, -14, 14), X(e - 11.6, e - 2.6, 10.7, 14, -1, 1));
  else i.push(X(10.2, 23, 8.6, 14, -14, 14), X(e - 15.2, e - 5.2, 9.7, 14, -14, 14));
  i.push(q(N([rk(-15, -0.6), rk(5.2, -0.6), rk(5.2, 2.1), rk(-15, 2.1)]), -5.95, 5.95));
  // left side, bottom edge: slide stop notch, take-down notch, thumb safety notch
  i.push(X(99, 105.2, -15, -11.1, -13, -9.1), Q(1.6, -13, -9.1, 87.2, M.bot, 14), q(N([[8.8, -15], [12.9, -15], [12.9, -11.3], [11.4, -11.3]]), -13, -9.1));
  if (t === "gi") {
    // 19 fine upright V grooves; they run out on the crown by themselves
    for (s = 0; s < 19; s++) { sx = 16.7 + s * 1.6; o(Tr(N([[sx - 0.55, hw + 1.2], [sx + 0.55, hw + 1.2], [sx + 0.55, hw], [sx, hw - 0.75], [sx - 0.55, hw]]), -15, 8)); }
  } else {
    // wide flat-bottomed grooves leaning with the grip, rear and front
    var slot = function (px) { return Ut(Tr(N([[px - 0.95, hw + 1.2], [px + 0.95, hw + 1.2], [px + 0.95, hw - 0.1], [px + 0.55, hw - 0.8], [px - 0.55, hw - 0.8], [px - 0.95, hw - 0.1]]), -22, 12), 16, [px, -5, 0]); };
    for (s = 0; s < 9; s++) o(slot(15.5 + s * 3.3));
    for (s = 0; s < 7; s++) { sx = e - 47 + s * 3.3; sx < 104 || o(slot(sx)); }
  }
  t === "optic" && i.push(X(r.DECK_X0, r.DECK_X1, r.DECK_Y, 14, -14, 14));
  a = Qe(a, bt(i));
  return new U().add("slide", a).build();
}
// ---- parts that ride in the slide
function gsxM1911FpStop() {
  var rk = gsxM1911Rk, c = rk(0, 0);
  var pin = Ut(le(1.45, c[0] - 0.04, c[0] + 0.6, 0, 0, 14), -Math.atan(GSX_M.rakeK) * 180 / Math.PI, [c[0], 0, 0]);
  return new U().add("slide", q(N([rk(-8.2, 0), rk(5, 0), rk(5, 1.9), rk(-8.2, 1.9)], 0.3), -5.8, 5.8, 0.25, 2)).add("steelBright", pin).build();
}
function gsxM1911FiringPin() {
  var b = gn.BREECH_X;
  return new U().add("steelBright", fe([[4.5, 0], [4.5, 1.4], [14, 1.4], [14, 2.6], [17, 2.6], [17, 1.9], [b - 14, 1.9], [b - 12, 1.15], [b - 0.5, 1.15], [b, 0.6], [b, 0]], 0, 0, 16))
    .add("steel", ba(2.5, 0.38, 18, b - 14, 15)).build();
}
function gsxM1911Extractor() {
  var b = gn.BREECH_X, x0 = gsxM1911Rk(2.6, 0.02)[0];
  return new U().add("slide", le(2.0, x0, b - 4, 2.6, 7.9, 14), z(b - 6.5, b + 0.6, 0.6, 4.6, 5.9, 9, 0.5)).build();
}
function gsxM1911Bushing(t) {
  t = t ?? gn.SLIDE_LEN;
  return new U().add("slide", fe([[t - 11, 7.5], [t - 11, 8.85], [t, 8.85], [t, 9.2], [t + 2.6, 9.2], [t + 3.2, 8.6], [t + 3.2, 7.75], [t + 2.7, 7.5], [t - 11, 7.5]], 0, 0, 44),
    z(t + 0.05, t + 2, -16.2, -7.6, -4.2, 4.2, 0.8)).build();
}
function gsxM1911Plug(t) {
  t = t ?? gn.SLIDE_LEN;
  return new U().add("slide", fe([[t - 13, 0], [t - 13, 5.35], [t + 1.1, 5.35], [t + 2, 4.5], [t + 2, 2.7], [t + 1.5, 2.3], [t + 1.5, 0]], gn.SPRING_Y, 0, 28)).build();
}
// t threaded, e bare threads (no muzzle device fitted), r material, n slide length, a bull (coned, no bushing)
function gsxM1911Barrel(t, e, r, n, a) {
  n = n ?? gn.SLIDE_LEN;
  var b = gn.BREECH_X, i = n + (a ? 0.8 : 3.7), o = n + 17.3, l = [[b, 5.75], [b, 8.3], [b + 0.8, 8.75], [b + 29, 8.75], [b + 32, 7.4]];
  if (a) l.push([n - 40, 7.4], [n - 32, 8.8], [i - 0.6, 8.8], [i, 8.2], [i, 6.4], [i - 0.5, 5.75]);
  else if (t) l.push([i + 1, 7.37], [i + 1, 6.9], [o - 0.6, 6.9], [o, 6.3], [o, 5.75]);
  else l.push([i - 0.7, 7.37], [i, 6.7], [i, 6.4], [i - 0.5, 5.75]);
  l.push([b, 5.75]);
  var c = new U().add(r, fe(l, 0, 0, 40), z(b + 31, b + 35.5, 5.6, 9.1, -4.6, 4.6, 0.6), z(b + 38.5, b + 43, 5.6, 9.1, -4.6, 4.6, 0.6),
    q(N([[b + 6, -6], [b + 24, -6], [b + 24, -12], [b + 20.5, -16], [b + 10.5, -16], [b + 6, -11.5]], 1), -4.4, 4.4, 0.5));
  // link from the lower lug down to the slide stop pin
  var sp = gn.STOP_PIN, lx = sp[0] - 1.6, ly = sp[1] + 6.9;
  c.add("steel", q(je(N([[lx - 2.6, ly + 2.2], [lx + 2.4, ly + 2.2], [sp[0] + 3, sp[1]], [sp[0], sp[1] - 3], [sp[0] - 3.2, sp[1]]], 1.6), jt(lx, ly, 1.1)), -2.1, 2.1, 0.3), Q(1.3, -4.6, 4.6, lx, ly, 10));
  c.add("rubber", le(5.6, b + 4, (t ? o : i) - 2.5, 0, 0, 20));
  if (t && e) {
    var u = i + 1.5, d = [[u, 6.7], [u, 8.2]];
    for (var f = u + 1; f < o - 0.6; f += 1.6) d.push([f, 8.6], [f + 0.8, 8.6], [f + 1.6, 8.2]);
    d.push([o + 0.6, 8.2], [o + 0.6, 6.7], [u, 6.7]);
    c.add("steel", fe(d, 0, 0, 28));
  }
  return c.build();
}
function gsxM1911Spring(t, e) {
  t = t ?? "round"; e = e ?? gn.SLIDE_LEN;
  var x0 = t === "buffer" ? 97.9 : 94.8, x1 = e - 2.6, turns = (x1 - x0) * (t === "flat" ? 0.48 : 0.27);
  return new U().add("steel", ba(3.8, t === "flat" ? 0.36 : 0.6, x0, x1, turns, gn.SPRING_Y, 0)).build();
}
function gsxM1911Buffer() { return new U().add("polymer", fe([[94.7, 2.4], [94.7, 5], [97.7, 5], [97.7, 2.4], [94.7, 2.4]], gn.SPRING_Y, 0, 24)).build(); }
function gsxM1911Guide(t, e, r) {
  t = t ?? "gi"; e = e ?? gn.SLIDE_LEN;
  var n = gn.SPRING_Y, a = [[92, 0], [92, 5.5], [94.6, 5.5], [94.6, 2.25]];
  if (t === "gi") return new U().add("steelBright", fe(a.concat([[131, 2.25], [131.8, 1.5], [131.8, 0]]), n, 0, 20)).build();
  r ? a.push([e - 3.4, 2.25], [e - 3.4, 5.35], [e + 1.1, 5.35], [e + 1.9, 4.6], [e + 1.9, 0]) : a.push([e + 1.3, 2.25], [e + 1.7, 1.6], [e + 1.7, 0]);
  var i = new U().add("steelBright", fe(a, n, 0, 24));
  r && i.add("black", le(1.2, e + 1.8, e + 2, n, 0, 8));
  return i.build();
}
// muzzle devices keep the app's shapes; they start 5.2 mm ahead of the slide, clear of the bushing
function gsxM1911Muzzle(t, e) { return gsxM1911Moved(function () { return pRe(t, e); }, -12.9, 0); }
// ---- sights
function gsxM1911Rear(t) {
  // the other rear sights keep the app's shapes, moved to the real cut and narrowed to the round top
  if (t !== "gi") return gsxM1911Moved(function () { return oRe(t); }, 6.2, 0.2, 0.8);
  var body = q(N([[14.6, 9.65], [22, 9.65], [22, 12.4, 0.8], [20.2, 15.1, 1], [17.4, 15.1, 1], [14.6, 12.6, 0.8]]), -6.4, 6.4, 0.5, 2);
  return new U().add("steel", Qe(body, X(13, 23, 13.5, 16, -0.9, 0.9))).build();
}
// fib: the light pipe's colour ("red" unless the sight set names one, as the KDS9c's green)
function gsxM1911Front(t, e, fib) {
  e = e ?? gn.SLIDE_LEN;
  var h = aRe[t] + 0.2, n = new U();
  if (t === "gi") {
    // staked half-moon blade
    n.add("steel", q(N([[e - 12.4, 10.9], [e - 1.9, 10.9], [e - 1.9, 11.7, 0.4], [e - 4.6, 13.4, 2.2], [e - 8.4, 13.4, 2.2], [e - 12.4, 11.7, 0.4]]), -0.95, 0.95, 0.25, 2));
    return n.build();
  }
  var x0 = e - 15.2, x1 = e - 5.2;
  n.add("slide", Pe(N(gsxM1911Crown(9.72, 0.02)), x0 + 0.05, x1 - 0.05, 0.2));
  if (t === "fiber" || t === "ff" || t === "ffw") {
    var bl = function (z0, z1, y) { return q(N([[x0 + 0.6, 10.9], [x1 - 0.4, 10.9], [x1 - 1, y], [x0 + 1.4, y]], 0.3), z0, z1, 0.15); };
    n.add("steel", bl(-1.6, 1.6, h - 2.1), bl(-1.6, -0.95, h), bl(0.95, 1.6, h));
    n.add(fib || "red", le(0.92, x0 + 1.4, x1 - 0.8, h - 1.15, 0, 12));
  } else {
    n.add("steel", q(N([[x0 + 0.6, 10.9], [x1 - 0.4, 10.9], [x1 - 1.4, h], [x0 + 2, h]], 0.4), -1.7, 1.7, 0.3));
    // wf: a gold bead (brass insert) in the front blade; the other dotted styles keep the base white or tritium dot
    if (t === "wf") n.add("brass", le(1, x0 + 1.4, x0 + 2, h - 2, 0, 14));
    else t !== "plain" && t !== "adj" && x9(n, t === "supp" || t === "night3" || t === "eight" || t === "tf" ? "tritium" : "white", x0 + 1.7, h - 2, [0]);
  }
  return n.build();
}
function gsxM1911OpticCover() {
  var t = gn, y0 = t.DECK_Y + 0.05, pts = gsxM1911Crown(y0 + 0.02, 0.05, 20);
  return new U().add("slide", Pe(N(pts), t.DECK_X0 + 0.15, t.DECK_X1 - 0.15, 0.3))
    .add("steel", de(1.7, GSX_M.top - 0.45, GSX_M.top + 0.05, t.DECK_X0 + 5.5, 0, 10), de(1.7, GSX_M.top - 0.45, GSX_M.top + 0.05, t.DECK_X1 - 5.5, 0, 10)).build();
}
// ---- frame
// t railed, e "full" or "compact" (the Officer grip), r where the standard dust cover ends. One side outline with
// the trigger guard's opening, extruded 19.2 mm wide: the dust cover is a half pipe around the spring tunnel, the
// guard a strap half as wide, the front strap round, the butt cut about 9 degrees off square. Railed frames carry
// a full-length, square dust cover.
function gsxM1911FrameSolid(t, gEnd, r, ds) {
  var G = GSXS, M = GSX_M, n = gn;
  var xf = t ? r + 31 : r, top = n.FRAME_TOP, W = M.fw, cyT = M.tunY, R = M.dcR, yb = t ? -28.6 : cyT - R;
  var gt = function (x, y) { return -(x - w9[0]) * wV - (y - w9[1]) * SV; }, ge = function (x, y) { return -(x - w9[0]) * SV + (y - w9[1]) * wV; };
  var eB = M.eFrame, tB = gEnd + 0.164 * eB, p30 = ti(30, eB), pH = ti(tB, eB), pT = ti(gEnd, 0);
  var outer = [[xf, top, 0.5], [-0.6, top, 0.6], [-2.1, -17.4, 1.5], [-4.4, -19.5, 2], [-9.9, -21.8, 2.5], [-12.2, -23, 1.4], [-12.4, -25.2, 1.2],
    [-9.2, -28.6, 3], [-4.6, -31.4, 4], [-1.6, -34.2, 5], [0.6, -38.2, 5], [1.3, -42, 6], [1.2, -46.5, 6]];
  // the double-stack frame is a short steel upper: its grip and trigger guard are one separate moulding
  if (ds) outer.push([p30[0], p30[1], 3], ti(34, eB), ti(34, 0), [55.9, -30.5, 1.2], [100, -30.5], [102, -29.4, 1]);
  else outer.push([p30[0], p30[1], 4], [pH[0], pH[1], 2.4], [pT[0], pT[1], 1.2],
    [45.6, -63.2, 2.5], [47.1, -61, 1], [49.2, -58.9, 1], [51.9, -57.5, 1], [55, -56.7, 1], [58.4, -56.4, 1], [63, -56.3], [84.3, -56, 2],
    [88.3, -54.5, 1], [90.1, -53.2, 1], [92.3, -50.8, 1], [94.1, -47.4, 1.5], [95, -42.6, 2], [95.2, -36.5, 2], [96.5, -33.5, 1], [97.4, -32.2, 1], [99.8, -30.1, 1], [101.6, -29, 1]);
  outer.push([105.1, t ? yb : yb + 0.3, 3], [112, yb, 4], [xf, yb, 1.2]);
  var hole = [[88.1, -32.7, 1], [85, -30.8, 1], [82.4, -29.8, 1], [69.7, -29.5], [62.4, -29.5, 1.5], [55.6, -45, 4.5], [57.6, -50.2, 4], [64.5, -53.9, 5], [81, -53.9],
    [85.5, -52.7, 1], [87.9, -51.3, 1], [89.2, -50, 1], [91, -47.3, 1], [91.9, -45.1, 1], [92.3, -43.1, 1], [92.3, -40.1, 1], [91.9, -38.3, 1], [91.2, -36.4, 1], [89.6, -34.2, 1]];
  var S = G.shape(ds ? [G.fillet(outer)] : [G.fillet(outer), G.fillet(hole)], 0.25);
  // where the outline is the guard's strap (1) rather than the frame (0)
  var gz = function (x, y) { return ds ? 0 : Math.max(gsxSs(-52.4, -54.6, y) * gsxSs(55, 60.5, x), gsxSs(89.3, 91.8, x) * gsxSs(-28.4, -31.4, y)); };
  var wf = function (x, y) {
    var w = W;
    if (!t && y < cyT && x > 96) { var dy = y - cyT; w = W + (Math.min(Math.sqrt(Math.max(R * R - dy * dy, 25)), W) - W) * gsxSs(96, 104.5, x); }
    return Math.min(w, W + (5 - W) * gz(x, y));
  };
  var rf = function (x, y) {
    if (y > top - 1.5) return 0.45;                                              // the rails stay crisp
    var tt = gt(x, y), ee = ge(x, y), rr = 1.2;
    if (x > 96 && y < -20) rr = t ? 1.3 : 3.2;                                   // dust cover bottom
    else if (x > 58 && y < -25) rr = 3;                                          // underside above the trigger
    rr = rr + (5.6 - rr) * gsxSs(27, 35, tt) * gsxSs(15, 9, ee);                 // round front strap
    if (ee > 40 && tt > 22) rr = 0.9;                                            // the back edges are nearly square
    return rr + (1.2 - rr) * gz(x, y);
  };
  var body = G.extrude(S, wf, rf);
  // magazine well: parallel to the front strap, open at the top, flared at the mouth
  var mq = [ti(-46, 1), ti(-46, 39), ti(tB + 3, 1), ti(tB + 3, 39)], xs = mq.map(function (p) { return p[0]; }), ys = mq.map(function (p) { return p[1]; });
  var mw = {
    f: function (x, y, z) {
      var tt = gt(x, y), ee = ge(x, y), fl = ds ? 0 : gsxSm((tt - (gEnd - 3)) / 4);
      // the double-stack well widens below the feed lips; there the frame only lines the top of the moulding's well
      var de = ds ? Math.max(2.3 - ee, ee - 38.1) : Math.max((2.6 - 0.9 * fl) - ee, ee - (37.2 + 0.5 * fl));
      var dz = Math.abs(z) - (ds ? 7.15 + 4 * gsxSs(-34.5, -38.5, y) : 7.05 + 0.9 * fl), dt = -45 - tt;
      var ox = Math.max(de, 0), oz = Math.max(dz, 0), ot = Math.max(dt, 0);
      return Math.sqrt(ox * ox + oz * oz + ot * ot) + Math.min(Math.max(de, dz, dt), 0);
    },
    b: [Math.min.apply(null, xs) - 1, Math.min.apply(null, ys) - 1, ds ? -11.4 : -8.2, Math.max.apply(null, xs) + 1, Math.max.apply(null, ys) + 1, ds ? 11.4 : 8.2]
  };
  // the channel at the back that the grip safety and mainspring housing fill, between two thin walls
  var c1 = ti(tB + 6, 38.9), c2 = ti(12, 38.9);
  var chan = G.extrude(G.shape([[c1, c2, [6, -24.5], [-20, -19.5], [-45, -19.5], [-45, -135], [c1[0], -135]]], 0.3), 7.3, 0.3);
  var cuts = [mw, chan, G.box(-14, 14, -32, -10, -3.95, 3.95, 0.3),                              // hammer slot between the ears
    G.box(50, 64, -47.6, -30, -4.25, 4.25, 0.4),                                                  // trigger slot
    G.ellipsoid(65, -38.5, 13, 10.5, 11.5, 6.4), G.ellipsoid(65, -38.5, -13, 10.5, 11.5, 6.4),   // finger reliefs behind the trigger
    G.box(-2, 98, -17.4, -15.8, 8.25, 11, 0), G.box(-2, 98, -17.4, -15.8, -11, -8.25, 0),         // slide rail grooves
    G.box(62, 101, -25.5, -8, -6.3, 6.3, 1),                                                      // room for the barrel's lug and link
    G.box(99, xf + 3, cyT, -8, -7.95, 7.95, 0), G.cyl("x", 99, xf + 3, cyT, 0, 7.95, 0),          // spring tunnel inside the dust cover
    G.cyl("z", -11, 11, 49, -47.8, 3.75, 0), G.cyl("z", -11, 11, n.STOP_PIN[0], n.STOP_PIN[1], 2.5, 0)];
  return { sdf: G.sub.apply(null, [body, 0.35].concat(cuts)), xf: xf };
}
function gsxM1911Frame(t, e, r) {
  e = e ?? "full"; r = r ?? gn.FRAME_FRONT;
  var n = gn, f = gsxM1911FrameSolid(t, e === "compact" ? n.GRIP_END_COMPACT : n.GRIP_END, r, false);
  var part = gsxPart().sdf("metal", f.sdf, 0.6, { lip: 1.9 });
  t && part.kit("metal", Gr(n.RAIL_X0, f.xf - 2, -n.RAIL_Y, { roll: 180, phase: 3, neck: 6.6 }));
  return part.out();
}
