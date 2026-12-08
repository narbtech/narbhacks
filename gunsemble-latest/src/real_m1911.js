// Gunsemble realism pass (2026-12-06), 1911: traced against a Springfield 1911-A1 side view (Wikimedia
// Commons, CC BY-SA 4.0). Measured there: round-top crown about 6.8 mm tall over flat sides, the slide's
// lower front wraps the recoil spring plug and reaches almost to the dust cover's bottom line, the trigger
// guard is a flat strap about 3 mm thick in side view, the dust cover's bottom edges are well rounded.
// Same parts, options, sizes and mounting faces as before; only the shapes change.

// ---- slide
var GSX_M_HW = 11.5, GSX_M_RC = 13.12;
// one cross-section ring of the slide in (z, y): crown arc over flat sides, sides down to ys, then a
// superellipse bottom (exponent pw) reaching yb at the centre. c insets the ring (end chamfers).
function gsxM1911Ring(x, ys, yb, pw, c) {
  c = c || 0;
  var hw = GSX_M_HW - c, R = GSX_M_RC - c, cy = gn.SLIDE_TOP - GSX_M_RC, yc = cy + Math.sqrt(Math.max(R * R - hw * hw, 0));
  ys = Math.min(ys, yc - 1.5); yb = yb + c;
  var K1 = 12, K2 = 6, K3 = 30, pts = [], e2 = 2 / pw, th0 = Math.acos(hw / R);
  var bot = function (phi, sg) { var s = Math.sin(phi), co = Math.cos(phi); return [sg * hw * Math.pow(s, e2), ys - (ys - yb) * Math.pow(co, e2)]; };
  for (var k = 0; k <= K1; k++) pts.push(bot(k / K1 * Math.PI / 2, 1));
  for (var j = 1; j < K2; j++) pts.push([hw, ys + (yc - ys) * j / K2]);
  for (var i = 0; i <= K3; i++) { var a = th0 + (Math.PI - 2 * th0) * i / K3; pts.push([R * Math.cos(a), cy + R * Math.sin(a)]); }
  for (var j2 = K2 - 1; j2 >= 1; j2--) pts.push([-hw, ys + (yc - ys) * j2 / K2]);
  for (var k2 = K1; k2 >= 1; k2--) pts.push(bot(k2 / K1 * Math.PI / 2, -1));
  return pts.map(function (p) { return [x, p[1], p[0]]; });
}
function gsxM1911Body(e) {
  var r = gn, yB = r.SLIDE_BOTTOM, xN = Math.min(e, 207) - 23 + 0.6, xs = e - 22.4, nb = -29.5, ch = 0.7;
  var main = function (x, c) { return gsxM1911Ring(x, yB + 0.55, yB, 7, c); };
  var nose = function (x, c) {
    var u = Math.max(0, Math.min(1, (x - xs) / (e - xs)));
    return gsxM1911Ring(x, yB + (-8 - yB) * (1 - Math.pow(1 - u, 1.6)), nb, 2.3, c);
  };
  var rings = [main(0, ch), main(ch * 0.35, ch * 0.18), main(ch, 0), main(xN, 0), nose(xN + 0.02, 0)];
  if (xs > xN + 0.5) rings.push(nose(xs, 0));
  for (var s = 1; s <= 12; s++) { var x = xs + (e - ch - xs) * s / 12; if (x > xN + 0.3) rings.push(nose(x, 0)); }
  rings.push(nose(e - ch * 0.35, ch * 0.18), nose(e, ch));
  return fa(rings);
}
function gsxM1911Slide(t, e) {
  e = e ?? gn.SLIDE_LEN;
  var r = gn, n = e - 21, a = gsxM1911Body(e);
  // rear top corner rounded like the GI slide
  a = Qe(a, Qe(X(-1, 4.6, 6.6, 13, -14, 14), Q(4.6, -14, 14, 4.6, 6.6, 32)));
  a = Qe(a, bt([X(r.BREECH_X, n, -19.8, 9.8, -9.8, 9.8), X(-1, 12, -19.8, -14, -4.5, 4.5)]));
  a = Qe(a, X(11.5, 80.5, -19.8, -6.3, -8, 8));
  a = Qe(a, bt([le(9.68, n - 1, e + 2, 0, 0, 40), le(4.4, n - 1, e + 2, r.SPRING_Y, 0, 20), le(3.2, -1, 81, 0, 0, 16), le(2.3, -1, 77, 4, 5.6, 12)]));
  var i = [], o = function (s) { i.push(s, Ur(s)); };
  i.push(t === "gi" ? X(79, 116.5, -1, 20, 4.6, 20) : X(77.5, 117, -5, 20, 4.6, 20));
  i.push(X(5, 15, 8.4, 14, -14, 14));
  i.push(X(e - 21, e - 11, 9.6, 14, -7.4, 7.4));
  i.push(X(-1, 4.2, -13, 3.5, -6.4, 6.4));
  i.push(X(80.5, 93, -19.8, -16.8, -13, -9.4));
  if (t === "gi") for (var s = 0; s < 18; s++) o(Pgt(6 + s * 1.75, 1.2, 0.85));
  else {
    for (var s2 = 0; s2 < 9; s2++) o(XTe(7 + s2 * 3.4, 2.9));
    for (var s3 = 0; s3 < 8; s3++) { var l = e - 57 + s3 * 3.4; l < 121 || o(XTe(l, 2.9)); }
  }
  t === "optic" && i.push(X(r.DECK_X0, r.DECK_X1, r.DECK_Y, 14, -14, 14));
  a = Qe(a, bt(i));
  return new U().add("slide", a).build();
}

// ---- frame
function gsxSegD2(px, py, ax, ay, bx, by) {
  var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, h = L > 0 ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  var qx = px - ax - dx * h, qy = py - ay - dy * h;
  return qx * qx + qy * qy;
}
// flat strap bent along a dense polyline (side view): half thickness th, half width w, edges rounded rr
function gsxStrap(poly, th, w, rr) {
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = poly.length;
  poly.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
  return {
    f: function (x, y, z) {
      var d = 1e9;
      for (var k = 0; k + 1 < n; k++) { var v = gsxSegD2(x, y, poly[k][0], poly[k][1], poly[k + 1][0], poly[k + 1][1]); if (v < d) d = v; }
      var qx = Math.sqrt(d) - th + rr, qy = Math.abs(z) - w + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
    },
    b: [x0 - th - 1, y0 - th - 1, -w, x1 + th + 1, y1 + th + 1, w]
  };
}
function gsxM1911Frame(t, e, r) {
  e = e ?? "full"; r = r ?? gn.FRAME_FRONT;
  var n = gn, gEnd = e === "compact" ? n.GRIP_END_COMPACT : n.GRIP_END, dc = t ? -33.5 : -32.5, top = n.FRAME_TOP, a = n.GUARD_FRONT;
  var gt = function (x, y) { return -(x - w9[0]) * wV - (y - w9[1]) * SV; }, ge = function (x, y) { return -(x - w9[0]) * SV + (y - w9[1]) * wV; };
  // upper frame: tang, rails, the band over the trigger guard and the dust cover, as one side profile
  var up = [[r, top, 0.8], [-3, top, 1], [-4.9, top - 0.5, 0.3], [-4.9, -21.3, 0.4], [-3, -23, 1.2], [2, -24.6, 2], [8, -25.6, 2],
    [14, -27.6, 1.5], [18, -30.2, 1.4], [22, -32.4, 1], [26, -32.6, 0], [a - 2, -32.6, 2], [a + 0.8, dc, 1.6], [r, dc, 2.2]];
  var S = gsxShape(up, 0, 0.25);
  var wf = function (x) { return x < -3 ? 8 + 3 * gsxSm((x + 4.9) / 1.9) : 11; };
  var rf = function (x, y) {
    if (y > top - 1.6) return 0.6;
    if (x > a + 0.5 && y < dc + 7) return t ? 1.4 : 4.6;
    if (x < 21) return 1;
    return 1.8;
  };
  var upper = GSXS.extrude(S, wf, rf);
  // grip frame: rounded front strap (radius 6.8), square backstrap edge, flat sides for the grip panels
  var gq = [ti(-2, 0), ti(-2, 41), ti(gEnd, 0), ti(gEnd, 41)];
  var grip = {
    f: function (x, y, z) {
      var tt = gt(x, y), ee = ge(x, y), rc = ee < 20.5 ? 6.8 : 1.2;
      var qe = Math.abs(ee - 20.5) - 20.5 + rc, qz = Math.abs(z) - 11 + rc;
      var d2 = Math.min(Math.max(qe, qz), 0) + Math.sqrt(Math.max(qe, 0) * Math.max(qe, 0) + Math.max(qz, 0) * Math.max(qz, 0)) - rc;
      var dt = Math.max(-2 + 2.4 * ee / 41 - tt, tt - gEnd), rb = 1.1, a1 = d2 + rb, a2 = dt + rb;
      return Math.min(Math.max(a1, a2), 0) + Math.sqrt(Math.max(a1, 0) * Math.max(a1, 0) + Math.max(a2, 0) * Math.max(a2, 0)) - rb;
    },
    b: [Math.min(gq[0][0], gq[1][0], gq[2][0], gq[3][0]) - 1, Math.min(gq[0][1], gq[1][1], gq[2][1], gq[3][1]) - 1, -11,
      Math.max(gq[0][0], gq[1][0], gq[2][0], gq[3][0]) + 1, Math.max(gq[0][1], gq[1][1], gq[2][1], gq[3][1]) + 1, 11]
  };
  // trigger guard: the bundle's centreline, moved inward so the opening keeps its size with a 3.2 mm strap
  var ge0 = ti(PT(-53.5, 0), 3), cpts = [[111.6, -30.6], [111.7, -40], [111.3, -50.5], [108.8, -56.9], [102.5, -59.3], [86, -59.5], [70, -59.3], [62.5, -58.7], [57.8, -56.6], ge0];
  var cv = new pt.CatmullRomCurve3(cpts.map(function (p) { return new pt.Vector3(p[0], p[1], 0); }), !1, "centripetal"), outer = [], inner = [];
  for (var k = 0; k <= 48; k++) {
    var s = k / 48, P = cv.getPoint(s), T = cv.getTangent(s), cx = P.x + T.y * 1.4, cy = P.y - T.x * 1.4;
    outer.push([cx - T.y * 1.6, cy + T.x * 1.6]); inner.push([cx + T.y * 1.6, cy - T.x * 1.6]);
  }
  // run the strap's ends into the frame and the front strap so the joints are hidden
  outer.unshift([outer[0][0], outer[0][1] + 3]); inner.unshift([inner[0][0], inner[0][1] + 3]);
  var eT = ti(17.5, 8); outer.push(eT); inner.push(eT);
  var guard = GSXS.extrude(GSXS.shape(outer.concat(inner.reverse()), 0.22), 5.2, 0.7);
  var frame = GSXS.blend(2, upper, grip, guard);
  // magwell with a bevelled mouth, and the hammer slot between the frame's rear ears
  var mq = [ti(gEnd - 19, 4), ti(gEnd - 19, 42), ti(gEnd + 2, 4), ti(gEnd + 2, 42)];
  var mw = {
    f: function (x, y, z) {
      var tt = gt(x, y), ee = ge(x, y), fl = gsxSm((tt - (gEnd - 3)) / 3);
      var dt = Math.max((gEnd - 18) - tt, tt - (gEnd + 1)), de = Math.max((5.4 - 1.4 * fl) - ee, ee - (40.6 + 0.4 * fl)), dz = Math.abs(z) - (7.9 + 1.3 * fl);
      var ox = Math.max(dt, 0), oy = Math.max(de, 0), oz = Math.max(dz, 0);
      return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(dt, de, dz), 0);
    },
    b: [Math.min(mq[0][0], mq[1][0], mq[2][0], mq[3][0]), Math.min(mq[0][1], mq[1][1], mq[2][1], mq[3][1]), -9.5,
      Math.max(mq[0][0], mq[1][0], mq[2][0], mq[3][0]), Math.max(mq[0][1], mq[1][1], mq[2][1], mq[3][1]), 9.5]
  };
  frame = GSXS.sub(frame, 0.6, mw, GSXS.box(-7, 12, -26.5, -18, -4.6, 4.6, 0.5));
  var part = gsxPart().sdf("metal", frame, 0.6, { lip: 1.3 });
  part.kit("rubber", Dgt(gEnd - 16));
  t && part.kit("metal", Gr(n.RAIL_X0, r - 2, -n.RAIL_Y, { roll: 180, phase: 3, neck: 6.6 }));
  return part.out();
}
