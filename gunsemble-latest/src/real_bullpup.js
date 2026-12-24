// Gunsemble realism pass, bullpup (2026-12-07): the polymer body is one moulded shell instead of slab sides with
// stuck-on strips. Same outline, cut-outs and mounting faces as the original (ejection port, sling slot, magazine
// well, charging-handle run), but the sides are drawn in slightly, the upper half steps in along a moulding line,
// the edges are radiused, the two sections are filleted together and the panels are moulded recesses.
function gsxBpRearBottom(x) {
  var P = [[-216, -92], [-150, -84], [-82, -72], [-70, -68], [10, -66]];
  if (x <= P[0][0]) return P[0][1];
  for (var i = 1; i < P.length; i++) if (x <= P[i][0]) return gsxLerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return P[P.length - 1][1];
}
// a thin shell (from `inside` mm under the surface to `out` mm over it) of s, cut to a prism in the xy plane
function gsxShellOn(s, prism, out, inside, k) {
  var sh = { f: function (x, y, z) { var d = s.f(x, y, z); return Math.max(d - out, -(d + inside)); }, b: [s.b[0] - out, s.b[1] - out, s.b[2] - out, s.b[3] + out, s.b[4] + out, s.b[5] + out] };
  return GSXS.inter(sh, prism, k || 0);
}
// raise the surface of s by d inside a prism (soft edge k): union of s and its offset clipped to the prism
function gsxRaise(s, prism, d, k) {
  var grown = { f: function (x, y, z) { return s.f(x, y, z) - d; }, b: [s.b[0] - d, s.b[1] - d, s.b[2] - d, s.b[3] + d, s.b[4] + d, s.b[5] + d] };
  return GSXS.union(s, GSXS.inter(grown, prism, k || 0));
}
// rounded-rectangle prism in the xy plane, half thickness w, face edges rounded by r
function gsxRectPrism(x0, x1, y0, y1, rc, w, r) {
  return GSXS.extrude(gsxShape([[x0, y0, rc], [x1, y0, rc], [x1, y1, rc], [x0, y1, rc]], 0, 0.3), w, r || 0);
}
// keep only |z| >= z0 (both sides) of a prism: used for recesses that go a set depth into a side
function gsxSides(prism, z0) {
  var S = GSXS;
  return S.union(S.inter(prism, S.plane(0, 0, -1, -z0)), S.inter(prism, S.plane(0, 0, 1, -z0)));
}
function gsxBullpupBody() {
  var ps90 = GSX_PS90.cur; GSX_PS90.cur = null; if (ps90) return gsxPs90Body();
  var S = GSXS, t = rn.BODY_TOP, e = rn.BODY_REAR, r = rn.HALF_REAR, n = rn.HALF_FRONT;
  var step = function (y) { return gsxSm((y + 11.4) / 1.4); };
  // ---- rear section (butt, action and magazine well housing)
  // (the outline runs on past the rear end and is cut flat there: the rear hatch carries the same section on)
  var oR = gsxShape([[e - 10, t, 0], [44, t, 6], [14, -40, 4], [10, -66, 3], [-70, -68, 3], [-82, -72, 8], [-150, -84, 14], [e, -92, 0], [e - 10, -92, 0]], 4, 0.45);
  var wR = function (x, y) {
    var yb = gsxBpRearBottom(Math.min(x, 10)), ym = (t + yb) / 2, hh = (t - yb) / 2, u = (y - ym) / hh;
    return r - 1.2 * Math.min(1, u * u) - 0.9 * step(y);
  };
  var rear = S.inter(S.extrude(oR, wR, 6.5), S.plane(-1, 0, 0, -e, [e - 0.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.6);
  var padS = gsxShape([[-204, 20, 5], [-118, 20, 5], [-110, 6, 5], [-118, -4, 5], [-204, -4, 5]], 0, 0.3);
  rear = gsxRaise(rear, gsxSides(S.extrude(padS, 40, 0), 14), 1.1, 0.8);
  // ---- front section (barrel housing ahead of the grip)
  var oF = gsxShape([[-10, t, 0], [166, t, 4], [172, 14, 4], [172, -30, 4], [164, -34, 2], [60, -36, 0], [-10, -40, 0]], 3, 0.45);
  var wF = function (x, y) { var u = (y + 6) / 31; return n - 0.9 * Math.min(1, u * u) - 0.7 * step(y); };
  var front = S.extrude(oF, wF, 5.5);
  // ---- moulded lips: around the ejection port and the magazine well mouth
  var portLip = gsxRectPrism(-87, -1, -12, 21, 5, r + 0.9, 1.6);
  var wellLip = gsxRectPrism(-70, 10, -74, -60, 3, r - 3, 2.2);
  var body = S.blend(4, rear, front);
  body = S.blend(1.6, body, portLip);
  body = S.blend(3, body, wellLip);
  // ---- cut-outs: ejection port, sling slot, magazine well, charging-handle channel and slot, butt panel recess
  var port = S.extrude(gsxShape([[-82, -7, 2], [-6, -7, 2], [-6, 16, 2], [-82, 16, 2]], 0, 0.3), 40, 0);
  var sling = S.extrude(gsxShape((function () { var p = []; for (var k = 0; k <= 16; k++) { var a = Math.PI / 2 + k / 16 * Math.PI; p.push([-174.5 + 3.5 * Math.cos(a), -73 + 3.5 * Math.sin(a)]); } for (var k2 = 0; k2 <= 16; k2++) { var a2 = -Math.PI / 2 + k2 / 16 * Math.PI; p.push([-157.5 + 3.5 * Math.cos(a2), -73 + 3.5 * Math.sin(a2)]); } return p; })(), 0, 0.3), 40, 0);
  var well = S.box(-64, 4, -110, -16, -12.8, 12.8, 1.5);
  var chan = gsxSides(gsxRectPrism(52, 165, 8, 19, 5.4, 40, 0), n - 2.6);
  var chSlot = gsxSides(gsxRectPrism(60, 160, 11, 16, 2.4, 40, 0), 13);
  var panel = gsxSides(gsxRectPrism(-190, -118, -66, -28, 5, 40, 0), r - 1.7);
  body = S.sub(body, 1.2, port, sling);
  body = S.sub(body, 2.6, well);
  body = S.sub(body, 0.8, chan, chSlot);
  body = S.sub(body, 1.2, panel);   // (1.2 and 1.7 deep: at 0.8 and 1.3 the recess's edges came out ragged at this mesh size)
  // 2026-12-23, after IWI's own Tavor SAR photos (shape only): a raised grip panel on each side of the forend with
  // slanted ribs and a moulded stipple, and four slanted vents ahead of it that show the barrel inside
  var gpS = gsxShape([[163, -12.5, 5], [100, -12.5, 7], [90, -22.5, 8], [100, -33, 7], [163, -33, 5]], 0, 0.3);
  body = gsxRaise(body, gsxSides(S.extrude(gpS, 40, 0), n - 2.4), 0.9, 0.8);
  var cutF = [];
  [1, -1].forEach(function (s) {
    var zr = s > 0 ? [n - 1.5, n + 4] : [-n - 4, -n + 1.5], zv = s > 0 ? [8.5, n + 4] : [-n - 4, -8.5];
    for (var k = 0; k < 5; k++) { var xr = 108 + k * 12; cutF.push(S.rotZ(S.box(xr - 1.1, xr + 1.1, -31, -14.5, zr[0], zr[1], 0.9), 20, xr, -22.7)); }
    for (var v = 0; v < 4; v++) { var xv = 58 + v * 9.5; cutF.push(S.rotZ(S.box(xv - 2.6, xv + 2.6, -7, 6, zv[0], zv[1], 2.5), 15, xv, -0.5)); }
  });
  body = S.sub.apply(null, [body, 0.5].concat(cutF));
  var gpTex = function (x, y, z, nx, ny, nz) {
    var d = gpS.d(x, y);
    if (d > -0.4 || Math.abs(z) < n - 1.3 || Math.abs(nz) < 0.75) return null;
    return [1, 0, 0.9, Math.min(1, -d / 2)];
  };
  // ---- rubber cheek pads: raised 1.1 mm over the sides of the upper butt; the same mesh is split into rubber there
  var P = gsxPart().split("rubber", "furniture", body, 1.15, { tex: gpTex }, function (x, y, z) { return Math.max(padS.d(x, y) - 0.6, 14 - Math.abs(z)); });
  // magazine release guards and the barrel bushing at the front face, as before
  P.kit("furniture", z(-90, -66, -80, -70, 11.5, 15, 1.4), z(-90, -66, -80, -70, -15, -11.5, 1.4));
  P.kit("polymer", it(16.5, 13.4, 170, 172.5, 0, 0, 28));
  return P.out();
}
// 2026-12-23 (2): the butt after IWI's own Tavor SAR photos (shape only). The body, the rear hatch and the butt pad
// are one moulded section cut at two seams. They used to be three slabs, each rounded at both ends, which read as a
// stack of plates with deep grooves between them. Behind the body the section is the same all along: the body's own
// side widths and edge rounding, top at BODY_TOP, bottom at -92. The pad stands 0.5 mm proud and rounds the top and
// bottom corners of the butt.
function gsxBpButtW(g) {
  var r = rn.HALF_REAR, step = function (y) { return gsxSm((y + 11.4) / 1.4); };
  return function (x, y) { var u = (y + 34) / 58; return r + g - 1.2 * Math.min(1, u * u) - 0.9 * step(y); };
}
// the section from x0 (rear, its corners rounded rT/rB) to x1 (front, cut flat at a seam), grown by g
function gsxBpButt(x0, x1, rT, rB, g) {
  var S = GSXS, t = rn.BODY_TOP + g, b = -92 - g;
  var o = gsxShape([[x0, t, rT], [x1 + 6, t, 0], [x1 + 6, b, 0], [x0, b, rB]], 0, 0.3);
  return S.inter(S.extrude(o, gsxBpButtW(g), 6.5 + g), S.plane(1, 0, 0, x1, [-1e4, -1e4, -1e4, x1 + 0.5, 1e4, 1e4]), 0.6);
}
// rear hatch: the section from HATCH_REAR to the body, both ends cut at seams; the tongue into the body and the
// latch pin as before
function gsxBpHatch() {
  var S = GSXS, e = rn.BODY_REAR, h = rn.HATCH_REAR, n = rn.HALF_REAR;
  var s = S.inter(gsxBpButt(h - 6, e - 0.5, 0, 0, 0), S.plane(-1, 0, 0, -h, [h - 0.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.6);
  return gsxPart().sdf("furniture", s, 0.9, { lip: 1.0 }).kit("furniture", z(e, e + 18, -16, 16, -12, 12, 2)).kit("steel", Q(4.2, -n - 1.6, -n + 2, -222, -10, 16)).out();
}
// butt pad: rubber, the rear corners rounded (13 at the top, 9 at the heel), a fine stipple on the rear face, the two
// screws in counterbores; the thick pad keeps its four vents through the sides
function gsxBpPad(t) {
  var ps90 = GSX_PS90.cur; GSX_PS90.cur = null; if (ps90) return gsxPs90Pad();
  var S = GSXS, e = rn.HATCH_REAR - 0.5, n = e - (t === "thick" ? 28 : 14), cuts = [];
  var s = gsxBpButt(n, e, 13, 9, 0.5);
  if (t === "thick") [[8, 22], [-22, 22], [-52, 22], [-78, 14]].forEach(function (v) { cuts.push(S.box(e - 17, e - 11, v[0] - v[1] / 2, v[0] + v[1] / 2, -40, 40, 2.9)); });
  [-4, -66].forEach(function (y) { cuts.push(S.cyl("x", n - 2, n + 2.6, y, 0, 4.8, 0)); });
  s = S.sub.apply(null, [s, 0.6].concat(cuts));
  var tex = function (x, y, z, nx) { return nx < -0.6 && x < n + 4 ? [1, 0, 0.8, 1] : null; };
  var P = gsxPart().sdf("rubber", s, 0.8, { lip: 1.0, tex: tex });
  [-4, -66].forEach(function (y) { P.kit("steel", le(3.5, n + 1.6, n + 2.7, y, 0, 16)); });
  return P.out();
}
// 2026-12-23 (2): the standard forend after IWI's Tavor SAR photos (shape only): one moulding with a rounded nose
// (front face edges rounded 7, its top and bottom corners 5 and 9, the barrel out of a round hole) and the hand stop
// blended into its chin. It was a straight tube cut square at the front with a block under it. The section (top edges 4, bottom edges 10), barrel
// tunnel, ribs, rubber side pads, rails and ribbed rail covers are as before.
function gsxBpForend(t) {
  var ps90 = GSX_PS90.cur; GSX_PS90.cur = null; if (ps90) return gsxPs90Front();
  var S = GSXS, e = rn.BODY_FRONT + 0.6, r = u7.std;
  var o = gsxShape([[e - 6, 24, 0], [r, 24, 5], [r, -33, 9], [e - 6, -33, 0]], 0, 0.3);
  var rf = function (x, y) { return Math.max(4 + 6 * gsxSm((10 - y) / 30), 7 * gsxSm((x - r + 14) / 8)); };
  var stop = S.extrude(gsxShape([[262, -28, 0], [r - 1, -28, 0], [r - 1, -42, 4], [r - 8, -56, 4], [r - 18, -54, 4], [272, -36, 6]], 2, 0.3), 15, 4);
  var s = S.blend(5, S.extrude(o, 24.5, rf), stop);
  s = S.inter(s, S.plane(-1, 0, 0, -e, [e - 0.5, -1e4, -1e4, 1e4, 1e4, 1e4]), 0.6);
  // the tunnel stops 9 mm short of the nose, and the barrel comes out of a round hole in the solid front face
  s = S.sub(s, 1.2, S.box(e - 10, r - 9, -16, 22, -15, 15, 6), S.cyl("x", r - 12, r + 10, 0, 0, 12.5, 0));
  var P = gsxPart().sdf("furniture", s, 1.0, { lip: 1.0 });
  for (var k = 184; k <= 252; k += 9) P.kit("furniture", z(k, k + 4, -35, -31, -16, 16, 1));
  [1, -1].forEach(function (sd) { P.kit("rubber", q(N([[184, -24], [228, -24], [230, 12], [186, 12]], 6), sd > 0 ? 24.1 : -25.3, sd > 0 ? 25.3 : -24.1, 0.5, 2)); });
  var i = { phase: rn.RAIL_PHASE, neck: 8 };
  P.kit("metal", Gr(e, r, rn.RAIL_TOP, { phase: rn.RAIL_PHASE, neck: 11 }), Gr(236, 292, rn.FE_SIDE_TOP, Object.assign({}, i, { roll: 90 })), Gr(236, 292, rn.FE_SIDE_TOP, Object.assign({}, i, { roll: 270 })));
  var cover = function (sd) {
    var l = sd > 0 ? 23.5 : -rn.FE_SIDE_TOP - 3.4, c = sd > 0 ? rn.FE_SIDE_TOP + 3.4 : -23.5, u = sd > 0 ? c - 0.4 : l - 1.2;
    P.kit("furniture", z(234, 294, -13, 13, l, c, 2.4));
    for (var d = 240; d <= 284; d += 7) P.kit("furniture", X(d, d + 3, -10, 10, u, u + 1.6));
  };
  cover(-1); if (t) cover(1);
  return P.out();
}
// Grip: same side profile, rake and anchor as the original, but an oval section (narrower at the front strap,
// full at the palm) with the rubber panels as a skin that follows the surface. Base, pin and guards as before.
function gsxBpGrip(t) {
  var ps90 = GSX_PS90.cur; GSX_PS90.cur = null; if (ps90) return gsxPs90Grip();
  var r = t === "slim" ? 9 : t === "conventional" ? 16 : 12, n = t === "slim" ? 12 : 15;
  var a = t === "conventional" ? [[17, 6], [18, -24], [22.5, -32], [18, -40], [16.5, -106]] : t === "slim" ? [[15, 6], [15.5, -60], [14, -104]] : [[17, 6], [18.5, -34], [16, -72], [14, -106]];
  var i = t === "slim" ? [[-19, -110], [-21, -56], [-19, 6]] : [[-22, -114], [-26, -80], [-27, -40], [-22, 6]];
  var pts = a.concat([[8, -112]], i);
  var S = gsxShape(pts.map(function (p) { return [p[0], p[1], 5]; }), 5, 0.3);
  var xmin = Math.min.apply(null, pts.map(function (p) { return p[0]; })), xmax = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
  var wf = function (x, y) {
    var back = gsxSm((xmax - x) / (xmax - xmin));
    var swell = Math.exp(-((y + 52) * (y + 52)) / 700) * gsxSm(back * 1.5 - 0.2);
    return n * (0.8 + 0.2 * back) * (1 + 0.05 * swell);
  };
  var rf = function (x, y) { return Math.min(wf(x, y) * 0.86, 10); };
  var body = GSXS.extrude(S, wf, rf);
  var xf = function (g) { return Rt(Ut(g, -r), 90, rn.GRIP_TOP, 0); };
  var l = t === "slim" ? [[10, -14], [10.5, -60], [9, -96], [-15, -98], [-17, -56], [-15, -14]] : [[12, -14], [13, -42], [11, -74], [9, -98], [-18, -100], [-21, -78], [-22, -40], [-18, -14]];
  var lS = gsxShape(l.map(function (p) { return [p[0], p[1], 6]; }), 6, 0.3);
  body = gsxRaise(body, gsxSides(GSXS.extrude(lS, 40, 0), n * 0.45), 0.9, 0.7);
  var P = gsxPart().split("rubber", "furniture", body, 0.9, null, function (x, y, z) { return Math.max(lS.d(x, y) - 0.5, n * 0.45 - Math.abs(z)); }, xf);
  var s = function (c) { return Rt(Ut(c, -r), 90, rn.GRIP_TOP, 0); };
  P.kit("furniture", s(q(N([[t === "slim" ? -21 : -25, -104], [t === "slim" ? 16 : 18, -100], [t === "slim" ? 17 : 19.5, -110], [8, -116], [t === "slim" ? -20 : -23.5, -117]], 3), -n - .8, n + .8, 3, 3)));
  P.kit("steel", Rt(Ut(de(4, -114, -110, -4, 0, 12), -r), 90, rn.GRIP_TOP, 0));
  if (t === "full") P.kit("furniture", q(N([[150, -28], [174, -28], [171, -48], [164, -120], [156, -140], [140, -152], [108, -158], [78, -154], [76, -140], [86, -139], [108, -143], [133, -139], [146, -128], [153, -112], [160, -48], [158, -28]], 4), -8, 8, 3.4, 3), q(N([[80, -153], [140, -151], [151, -143], [140, -142], [86, -146]], 3), -10.5, 10.5, 4, 3));
  else { var c = t === "slim" ? 5 : 6.5; P.kit("furniture", q(N([[142, -28], [155, -28], [155, -60], [145, -73], [100, -76], [97, -64], [104, -63], [136, -62], [142, -56]], 3), -c, c, Math.min(c - .6, 3), 3)); }
  return P.out();
}
// 2026-12-23 (2): the bullpup takes the AR-15's own magazines (PMAG Gen M3, PMAG Window, Lancer L5AWM), so they are
// drawn by the AR's magazine builder (real_ar_mag.js) and moved into the bullpup's well: the same magazine now looks
// the same on both rifles. The original drew a generic ribbed box here. Front to back the PMAG is centred on the well
// (MAG_X). Its height: the PMAG widens just under the AR's well mouth (71 mm below its top at the rear corner), so it
// goes in until that rear corner meets the bullpup's mouth, the bottom of the well lip at -74 (its top then sits
// inside the body, higher than MAG_TOP; at MAG_TOP the narrow neck showed under the body).
function gsxBpMag(t, e) {
  var ps90 = GSX_PS90.cur; GSX_PS90.cur = null; if (ps90) return gsxPs90Mag(e);
  var st = t === "clear" ? "lancer" : t === "window" ? "window" : t === "pmag" ? "pmag" : null;
  if (!st) return null;
  var o = gsxArMag(st, e, "clear");
  if (!Array.isArray(o) || !o.length) return null;
  var dx = rn.MAG_X + 1.7 - GSX_AR.magX, dy = -74 + 71.1 + 13;
  return o.map(function (it) { var g = it.geo.clone(); g.translate(dx, dy, 0); return { geo: g, mat: it.mat }; });
}
