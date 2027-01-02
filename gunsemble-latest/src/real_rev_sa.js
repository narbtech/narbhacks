// Gunsemble realism pass (2026-12-23), single-action revolvers. Measured on Ruger's own side photo of the New Model
// Super Blackhawk 0802 (the image on ruger.com's spec sheet: 7.5-inch barrel, 13.38 in = 340 mm overall, so 0.88 mm a
// pixel), in the base layout's frame: bore axis y = 0, cylinder rear face x = 0, muzzle at 232.7. The base grip frame
// was half the real size and stood upright (the rear of the butt 54 mm behind the cylinder; the photo has 108, and
// a Colt SAA of the same barrel length about 98), the trigger guard hung 20 mm too high with the trigger at its
// front (a single-action trigger sits at the back of the guard), the frame ended in a flat chamfer where the real one
// has the round recoil shield, and the Super Blackhawk's factory hammer was a tall Colt-pattern spur that stood
// 20 mm above Ruger's low, wide one. Shapes only; no markings.
var GSX_SA = {
  cur: null, pol: null, ham: null,           // per-build variants handed over by the assembly's call sites
  strapX0: -14.2,                            // the top strap runs back to the frame's rear face
  // panel limits read on the photo: the wood's top edge runs level at y -42.3, its front edge stands at x -28
  panelTop: -42.3, panelFront: -28,
  // trigger guard centre lines (x, y, corner radius on the centre line); the bow is 3.5 mm thick and 9.2 mm wide.
  // Dragoon (Super Blackhawk): straight rear bar, a tight corner, the bottom rising 7 degrees to a round front.
  guardSq: [[-15.7, -54], [-15.7, -80.2, 2.2], [18.2, -75.8, 6.5], [18.2, -50]],
  // round-backed guard of the Colt-pattern frames, same opening
  guardRd: [[-15.4, -54], [-15.4, -80, 11], [18.2, -75.8, 8], [18.2, -50]],
  // recoil shield behind the cylinder: a dome on the cylinder axis, its rear 20.4 mm behind the cylinder (the black
  // ball in the photo, x -20.4 at the axis), profile [x, radius]
  dome: [[-1, 0, 0], [-1, 19.6, 0.5], [-5, 18.7, 8], [-10, 15.6, 10], [-15, 10.6, 8], [-18.6, 5.4, 6], [-20.4, 0, 0]],
  // grip frame outlines (x, y, fillet r): the hump behind the hammer, the backstrap raking back about 25 degrees,
  // the butt (56 mm long on the plow handle), the front strap's finger curve and its joint with the guard's rear bar.
  // The first and last points sit inside the frame.
  plow: [[-14, -40, 0], [-16.8, -26, 2], [-21, -22.6, 3], [-27, -22.2, 4], [-31.5, -25.4, 6], [-35.4, -31, 7], [-39, -34.6, 7],
    [-49, -36.6, 10], [-57, -39, 10], [-66.5, -44, 12], [-74.5, -52, 16], [-82.4, -62.5, 24], [-90.3, -80.5, 40], [-99, -101.5, 30],
    [-105.4, -114, 12], [-108, -120.4, 3], [-106.2, -123.3, 2], [-55, -123.3, 2.5], [-51.6, -121.4, 3], [-50.6, -118, 8],
    [-53.4, -101, 40], [-52.8, -84.5, 20], [-50.6, -77.2, 8], [-46.8, -71.6, 6], [-41, -66.8, 5], [-33.5, -64.4, 3],
    [-25.8, -62.4, 1.4], [-21.5, -64.4, 5], [-17.2, -67.5, 1], [-16.2, -66, 0], [-16.2, -50, 0]],
  // bird's head: the same top, a shorter butt whose backstrap rolls forward into a rounded head
  birdshead: [[-14, -40, 0], [-16.8, -26, 2], [-21, -22.6, 3], [-27, -22.2, 4], [-31.5, -25.4, 6], [-35.4, -31, 7], [-39, -34.6, 7],
    [-49, -36.6, 10], [-57, -39, 10], [-66.5, -44, 12], [-74.5, -52, 16], [-81, -62, 22], [-85.5, -76, 22], [-86, -88, 12],
    [-82, -98, 8], [-73, -104.5, 8], [-62, -105, 6], [-54, -100.5, 8], [-50.6, -92, 14], [-50.6, -80, 14], [-48, -74, 8],
    [-46.8, -71.6, 6], [-41, -66.8, 5], [-33.5, -64.4, 3], [-25.8, -62.4, 1.4], [-21.5, -64.4, 5], [-17.2, -67.5, 1],
    [-16.2, -66, 0], [-16.2, -50, 0]]
};
// cylinder frame outline: the base one in front of the cylinder; under it the frame now sweeps down to the guard
// (photo: 56.6,-34 / 54,-39.6 / 48.7,-42.3 / 37.2,-44.9 / 21.4,-50.2), the opening's top runs from -52 at the front to
// -57 at the rear bar, and the rear stands at -14.2 under the top strap (the recoil shield dome bulges behind it)
function gsxSaFrameOutline() {
  return [[52, I1, 2], [H2, I1, 1], [H2, -18, 3], [57, -31, 7], [53.5, -40.5, 9], [37, -45.2, 16], [22.5, -50, 4], [16.6, -51.8, 2.5],
    [2, -53, 8], [-9, -55.6, 5], [-14, -57, 1.2], [-17.6, -57.2, 1], [-17.6, -40, 3], [-16, -30, 3], [-17, -20, 4], [-16.5, -6, 4],
    [-15, 3, 3], [GSX_SA.strapX0, I1, 0.6]];
}
// open polyline through corners [x, y, r]: each inner corner becomes an arc of radius r (n segments)
function gsxSaPath(C, n) {
  var out = [[C[0][0], C[0][1]]];
  for (var i = 1; i < C.length - 1; i++) {
    var p = C[i - 1], c = C[i], q2 = C[i + 1], r = c[2] || 0;
    var ax = p[0] - c[0], ay = p[1] - c[1], la = Math.hypot(ax, ay), bx = q2[0] - c[0], by = q2[1] - c[1], lb = Math.hypot(bx, by);
    ax /= la; ay /= la; bx /= lb; by /= lb;
    var half = Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by))) / 2;
    if (r <= 0 || half < 1e-3 || half > Math.PI / 2 - 1e-3) { out.push([c[0], c[1]]); continue; }
    var t = r / Math.tan(half), mx = ax + bx, my = ay + by, lm = Math.hypot(mx, my), d = r / Math.sin(half);
    var cx = c[0] + mx / lm * d, cy = c[1] + my / lm * d;
    var a0 = Math.atan2(c[1] + ay * t - cy, c[0] + ax * t - cx), a1 = Math.atan2(c[1] + by * t - cy, c[0] + bx * t - cx), da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    for (var k = 0; k <= n; k++) { var a = a0 + da * k / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  }
  out.push([C[C.length - 1][0], C[C.length - 1][1]]);
  return out;
}

// inside distance of shape S (0 outside) on a grid of cs mm over its box, box-blurred three times each way with
// radius rad: a smooth stand-in for the distance, which has creases along the shape's medial lines
function gsxSaSoftDist(S, cs, rad) {
  var b = S.b, x0 = b[0], y0 = b[1], nx = Math.ceil((b[2] - b[0]) / cs) + 1, ny = Math.ceil((b[3] - b[1]) / cs) + 1;
  var A = new Float32Array(nx * ny), T = new Float32Array(nx * ny), R = Math.max(1, Math.round(rad / cs)), i, j, k, s2, c;
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) A[j * nx + i] = Math.max(0, -S.d(x0 + i * cs, y0 + j * cs));
  for (var pass = 0; pass < 3; pass++) {
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { s2 = 0; c = 0; for (k = -R; k <= R; k++) { if (i + k < 0 || i + k >= nx) continue; s2 += A[j * nx + i + k]; c++; } T[j * nx + i] = s2 / c; }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { s2 = 0; c = 0; for (k = -R; k <= R; k++) { if (j + k < 0 || j + k >= ny) continue; s2 += T[(j + k) * nx + i]; c++; } A[j * nx + i] = s2 / c; }
  }
  return function (x, y) {
    var fx = (x - x0) / cs, fy = (y - y0) / cs;
    fx = fx < 0 ? 0 : fx > nx - 1.001 ? nx - 1.001 : fx; fy = fy < 0 ? 0 : fy > ny - 1.001 ? ny - 1.001 : fy;
    var ii = fx | 0, jj = fy | 0, u = fx - ii, v = fy - jj, o = jj * nx + ii;
    return (A[o] * (1 - u) + A[o + 1] * u) * (1 - v) + (A[o + nx] * (1 - u) + A[o + nx + 1] * u) * v;
  };
}

// ---------- frame: the cylinder frame as one filleted solid with the round recoil shield behind the cylinder, the
// grooved top strap back to the rear face, and the trigger guard bow (Dragoon square back on the Super Blackhawk)
function gsxRevSaFrameG(g) {
  var G = GSXS, hw = xr.HALF_W;
  var rf = function (x, y) {
    if (x > -2.5 && x < 43.5 && y > -34.5 && y < 8.5) return 0.8;
    if (x < -12) return 2.8;
    if (y < -44) return 1.8;
    if (x > 44 && y < -16) return 2.4;
    return 1.3;
  };
  var body = G.extrude(gsxShape(gsxSaFrameOutline(), 1, 0.25), hw, rf);
  var win = G.extrude(gsxShape([[-1.6, 7.5, 1.2], [42.5, 7.5, 1.2], [42.5, -33.5, 1.2], [-1.6, -33.5, 1.2]], 0, 0.25), 30, 0);
  var strap = gsxRevStrap(GSX_SA.strapX0, 60, hw);
  var guard = gsxStrapShape(gsxSaPath(g === "dragoon" ? GSX_SA.guardSq : GSX_SA.guardRd, 10), 1.75, 4.6, 1.2);
  var shield = G.revolveX(gsxShape(GSX_SA.dome, 1, 0.2), xr.CYL_Y, 0);
  var f = G.blend(1.2, body, strap, guard, shield);
  f = G.sub(f, 0.5, win);
  f = G.sub(f, 0.3,
    G.cyl("x", 41, H2 + 2, 0, 0, 8.2, 0), G.cyl("x", 41, H2 + 2, xr.CYL_Y, 0, 3.2, 0),
    G.box(-29, -3, -30, 9.4, -3.4, 3.4, 0.4),          // hammer slot
    G.box(-11.5, 0.5, -61, -40, -3.6, 3.6, 0.4),       // trigger slot, open into the guard
    G.box(3, 13, -44, -33.4, -2, 2, 0.3),              // cylinder stop
    G.box(-8.6, -1.2, -29.4, -1, 10.2, 30, 0.5));      // loading gate recess in the shield's right side
  var p = gsxPart().sdf("metal", f, 0.6, { lip: 1.2 });
  // screw heads on the left: cylinder stop and trigger pivots
  [[9, -41, 1.75], [-4, -46, 1.9]].forEach(function (s) {
    var zs = hw, head = Q(s[2], -zs - 0.42, -zs + 0.4, s[0], s[1], 20);
    p.kit("metal", Qe(head, X(s[0] - 0.28, s[0] + 0.28, s[1] - s[2] - 0.4, s[1] + s[2] + 0.4, -zs - 0.8, -zs - 0.12)));
  });
  return p.kit("steel", Q(1.6, -10.4, 10.4, 60, -20.5, 12)).out();
}

// ---------- grip frame and panels: the strap frame as a rounded solid (round backstrap, 7.2 mm a side, narrowing
// where it meets the guard), and the two wood panels domed from 9 mm off the centre plane at their edges to 12.8 in
// the middle, cut 1.4 mm inside the frame's outline, level at the top and square at the front like the photo's
function gsxRevSaGrip2(t) {
  var pts = GSX_SA[t];
  if (!pts) return null;
  var G = GSXS, S = gsxShape(pts, 1, 0.3);
  var wf = function (x, y) { return 7.2 - 2.4 * gsxSs(-27, -19, x) * gsxSs(-56, -62, y); };
  var rf = function (x, y) { return 4.2 - 2.2 * gsxSs(-27, -21, x) * gsxSs(-56, -60, y); };
  var frame = G.sub(G.extrude(S, wf, rf), 0.4, G.box(-28, -10, -28.5, 4, -3.6, 3.6, 0.3));
  var P = gsxInset(N(pts, 1), 1.4, 8);
  P = gsxClipHalf(P, 0, GSX_SA.panelTop, -1, GSX_SA.panelTop, 1);
  P = gsxClipHalf(P, GSX_SA.panelFront, 0, GSX_SA.panelFront, -1, -1);
  if (P.length < 4) return null;
  var Sp = gsxShape(P.map(function (q2) { return [q2[0], q2[1], 0]; }), 0, 0.3);
  var ub = gsxSaSoftDist(Sp, 1, 4.5);
  var pw = function (x, y) { return 9 + 3.8 * gsxSm(ub(x, y) / 12); };
  var panels = G.inter(G.extrude(Sp, pw, 2), { f: function (x, y, z) { return 6.8 - Math.abs(z); }, b: [-300, -300, -40, 300, 300, 40] }, 0.3);
  var p = gsxPart().sdf("metal", frame, 0.55, { lip: 1.2 }).sdf("grips", panels, 0.42, { lip: 1.0 });
  // the grip frame's screw above the panels (photo: x -21, y -38), both sides
  [-1, 1].forEach(function (sd) {
    var z0 = sd * 7.2, head = Q(2.1, Math.min(z0 - sd * 0.5, z0 + sd * 0.35), Math.max(z0 - sd * 0.5, z0 + sd * 0.35), -21, -37.8, 20);
    p.kit("metal", Qe(head, X(-21.25, -20.75, -40.3, -35.3, sd > 0 ? z0 + 0.05 : z0 - 0.6, sd > 0 ? z0 + 0.6 : z0 - 0.05)));
  });
  return p.out();
}

// ---------- single-action trigger at the back of the guard (photo: a 3 mm blade from x -5 at y -60 curving forward
// to its tip at 3.5, -73.5), 6 mm wide, its top hidden in the frame's slot; polished on the Super Blackhawk
function gsxRevSaTrigger(pol) {
  var P = [[-7.6, -44, 0], [-5.0, -56, 6], [-4.3, -60.6, 10], [-3.3, -63.4, 10], [-1.6, -66, 10], [0.3, -68.7, 10], [2.6, -71.3, 6],
    [3.9, -73.2, 1.1], [3.0, -75.0, 0.9], [0.4, -74.2, 5], [-1.0, -72, 10], [-3.2, -68.7, 10], [-5.1, -66, 10], [-6.0, -63.4, 10],
    [-6.9, -60.6, 6], [-8.6, -57.5, 3], [-10.6, -44, 0]];
  var s = GSXS.extrude(gsxShape(P, 0, 0.18), 3.0, function (x, y) { return y > -52 ? 0.5 : 1.2; });
  return gsxPart().sdf(pol ? "steelBright" : "steel", s, 0.35, { lip: 1.0 }).out();
}

// ---------- Super Blackhawk hammer, at rest (photo): a low spur whose serrated top dishes from 5.3 mm over the bore
// at the tip down to 1.8 mm and rises again to the frame's rear face, with its hooked tip 44 mm behind the cylinder;
// the spur widens to 12 mm. Polished bright like Ruger's own picture.
function gsxRevSaHammerSbh() {
  var P = [[-4, 9.0, 0.6], [-4, -6, 1], [-8, -20, 3], [-14, -27.5, 4], [-23.5, -26.5, 3], [-26.8, -20, 3], [-26.9, -12, 3],
    [-27.6, -9.0, 2.5], [-30, -7.2, 2], [-32.6, -5, 2.5], [-35, -2, 3], [-37, 0.2, 3], [-40, 1.6, 3], [-43.6, 1.9, 1.2],
    [-44.6, 3.2, 1.2], [-43.6, 4.9, 1.2], [-41, 5.5, 4], [-36, 5.4, 6], [-33, 4.4, 6], [-29.5, 2.7, 8], [-26.2, 1.9, 8],
    [-23, 2.5, 8], [-20.5, 3.7, 4], [-18.4, 5.6, 3], [-16.6, 7.2, 2], [-14, 8.6, 2], [-8, 10.4, 1.5]];
  var wf = function (x, y) { return 3.2 + 2.8 * gsxSs(-27, -33, x) * gsxSs(-9, -4, y); };
  var rf = function (x, y) { return x < -26 && y > -6 ? 1.3 : 0.6; };
  var s = GSXS.extrude(gsxShape(P, 0, 0.2), wf, rf);
  // serrations across the spur's top, grooves running side to side
  var tex = function (x, y, z, nx, ny, nz) { return ny > 0.45 && x < -27 && x > -43.5 ? [3, 20 + Math.PI / 2, 0.95] : null; };
  return gsxPart().sdf("steelBright", s, 0.35, { lip: 1.0, tex: tex })
    .kit("steelBright", Q(2.4, -3.6, 3.6, -14, -14, 16))
    .out();
}
