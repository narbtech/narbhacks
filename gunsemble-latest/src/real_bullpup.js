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
  var S = GSXS, t = rn.BODY_TOP, e = rn.BODY_REAR, r = rn.HALF_REAR, n = rn.HALF_FRONT;
  var step = function (y) { return gsxSm((y + 11.4) / 1.4); };
  // ---- rear section (butt, action and magazine well housing)
  var oR = gsxShape([[e, t, 0], [44, t, 6], [14, -40, 4], [10, -66, 3], [-70, -68, 3], [-82, -72, 8], [-150, -84, 14], [e, -92, 0]], 4, 0.45);
  var wR = function (x, y) {
    var yb = gsxBpRearBottom(Math.min(x, 10)), ym = (t + yb) / 2, hh = (t - yb) / 2, u = (y - ym) / hh;
    return r - 1.2 * Math.min(1, u * u) - 0.9 * step(y);
  };
  var rear = S.extrude(oR, wR, 6.5);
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
  var panel = gsxSides(gsxRectPrism(-190, -118, -66, -28, 5, 40, 0), r - 1.3);
  body = S.sub(body, 1.2, port, sling);
  body = S.sub(body, 2.6, well);
  body = S.sub(body, 0.8, chan, chSlot, panel);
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
  // the rubber butt pad's joint: a groove right round the butt 11.5 mm from its end, and the pad itself in rubber
  var b0 = body, slab = S.box(e + 10.9, e + 12.1, -120, 60, -40, 40, 0);
  body = S.sub(b0, 0.3, { f: function (x, y, z) { var a = slab.f(x, y, z); return a > 0.5 ? a : Math.max(a, -(b0.f(x, y, z) + 0.9)); }, b: slab.b });
  var gpTex = function (x, y, z, nx, ny, nz) {
    var d = gpS.d(x, y);
    if (d > -0.4 || Math.abs(z) < n - 1.3 || Math.abs(nz) < 0.75) return null;
    return [1, 0, 0.9, Math.min(1, -d / 2)];
  };
  // ---- rubber cheek pads: raised 1.1 mm over the sides of the upper butt; the same mesh is split into rubber there
  var P = gsxPart().split("rubber", "furniture", body, 1.15, { tex: gpTex }, function (x, y, z) { return Math.min(Math.max(padS.d(x, y) - 0.6, 14 - Math.abs(z)), x - e - 11.5); });
  // magazine release guards and the barrel bushing at the front face, as before
  P.kit("furniture", z(-90, -66, -80, -70, 11.5, 15, 1.4), z(-90, -66, -80, -70, -15, -11.5, 1.4));
  P.kit("polymer", it(16.5, 13.4, 170, 172.5, 0, 0, 28));
  return P.out();
}
// Grip: same side profile, rake and anchor as the original, but an oval section (narrower at the front strap,
// full at the palm) with the rubber panels as a skin that follows the surface. Base, pin and guards as before.
function gsxBpGrip(t) {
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
