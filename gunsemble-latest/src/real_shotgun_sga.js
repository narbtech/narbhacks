// Gunsemble realism: the Magpul SGA stock (MAG490, for the Mossberg 500/590/590A1 and the Maverick 88), drawn after
// Magpul's own product photos (magpul.com, MAG490-BLK: a straight right-side photo of a 590 wearing it, a three-quarter
// view of the butt and a close-up of the grip). Shape only, no markings: never draw the Magpul logo on the butt, the
// "SGA" lettering or the logo on the pad.
// Scale 1.18 px/mm, from the receiver's port (85 px for 72 mm, as on the 590A1 and the Maverick) and the butt's height
// (149 px; Magpul: a 1.5 x 5.0 in pad). Model x = (px - 590) / 1.18 (0 at the receiver's front), y = (534.25 - py) / 1.18
// (0 at the bore, the barrel's centre). The photo shows it without spacers: 12.3 in from the trigger, the shortest of
// Magpul's 12.3 to 14.3 in, as the featured Maverick build describes it ("a shorter stock").
// Used on the Maverick 88 (gsxMvPost in real_shotgun_mav.js) with the Maverick's own receiver: the stock's front face is
// the Maverick's seam, where its top stands 3 mm higher than the 590's in Magpul's photo; the rest is the photo's.
var GSX_SGA = {
  // side outline [x, y, fillet], traced (cv2 contour, 0.8 px tolerance) and smoothed: the seam's top, the grip's back
  // down to the thumb notch, the comb's nose and its straight top (5.2 degrees), the heel, the pad's leaning face, the
  // toe, the flat bottom of the butt, the step up, the belly rising to the grip, the grip's bottom with its small hook,
  // the grip's front (54 degrees) and the front under the receiver
  body: [[-201.8, -2.2, 0], [-217.8, -13.3, 3], [-253.4, -47.2, 4], [-261.4, -50.6, 6], [-266.5, -48.5, 3], [-279.5, -30.5, 4],
    [-288, -25.0, 6], [-400, -33.8, 90], [-460, -40.6, 6], [-471.5, -42.5, 5], [-473, -62, 30], [-469.5, -95, 60], [-463.5, -140, 20],
    [-457.5, -164.0, 7], [-430, -163.5, 30], [-392, -154, 8], [-379, -139.5, 8], [-362, -135, 40], [-300, -118, 60], [-258, -105.5, 6],
    [-236, -111, 3], [-230.2, -106, 2.5], [-229.5, -97, 4], [-201.5, -58.3, 6], [-197, -49.0, 3], [-191.6, -45.6, 0]],
  // half widths: the butt 37 mm (Magpul: 1.5 in at the pad), the grip 30 mm, the collar round the receiver's end 37.2 mm
  w: { butt: 18.5, pad: 19.05, grip: 15, collar: 18.6 },
  comb: { x: -288, y: -25.0, k: 0.0914, seam: 22, x0: -437, x1: -300 },   // the comb's top line and the riser's seam below it
  j1: [[-454, -45], [-443.5, -160]],    // the pad's joint, 17 mm in front of its face
  j2: [[-441, -45], [-430.5, -160]],    // the edge of the butt's flange, 13 mm further on
  band: [[-208.6, -7.0], [-198.6, -46.5]],   // the collar's edge behind the seam
  // the grip's textured panel (a recess with a rim round it): its back at the notch, its long edges along the grip
  panel: [[-259, -89, 3], [-259, -61, 3], [-254, -56, 4], [-216, -22, 3], [-211, -24, 3], [-232, -86, 3], [-236, -90, 3]],
  // the integral 1.25 in sling loop on each side: two pockets 22 x 36 mm either side of a 9.5 mm bar, tilted with the butt
  loop: { c: [-380, -89.6], a: 6, hu: 27, hv: 18.2, bar: 4.75, deep: 8, barT: 4.5, r: 2 },
  qd: [-334, -78.8, 6.4],                 // the QD socket (Magpul: rear QD swivel compatibility)
  screws: [[-419.7, -92.5], [-403.9, -138]],
  rib: { pitch: 2.1, top: -52, bot: -152 }   // the pad's face: fine ribs across it (about 2.1 mm apart in the photo)
};

function gsxSgaW(x, y) {
  var W = GSX_SGA.w, C = GSX_SGA.comb;
  var w = W.butt + (W.pad - W.butt) * gsxSm((-440 - x) / 20);
  w += (W.grip - w) * gsxSm((x + 300) / 35);
  w += (W.collar - w) * gsxSm((x + 222) / 14);
  if (x < -280) {   // the comb's sides lean in toward its top
    var top = C.y - C.k * (C.x - x), d = y - (top - C.seam);
    if (d > 0) w -= 3.5 * Math.min(1, d / C.seam);   // linear from the riser's seam: the crease the photo shows there
  }
  return w;
}
// the half-space in front of the line A-B (or, with back, behind it), off mm away from it
function gsxSgaCut(A, B, off, back) {
  var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
  if (nx > 0) { nx = -nx; ny = -ny; }
  var c = nx * A[0] + ny * A[1];
  return back ? GSXS.plane(-nx, -ny, 0, -(c + off)) : GSXS.plane(nx, ny, 0, c - off);
}
// a groove hw either side of the segment A-B and dep deep, following the solid's surface wherever the segment runs
function gsxSgaGroove(solid, A, B, hw, dep) {
  var dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy;
  return { f: function (x, y, z) {
      var t = ((x - A[0]) * dx + (y - A[1]) * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var ex = x - A[0] - t * dx, ey = y - A[1] - t * dy;
      return Math.max(Math.sqrt(ex * ex + ey * ey) - hw, -solid.f(x, y, z) - dep);
    }, b: [Math.min(A[0], B[0]) - hw - 1, Math.min(A[1], B[1]) - hw - 1, -25, Math.max(A[0], B[0]) + hw + 1, Math.max(A[1], B[1]) + hw + 1, 25] };
}
function gsxSgaStock() {
  var S = GSXS, K = GSX_SGA, C = K.comb;
  var shape = gsxShape(K.body, 0, 0.3);
  var full = S.extrude(shape, gsxSgaW, function (x, y) { return Math.min(6.5, 0.45 * gsxSgaW(x, y)); });
  var body = S.inter(full, gsxSgaCut(K.j1[0], K.j1[1], 0.2, false), 0);
  // the sling loop: two pockets and the tunnel under the bar between them, on both sides
  var Lp = K.loop, la = Lp.a * Math.PI / 180, ca = Math.cos(la), sa = Math.sin(la);
  var loop = { f: function (x, y, z) {
      var px = x - Lp.c[0], py = y - Lp.c[1], u = px * ca + py * sa, v = -px * sa + py * ca, w = gsxSgaW(x, y), az = Math.abs(z);
      var qx = Math.abs(u) - Lp.hu + Lp.r, qy = Math.abs(v) - Lp.hv + Lp.r;
      var box = Math.min(Math.max(qx, qy), 0) + Math.sqrt(Math.max(qx, 0) * Math.max(qx, 0) + Math.max(qy, 0) * Math.max(qy, 0)) - Lp.r;
      var cut = Math.max(box, w - Lp.deep - az);
      var bar = Math.max(Math.abs(u) - Lp.bar, w - Lp.barT - az);
      return Math.max(cut, -bar);
    }, b: [Lp.c[0] - Lp.hu - 5, Lp.c[1] - Lp.hv - 5, -25, Lp.c[0] + Lp.hu + 5, Lp.c[1] + Lp.hv + 5, 25] };
  var q = K.qd;
  var qdCut = { f: function (x, y, z) {
      var r = Math.sqrt((x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1])), w = gsxSgaW(x, y), az = Math.abs(z);
      return Math.min(Math.max(r - q[2], w - 1.4 - az), Math.max(r - 4.6, w - 10 - az));
    }, b: [q[0] - q[2] - 1, q[1] - q[2] - 1, -25, q[0] + q[2] + 1, q[1] + q[2] + 1, 25] };
  var bores = K.screws.map(function (s) {
    return { f: function (x, y, z) { var r = Math.sqrt((x - s[0]) * (x - s[0]) + (y - s[1]) * (y - s[1])); return Math.max(r - 2.9, gsxSgaW(x, y) - 2.6 - Math.abs(z)); },
      b: [s[0] - 4, s[1] - 4, -25, s[0] + 4, s[1] + 4, 25] };
  });
  // the grip's panel, sunk 0.6 mm inside its rim
  var pan = gsxShape(K.panel, 0, 0.3);
  var panel = { f: function (x, y, z) { return Math.max(pan.d(x, y) + 1.0, -full.f(x, y, z) - 0.6); }, b: [-262, -93, -25, -207, -18, 25] };
  var cuts = [loop, qdCut, panel,
    gsxSgaGroove(full, K.j2[0], K.j2[1], 0.75, 0.5), gsxSgaGroove(full, K.band[0], K.band[1], 0.75, 0.5)].concat(bores);   // 1 mm grooves came out dotted at this mesh size
  var stock = S.sub.apply(null, [body, 0.3].concat(cuts));
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) > 0.45 && pan.d(x, y) < -1.3) return [7, 0, 3.4, Math.min(1, (-1.3 - pan.d(x, y)) / 1.5)];   // Magpul's stone texture
    return null;
  };
  // steel: the QD socket's insert and the two socket-head screws (both sides)
  var steel = [];
  [1, -1].forEach(function (sg) {
    var wq = gsxSgaW(q[0], q[1]);
    steel.push(S.sub(S.cyl("z", sg > 0 ? wq - 9 : -wq + 1.2, sg > 0 ? wq - 1.2 : -wq + 9, q[0], q[1], 6.2, 0.3), 0, S.cyl("z", -30, 30, q[0], q[1], 4.6, 0)));
    K.screws.forEach(function (s) {
      var ws = gsxSgaW(s[0], s[1]);
      steel.push(S.sub(S.cyl("z", sg > 0 ? ws - 4.5 : -ws + 1.0, sg > 0 ? ws - 1.0 : -ws + 4.5, s[0], s[1], 2.45, 0.35), 0,
        S.cyl("z", sg > 0 ? ws - 2.2 : -ws - 1, sg > 0 ? ws + 1 : -ws + 2.2, s[0], s[1], 1.25, 0)));
    });
  });
  // the pad: the same solid behind its joint, rubber, with fine ribs across its face (a texture) and the hole for
  // the screwdriver that reaches the stock bolt
  var R0 = [-473, -62], R1 = [-463.5, -140], rdx = R1[0] - R0[0], rdy = R1[1] - R0[1], rL = Math.sqrt(rdx * rdx + rdy * rdy);
  var rnx = rdy / rL, rny = -rdx / rL; if (rnx > 0) { rnx = -rnx; rny = -rny; }
  var rc = rnx * R0[0] + rny * R0[1];
  var hole = { f: function (x, y, z) {
      var dy = y + 72.5, d = rnx * x + rny * y - rc;   // the face's normal runs back; the hole goes 14 mm in along it
      var r = Math.sqrt(dy * dy + z * z);
      return Math.max(r - 4.2, -14 - d);
    }, b: [-480, -78, -6, -455, -67, 6] };
  var pad = S.sub(S.inter(full, gsxSgaCut(K.j1[0], K.j1[1], 0.2, true), 0), 0.3, hole);
  var rib = K.rib;
  var ptex = function (x, y, z, nx, ny, nz) {
    if (nx * rnx + ny * rny < 0.8 || Math.abs(z) > 15.5 || y > rib.top || y < rib.bot) return null;
    return [3, 0, rib.pitch, Math.min(1, (15.5 - Math.abs(z)) / 2, (rib.top - y) / 2, (y - rib.bot) / 2)];   // angle 0 in x-y: ridges along y = const
  };
  var out = gsxPart().sdf("furniture", stock, 0.55, { lip: 1.0, tex: tex }).sdf("steel", S.union.apply(null, steel), 0.2, { lip: 1.0 }).out();
  var po = gsxPart().sdf("rubber", pad, 0.45, { lip: 1.0, tex: ptex }).out();
  return { stock: gsxM5Out(out, true), pad: gsxM5Out(po, true) };
}
