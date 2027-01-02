// ---------- Magpul M-LOK Hand Stop Kit: the hand stop (catalog fg-stop, model "hand-stop"; on the featured 5.56
// build) (2026-12-23). The base drew a 46 mm long, 25 mm deep hump with four ridges on a Picatinny rail section.
// Drawn now to the kit's product photos (MAG608, at Primary Arms and Aero Precision): a flat base plate with a
// counterbored screw, and at its front end a hooked fin about 23 mm deep that curls back toward the hand, its
// concave rear face cut with eight grooves that stop short of the sides, the fin narrowing toward the tip. It
// fastens to the M-LOK slot itself (one screw and T-nut), with no rail section under it. No logos or markings.
// Local frame as the base's: x forward, y down from the handguard's face, z across.
var GSX_HSK = {
  t: 3.2, w: 11.4, taper: 0.15, screwX: -12, ribs: 8, ribR: 0.55,
  // side outline (x, y, fillet r): the plate from x -19, the fin's front face, the tip, the concave rear face
  side: [[-19, 0, 1.2], [19, 0, 0.8], [20.4, 6.5, 6], [19.2, 14, 6], [15.8, 20.6, 3.5], [11.4, 23.4, 2.2],
         [7.0, 22.4, 1.2], [8.6, 17.5, 3], [7.4, 12.5, 4], [4.6, 8.2, 4], [0.6, 5.4, 4], [-4.6, 3.9, 4],
         [-9.5, 3.2, 2.5], [-19, 3.2, 1.2]]
};
function gsxHskHalf(y) { var A = GSX_HSK; return A.w - A.taper * Math.max(0, y - A.t); }
function gsxHsk() {
  var A = GSX_HSK, S = GSXS, hi = gsxRes(1) === 1, h = hi ? 0.3 : 0.38;
  var sideS = S.shape([S.fillet(A.side)], 0.2);
  var wf = function (x, y) { return gsxHskHalf(y); };
  var rf = function (x, y) { return 1.0 + 1.5 * gsxSm((y - 3) / 6); };
  var body = S.extrude(sideS, wf, rf);
  // grooves across the concave rear face: found on the surface itself (bisection along x at the groove's depth)
  var G = [];
  for (var i = 0; i < A.ribs; i++) {
    var y = 6.6 + i * 2.0, lo = -6, hi2 = 16;
    for (var k = 0; k < 30; k++) { var m = (lo + hi2) / 2; if (body.f(m, y, 0) > 0) lo = m; else hi2 = m; }
    G.push([(lo + hi2) / 2, y, gsxHskHalf(y) - 1.9]);
  }
  var R = A.ribR, grooves = {
    f: function (x, y, z) {
      var d = 1e9, az = Math.abs(z);
      for (var j = 0; j < G.length; j++) {
        var g = G[j], dx = x - g[0], dy = y - g[1], dz = Math.max(0, az - g[2]);
        var e = Math.sqrt(dx * dx + dy * dy + dz * dz) - R; if (e < d) d = e;
      }
      return d;
    },
    b: [-8, 4, -A.w, 12, 23, A.w]
  };
  var sx = A.screwX;
  var solid = S.sub(body, 0.3, grooves, S.cyl("y", 1.8, 5, sx, 0, 3.4, 0.25), S.cyl("y", -1, 5, sx, 0, 2.2, 0));
  var bb = solid.b, bounds = [bb[0], -4 * h, bb[2], bb[3], bb[4], bb[5]];
  var Pt = gsxPart().sdf("furniture", solid, h, { lip: 1.0, bounds: bounds, iters: 0 });
  // the screw's head down in the counterbore with its hex socket, and the T-nut inside the slot
  Pt.kit("black", de(2.8, 1.9, 2.85, sx, 0, 24));
  Pt.kit("steel", de(1.35, 2.84, 2.9, sx, 0, 6),
    z(sx - 2.9, sx + 2.9, -1.45, 0.25, -3.6, 3.6, 0.6, 2), z(sx - 3.2, sx + 3.2, -4.4, -1.4, -7.4, 7.4, 1.1, 3));
  return { geo: Pt.out(), span: [-19, 20.4] };
}
