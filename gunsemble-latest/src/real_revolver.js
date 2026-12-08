// Gunsemble realism pass (2026-12-06), revolver: the frames were flat 18 mm slabs with 1.6 mm bevels and a
// thick round tube for a trigger guard. Compared with S&W 686 / Ruger GP100 photos (Wikimedia Commons), the
// frame now has a round-topped top strap with its sight groove, a well rounded back behind the hammer, crisp
// window edges and a flat strap trigger guard. Same outline, slots, pins and mounting faces as before.

// flat strap SDF along a side-view polyline (x, y): half thickness th, half width w, edge radius rr
function gsxStrapShape(pts, th, w, rr, cs) {
  var outer = [], inner = [], n = pts.length;
  for (var i = 0; i < n; i++) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    tx /= L; ty /= L;
    outer.push([pts[i][0] - ty * th, pts[i][1] + tx * th]); inner.push([pts[i][0] + ty * th, pts[i][1] - tx * th]);
  }
  return GSXS.extrude(GSXS.shape(outer.concat(inner.reverse()), cs || 0.22), w, rr);
}
function gsxRevGuard(cx, cy, rx, ry, a0, a1, th, w) {
  var pts = [];
  for (var k = 0; k <= 40; k++) { var a = a0 + (a1 - a0) * k / 40; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return gsxStrapShape(pts, th, w, Math.min(1.2, w * 0.4));
}
// round-topped top strap with the sight groove, from x0 to x1
function gsxRevStrap(x0, x1, hw) {
  var I = xr.TOP - 3.2, top = xr.TOP, e = hw + 0.6;
  var roof = { f: function (x, y, z) { var q = 1 - (z / e) * (z / e); return (y - (I + 3.2 * Math.sqrt(q > 0 ? q : 0))) * 0.85; }, b: [x0, I - 2.6, -hw, x1, top + 0.5, hw] };
  var s = GSXS.inter(GSXS.box(x0, x1, I - 2.6, top + 0.5, -hw, hw, 0.6), roof, 0.5);
  return GSXS.sub(s, 0.35, GSXS.box(x0 - 1, x1 + 1, top - 0.75, top + 2, -2.2, 2.2, 0.3));
}
function gsxRevFrame(t) {
  var hw = xr.HALF_W, prof = t ? r0t : mCe, I = xr.TOP - 3.2;
  var S = gsxShape(prof, 1, 0.25);
  var rf = function (x, y) {
    if (x < -10 && y > -34) return 2.6;          // back of the frame behind the hammer
    if (x > -2 && x < 43 && y > -34 && y < 8) return 0.7; // cylinder window
    if (y < -38) return 1.5;                      // bottom bar under the crane
    return 1.1;
  };
  var body = GSXS.extrude(S, hw, rf);
  var strap = gsxRevStrap(-2.5, 55, hw);
  var guard = gsxRevGuard(16.8, -38, 22.6, 21.6, Math.PI * 1.02, Math.PI * 1.98, 1.9, 4);
  var f = GSXS.blend(1.2, body, strap, guard);
  f = GSXS.sub(f, 0.3,
    GSXS.cyl("x", 41, xr.NOSE_X + 2, 0, 0, 8.2, 0),
    t ? GSXS.box(-26, -3, -32, 9, -3.4, 3.4, 0.4) : GSXS.box(-29, -3, -32, 20, -3.4, 3.4, 0.4),
    GSXS.box(14, 33, -46, -33.4, -4, 4, 0.4), GSXS.box(3, 13, -44, -33.4, -2, 2, 0.3));
  var o = q(N([nt(4, 4), nt(58, 5), nt(58, 28), nt(4, 30)], 3), -5.5, 5.5, 1.2, 1);
  return gsxPart().sdf("metal", f, 0.6, { lip: 1.2 })
    .kit("metal", o, bCe(17.4))
    .kit("steelBright", le(2.2, -1.75, -1.55, 0, 0, 16))
    .out();
}

// Underlug and ejector shroud fronts: a radiused corner sweeping up toward the muzzle (S&W 686, GP100 photos),
// instead of a straight 28-34 degree chamfer. Cutter in side view (x, y), through the full width.
function gsxLugNose(xf, ybot, rx, ytop) {
  var cx = xf - rx, ry = ytop - ybot, pts = [[cx, ybot - 12], [xf + 12, ybot - 12], [xf + 12, ytop]];
  for (var k = 16; k >= 0; k--) { var t = k / 16 * Math.PI / 2; pts.push([cx + rx * Math.sin(t), ytop - ry * Math.cos(t)]); }
  pts.push([cx - 0.01, ybot - 0.4]);
  return q(N(pts), -14, 14);
}

// Single-action grip panels: on a Colt SAA or Ruger Blackhawk the walnut covers nearly the whole grip frame, with
// the back strap and front strap showing as thin edges. The panel outline is now the grip frame's outline
// pulled in 1.4 mm (the old panel sat 3-7 mm inside it and left a broad steel border).
function gsxInset(shape, d, div) {
  var P = shape.getPoints(div || 6).map(function (v) { return [v.x, v.y]; });
  if (P.length > 2 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6) P.pop();
  var n = P.length, A = 0;
  for (var i = 0; i < n; i++) { var p = P[i], q2 = P[(i + 1) % n]; A += p[0] * q2[1] - q2[0] * p[1]; }
  var sg = A > 0 ? 1 : -1, out = [];
  for (var j = 0; j < n; j++) {
    var a = P[(j - 1 + n) % n], b = P[j], c = P[(j + 1) % n];
    var e1x = b[0] - a[0], e1y = b[1] - a[1], l1 = Math.hypot(e1x, e1y) || 1, e2x = c[0] - b[0], e2y = c[1] - b[1], l2 = Math.hypot(e2x, e2y) || 1;
    // inward normal of a CCW polygon is the left normal (-ey, ex)
    var nx = -e1y / l1 - e2y / l2, ny = e1x / l1 + e2x / l2, ln = Math.hypot(nx, ny) || 1;
    out.push([b[0] + sg * nx / ln * d, b[1] + sg * ny / ln * d]);
  }
  return out;
}
function gsxClipHalf(P, ax, ay, bx, by, keepSide) {
  // keep points where cross((b-a),(p-a)) * keepSide >= 0
  var side = function (p) { return ((bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)) * keepSide; }, out = [];
  for (var i = 0; i < P.length; i++) {
    var p = P[i], r = P[(i + 1) % P.length], sp = side(p), sr = side(r);
    if (sp >= 0) out.push(p);
    if ((sp >= 0) !== (sr >= 0)) { var t = sp / (sp - sr); out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); }
  }
  return out;
}
function gsxRevSaGrip(t) {
  var e = h0t[t];
  if (!e) return null;
  var r = Qe(q(N(e.frame, 1), -7.2, 7.2, 1, 1), X(-34, -10, -32, 4, -3.6, 3.6));
  var a0 = e.panel[e.panel.length - 1], a1 = e.panel[0];
  // panel top edge: the old panel's top line, nudged 0.5 mm up so it still tucks under the frame
  var P = gsxClipHalf(gsxInset(N(e.frame, 1), 1.4, 8), a0[0], a0[1] + 0.5, a1[0], a1[1] + 0.5, -1);
  if (P.length < 4) return null;
  var a = q(N(P.map(function (p) { return [p[0], p[1], 0]; })), 6.8, 12.6, 1.9, 3);
  var rot = function (o) { return Ut(o, -12, [-10, -40, 0]); };
  return new U().add("metal", rot(r)).add("grips", rot(Ur(a)), rot(a)).build();
}

// Single-action frame (SAA / Blackhawk pattern): one filleted solid instead of a bevelled slab with a separate round
// guard loop. Rounded back round the hammer, crisp window edges, a rounded nose under the barrel, the grooved top
// strap and a flat strap trigger guard blended into the frame. Same outline, window, bores and slots as before.
function gsxRevSaFrame() {
  var hw = xr.HALF_W;
  var S = gsxShape(f0t, 1, 0.25);
  var rf = function (x, y) {
    if (x < -4) return 2.8;
    if (x > -2.5 && x < 43.5 && y > -34.5 && y < 8.5) return 0.8;
    if (x > 44 && y < -16) return 2.4;
    return 1.3;
  };
  var body = GSXS.extrude(S, hw, rf);
  var win = GSXS.extrude(gsxShape([[-1.6, 7.5, 1.2], [42.5, 7.5, 1.2], [42.5, -33.5, 1.2], [-1.6, -33.5, 1.2]], 0, 0.25), 30, 0);
  var strap = gsxRevStrap(-2.5, 60, hw);
  var guard = gsxRevGuard(14, -40, 17, 16.25, Math.PI * 0.96, Math.PI * 2.04, 1.95, 3.6);
  var f = GSXS.blend(1.2, body, strap, guard);
  f = GSXS.sub(f, 0.5, win);
  f = GSXS.sub(f, 0.3,
    GSXS.cyl("x", 41, H2 + 2, 0, 0, 8.2, 0), GSXS.cyl("x", 41, H2 + 2, xr.CYL_Y, 0, 3.2, 0),
    GSXS.box(-29, -3, -30, 20, -3.4, 3.4, 0.4), GSXS.box(14, 30, -46, -33.4, -3, 3, 0.4), GSXS.box(3, 13, -44, -33.4, -2, 2, 0.3));
  var shield = Qe(bCe(19.5), X(-8, -1, -28.5, -10, 6.3, 22));
  var screws = gsxRevSaScrews();
  return gsxPart().sdf("metal", f, 0.6, { lip: 1.2 })
    .kit("metal", shield, screws[0], screws[1], screws[2])
    .kit("steel", Q(1.6, -10.4, 10.4, 60, -20.5, 12))
    .kit("steelBright", le(2.2, -7.15, -6.95, 0, 0, 16))
    .out();
}

// Single-action hammer (SAA pattern): hook-shaped spur that rises from a flat top into a concave, knurled thumb
// piece, convex back that runs down into the frame, full-radius edges. Same pivot, same place in the frame.
function gsxRevHammer(t) {
  if (t !== "sa") return null;
  var P = [
    [-4, 9.6, 0.7], [-4, -6, 1], [-8, -20, 3], [-14, -27, 4], [-21, -25, 3], [-24, -12, 2],
    [-27, -3, 3], [-30, 3.5, 5], [-34.5, 10, 5], [-39.5, 16, 3.5], [-43, 20.4, 1.5], [-43.6, 23, 1.4],
    [-41.4, 24.6, 2.2], [-37.5, 22.6, 5], [-32, 18.6, 7], [-25, 15.6, 7], [-17, 14.1, 5], [-8.6, 13.5, 1.6]
  ];
  var S = gsxShape(P, 1, 0.2);
  var w = function (x, y) { return x < -35 ? 3.2 - 0.3 * Math.min(1, (-35 - x) / 8) : 3.2; };
  var r = function (x, y) { return x > -6.5 ? 0.6 : y > 11 ? 1.35 : 1.05; };
  var s = GSXS.extrude(S, w, r);
  // knurled band on the spur top: the top edge as y(x), checkering where a point is within 1.3 mm of it
  var T = [[-44, 22.4], [-41.4, 24.6], [-37.5, 22.6], [-32, 18.6], [-25, 15.6], [-19, 14.4]];
  var topY = function (x) {
    if (x <= T[0][0]) return T[0][1];
    for (var i = 0; i + 1 < T.length; i++) if (x <= T[i + 1][0]) { var u = (x - T[i][0]) / (T[i + 1][0] - T[i][0]); return T[i][1] + (T[i + 1][1] - T[i][1]) * u; }
    return T[T.length - 1][1];
  };
  var fn = function (x, y, z) { return Math.max(topY(x) - 1.3 - y, x + 21.5, -42.6 - x); };
  return gsxPart().split("steelCheck", "steel", s, 0.4, null, fn)
    .kit("steelBright", Q(2.4, -3.6, 3.6, -14, -14, 16))
    .out();
}

// Frame screws (hammer, bolt and trigger screws) on the left side, opposite the loading gate.
function gsxRevSaScrews() {
  var out = [];
  [[-14, -14, 2.7], [8, -37.4, 1.75], [22, -37.6, 1.75]].forEach(function (s) {
    var head = Q(s[2], -9.42, -8.6, s[0], s[1], 20);
    head = Qe(head, X(s[0] - 0.28, s[0] + 0.28, s[1] - s[2] - 0.4, s[1] + s[2] + 0.4, -9.8, -9.12));
    out.push(head);
  });
  return out;
}

// Full-underlug barrel cross-section (S&W L-frame / GP100 pattern): a round tube, a raised flat sight rib on top and
// a narrower underlug below that houses the ejector rod, joined to the tube with concave fillets. Same rib height
// (front sight seat), same lug bottom and the same bore and ejector-rod channel as the old one-piece slab.
function gsxRevLugProfile() {
  var R = 9.3, ribW = 4.3, ribTop = C9, lugW = 6.8, lugBot = up - qae, lugC = lugBot + lugW;
  var smin = function (a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  var rbox = function (z, y, cz, cy, hz, hy, r) {
    var qx = Math.abs(z - cz) - hz + r, qy = Math.abs(y - cy) - hy + r;
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
  };
  var sd = function (z, y) {
    var tube = Math.hypot(z, y) - R;
    var t = Math.max(lugC, Math.min(-2, y)), lug = Math.hypot(z, y - t) - lugW;
    var rib = rbox(z, y, 0, (ribTop + 5) / 2, ribW, (ribTop - 5) / 2, 0.6);
    return smin(smin(tube, lug, 3.2), rib, 1.4);
  };
  var cy = -6, pts = [], n = 180;
  for (var i = 0; i < n; i++) {
    var a = i / n * Math.PI * 2, dz = Math.cos(a), dy = Math.sin(a), lo = 0, hi = 40;
    for (var k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (sd(dz * m, cy + dy * m) < 0) lo = m; else hi = m; }
    pts.push([dz * lo, cy + dy * lo]);
  }
  return pts;
}

// Lever-action receiver, rear of the top: the solid top now rolls over the hammer in a convex 18 mm radius and
// meets the upper tang with a small fillet (Marlin / Henry pattern) instead of a steep 6 mm chamfer and a flat.
function gsxLeverRecTop(n, o) {
  var R = 18, cx = -178 + o, cyy = n - R, s1 = Math.min(1, (8.6 - cyy) / R), t1 = Math.PI - Math.asin(s1), pts = [];
  for (var k = 0; k <= 10; k++) { var t = Math.PI / 2 + (t1 - Math.PI / 2) * k / 10; pts.push([cx + R * Math.cos(t), cyy + R * Math.sin(t), 0]); }
  pts[pts.length - 1][2] = 3;
  return pts;
}
