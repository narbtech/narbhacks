// ---------- bolt action: receiver and bolt handle as machined solids (2026-12-23) ----------
// Shape only, no markings. The receiver keeps the base's round tube, port, magazine well and the notch the bolt
// handle drops into, but the port and the notch get round corners and a machined chamfer that follows the round
// outside, and the ends are broken round. The handle stem tapers from the root to the knob (5.6 to 3.9 mm) and
// grows out of a rounded root with a fillet, instead of a constant-thickness tube on a block.
function gsxBoltRcv() {
  var S = GSXS, X0 = co.RX0, R = co.RR;
  var dep = function (y, z) { return R - Math.sqrt(y * y + z * z); };
  var tube = S.sub(S.cyl("x", X0, 0, 0, 0, R, 1.2), 0, S.cyl("x", X0 - 1, 1, 0, 0, 9.4, 0));
  var pr = gsxShape([[-128, -7, 6], [-50, -7, 6], [-50, 26, 6], [-128, 26, 6]], 0, 0.25);
  var port = { f: function (x, y, z) { return Math.max(pr.d(x, y) - Math.max(0, 0.8 - dep(y, z)), 6 - z); }, b: [-131, -10, 6, -47, 27, R + 1] };
  var nt = gsxShape([[X0 - 6, -8, 0], [-199, -8, 3], [-199, 8, 3], [X0 - 6, 8, 0]], 0, 0.25);
  var notch = { f: function (x, y, z) { return Math.max(nt.d(x, y) - Math.max(0, 0.6 - dep(y, z)), 8 - z); }, b: [X0 - 7, -9, 8, -197, 9, R + 1] };
  var rcv = S.sub(tube, 0.4, port, notch, S.box(-112, -40, -26, -8.5, -11, 11, 0));
  return gsxPart().sdf("metal", rcv, 0.5, { lip: 1.0 })
    .kit("metal", [z(-243, X0 + 6, -18.4, -13, -7.5, 7.5, 2.5), z(-200, -184, -19.5, -15, -5, 5, 1.5)]).out();
}
function gsxBoltHandle(t) {
  t = t || "metal";
  // the stem follows the base's curve, in 18 short tapered pieces so it thins evenly without beads at the joints
  var S = GSXS, curve = new pt.CatmullRomCurve3(rV.map(function (p) { return new pt.Vector3(p[0], p[1], p[2]); }));
  var n = 18, pts = curve.getPoints(n), r0 = 5.6, r1 = 3.9, seg = [], bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (var i = 0; i < n; i++) {
    var a = pts[i], b = pts[i + 1], ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    seg.push([a.x, a.y, a.z, ux, uy, uz, ux * ux + uy * uy + uz * uz || 1e-9, r0 + (r1 - r0) * i / n, (r1 - r0) / n]);
    bb = [Math.min(bb[0], a.x, b.x), Math.min(bb[1], a.y, b.y), Math.min(bb[2], a.z, b.z), Math.max(bb[3], a.x, b.x), Math.max(bb[4], a.y, b.y), Math.max(bb[5], a.z, b.z)];
  }
  // one field for the whole stem (nearest piece wins), so its normals stay smooth across the joints
  var stem = { f: function (x, y, z) {
      var best = 1e9;
      for (var k = 0; k < seg.length; k++) {
        var g = seg[k], px = x - g[0], py = y - g[1], pz = z - g[2];
        var h = Math.min(1, Math.max(0, (px * g[3] + py * g[4] + pz * g[5]) / g[6]));
        var dx = px - g[3] * h, dy = py - g[4] * h, dz = pz - g[5] * h, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - (g[7] + g[8] * h);
        if (d < best) best = d;
      }
      return best; },
    b: [bb[0] - r0, bb[1] - r0, bb[2] - r0, bb[3] + r0, bb[4] + r0, bb[5] + r0] };
  var h = S.blend(2.2, S.box(-213, -199, -6.5, 6.5, 5.5, 13.5, 3), stem);
  return gsxPart().sdf(t, h, 0.4, {}).out();
}
