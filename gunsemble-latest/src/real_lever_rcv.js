// ---------- lever action: the receiver after Marlin's own photos of the Model 336 Classic (2026-12-23) ----------
// Shape only, no markings. One solid with crisp, slightly broken edges instead of a heavily bevelled slab: the same
// outline (with the curved top at the rear), size and cut-outs as the base, but the ejection port is the 336's
// pill shape with a machined chamfer round it, a groove marks the front ring, and the side screws are slotted and
// clocked at odd angles as on a real rifle. The loading-gate recess keeps its shape so the gate still fits it.
function gsxLvPill(r4, g) {
  var x0 = Math.min(r4[0][0], r4[2][0]) - g, x1 = Math.max(r4[0][0], r4[2][0]) + g, y0 = Math.min(r4[0][1], r4[2][1]) - g, y1 = Math.max(r4[0][1], r4[2][1]) + g;
  var rr = Math.min(x1 - x0, y1 - y0) / 2 - 0.01;
  return gsxShape([[x0, y0, rr], [x1, y0, rr], [x1, y1, rr], [x0, y1, rr]], 0, 0.25);
}
function gsxZPrism(sh, z0, z1) {
  return { f: function (x, y, z) { return Math.max(sh.d(x, y), z0 - z, z - z1); }, b: [sh.b[0], sh.b[1], z0, sh.b[2], sh.b[3], z1] };
}
function gsxLeverRcv(t, e, r) {
  t = t || "large"; e = e || "metal"; if (r === undefined) r = true;
  var S = GSXS, D = O9[t], n = D.top, a = D.bot, i = D.half, o = D9(t), s = lr.REC_REAR + o;
  var pts = [[0, n, 2]].concat(gsxLeverRecTop(n, o)).concat([[s, 8.5, 1.5], [s, a, 3], [-10, a, 9], [0, a + 10, 4]]);
  var sh = gsxShape(pts.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 2]; }), 2, 0.3);
  var body = S.extrude(sh, i, 1.4);
  var cuts = [S.box(-206 + o, -181 + o, -22, 20, -4.6, 4.6, 0)], det = [];
  if (t === "small") cuts.push(S.extrudeY(gsxShape([[-118, -7.2, 3], [-36, -7.2, 3], [-36, 7.2, 3], [-118, 7.2, 3]], 0, 0.3), 3, n + 6, 0));
  else {
    var port = [[-136, -4], [-40, -4], [-40, 12], [-136, 12]];
    cuts.push(gsxZPrism(gsxLvPill(port, 0), 2, i + 6));
    det.push(gsxZPrism(gsxLvPill(port, 0.7), i - 0.5, i + 6), gsxZPrism(gsxLvPill(port, 1.4), i - 0.18, i + 6));
  }
  if (r) cuts.push(gsxZPrism(gsxShape([[-95, -32.2, 5.5], [-49, -32.2, 5.5], [-49, -12.8, 5.5], [-95, -12.8, 5.5]], 0, 0.25), i - 1.6, i + 6));
  det.push(S.box(-19.4, -18.6, a - 2, n + 2, i - 0.45, i + 3, 0.3), S.box(-19.4, -18.6, a - 2, n + 2, -i - 3, -i + 0.45, 0.3));
  var rcv = S.sub.apply(null, [S.sub.apply(null, [body, 0.4].concat(cuts)), 0.25].concat(det));
  var P = gsxPart().sdf(e, rcv, 0.5, { lip: 1.0 });
  P.kit(e, Tr(N([[-200 + o, -8], [-250 + o, -6.5], [-266 + o, -4, 4], [-268 + o, 0, 4], [-266 + o, 4, 4], [-250 + o, 6.5], [-200 + o, 8]], 1), 2, 8.6, 1, 2),
    Tr(N([[-190 + o, -8.5], [-248 + o, -7], [-262 + o, -4, 4], [-264 + o, 0, 4], [-262 + o, 4, 4], [-248 + o, 7], [-190 + o, 8.5]], 1), -42.5, -33, 1, 2),
    le(lr.TUBE_R + 2, -4, 1.5, lr.TUBE_Y, 0, 28));
  // side screws, slotted; the slot is cut 0.65 deep and turned to a different angle on each screw
  var screw = function (rad, x, y, side, ang) {
    var z0 = side > 0 ? i - 0.6 : -i - 0.9, z1 = side > 0 ? i + 0.9 : -i + 0.6, zs = side > 0 ? [i + 0.25, i + 2] : [-i - 2, -i - 0.25];
    return Qe(Q(rad, z0, z1, x, y, 20), Ut(X(x - rad - 1, x + rad + 1, y - 0.42, y + 0.42, zs[0], zs[1]), ang, [x, y, 0]));
  };
  P.kit("steel", de(3.2, 8.2, 9.2, -245 + o, 0, 14), de(3, -43.2, -42.2, -238 + o, 0, 14),
    screw(3.4, -193 + o, -12, 1, 28), screw(3.4, -193 + o, -12, -1, -61), screw(2.6, -60, t === "small" ? -4 : 6, 1, 74),
    screw(2.6, -60, -26, -1, 12), screw(2.6, -120, -26, -1, -37));
  return P.out();
}
