// Photoreal pass, revolver (2026-12-13): the double-action revolver laid out to a real one's measurements instead
// of the base app's sketch (slab barrel, box frame, a guard half the real size, a grip raked 32 degrees).
// Reference: a stainless 4 inch medium-large frame revolver, right side (public-domain U.S. ATF photo), measured at
// 2.84 px/mm with the cylinder axis as the datum. Model millimetres: x 0 at the cylinder's rear face, +x to the
// muzzle, y 0 on the bore line, cylinder axis at xr.CYL_Y, +z = the right side. No maker's drawings were used.
var GSX_RV = {
  FX: 59.6,                                        // frame front face (xr.NOSE_X is patched to the same value)
  WX0: -1.7, WX1: 44.5, WY0: -33.15, WY1: 7.15,    // cylinder window
  CROWN: 14,                                       // top of the top strap; its side edge is 3 mm lower
  LUGX: 55, LUGT: -31.5, LUGB: -46.6,              // lower front lug that carries the yoke
  GW: 4.6,                                         // trigger guard half width
  SW: 6.8,                                         // grip frame half width
  HAM: [-18.5, -24.5],                             // hammer pivot
  TRG: [6.2, -41.5],                               // trigger pivot
  BR: 9.5                                          // barrel radius at the frame
};
function gsxSmax(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
// how far a point is into the grip frame (mm behind the line from the hump's front to the guard's rear root)
function gsxRevGripS(x, y) { return (x + 40) * -0.844 + (y + 20) * -0.537; }

// side-view outline of the frame, clockwise from the top front corner
function gsxRevOutline(enc) {
  var R = GSX_RV, o = [[R.FX, R.CROWN, 1.3], [R.FX, -9.6, 0.4], [R.WX1, -9.6, 0.5], [R.WX1, R.WY1, 1], [R.WX0, R.WY1, 1.2], [R.WX0, R.WY0, 1.2],
    [R.WX1, R.WY0, 0.3], [R.WX1, R.LUGT, 0.3], [R.LUGX, R.LUGT, 0.6], [R.LUGX, R.LUGB, 1.6],
    [50.4, -46.9, 30], [44.6, -47.4, 30], [40.4, -48.6, 20], [36.8, -50.1, 12], [34.5, -52.3, 8], [33.7, -56.5, 20],
    // trigger guard, outside
    [33.9, -60, 30], [33.6, -63.5, 30], [32.5, -66.6, 30], [30.4, -69.8, 30], [26.8, -73, 30], [22.5, -75.5, 40], [18.2, -77.1, 40],
    [12.5, -78.6, 40], [6.8, -79.4, 40], [1.1, -79.6, 40], [-3.2, -78.7, 30], [-7.5, -76.6, 30], [-10.4, -73.7, 30], [-12.1, -70.1, 30],
    [-13, -64.4, 30], [-13.1, -59.4, 2.2],
    // the hollow behind the guard, then the front strap down to the toe and the butt
    [-20, -58.2, 14], [-29, -58.6, 10], [-34.2, -60.6, 6], [-36.6, -64.5, 8], [-47.9, -99.2, 4.5],
    [-73.6, -107.8, 8.5],
    // back strap up to the hump
    [-72.3, -93, 60], [-70, -80, 60], [-67.4, -68, 60], [-64.5, -55, 60], [-61.7, -42.7, 60], [-60.6, -37, 60], [-58.8, -28.7, 40], [-57.8, -23.8, 20],
    [-57.3, -20, 1.9]];
  if (enc) o.push([-52, -17.2, 30], [-46.5, -11.5, 30], [-41, -4.5, 30], [-35, 2.5, 30], [-28, 8.4, 30], [-20, 12.2, 30], [-12, 13.8, 30]);
  else o.push([-55.3, -19.3, 20], [-50.3, -18.8, 40], [-44.1, -18.3, 40], [-38.4, -17.5, 40], [-33.4, -15.9, 30], [-28.4, -13.8, 30], [-24.1, -10.9, 30],
    [-20.3, -7.5, 30], [-17.5, -3.8, 30], [-15.3, 0.6, 30], [-13.4, 5, 30], [-11.7, 9, 6], [-10.4, 11.6, 2], [-7.2, R.CROWN, 2.5]);
  return o;
}
function gsxRevGuardHole() {
  return [[-11.3, -58.7, 20], [-11.3, -64.4, 30], [-10.4, -69.6, 30], [-8.7, -72.9, 30], [-6.2, -75.3, 30], [-2.6, -77, 30], [1.1, -77.8, 40], [6.8, -77.6, 40],
    [12.3, -76.8, 40], [17.6, -75.4, 40], [21.6, -73.9, 40], [25.6, -71.6, 30], [28.8, -68.7, 30], [30.6, -65.9, 30], [31.5, -63.3, 30], [31.7, -60, 30],
    [31.6, -54.4, 20], [30.4, -50.9, 12], [27.5, -48, 10], [23.9, -46.3, 12], [19.6, -45.7, 30], [14.6, -45.9, 40], [3.2, -46.3, 40], [-1.8, -46.7, 20],
    [-6.1, -48, 10], [-9.6, -50.1, 6], [-11, -53.5, 8]];
}
// the opening in the grip frame that the mainspring runs through
function gsxRevGripHole() {
  return [[-40.6, -62.5, 3], [-51.6, -95.4, 3], [-68.6, -101, 4], [-67.6, -92, 40], [-65.4, -80, 40], [-62.9, -68, 40], [-60, -55, 40], [-57.2, -42.7, 40],
    [-55, -33, 4], [-44.5, -31.5, 5]];
}
// recoil shield: the frame flares out behind the cylinder into a shallow dome as wide as the cylinder
function gsxRevShield() {
  var cy = xr.CYL_Y, RS = 43.7, cx = 35.8, x1 = GSX_RV.WX0, rd = 19.3;
  return { f: function (x, y, z) {
    var dy = y - cy, ds = Math.sqrt((x - cx) * (x - cx) + dy * dy + z * z) - RS, dc = Math.sqrt(dy * dy + z * z) - rd;
    return gsxSmax(gsxSmax(ds, dc, 1.6), x - x1, 1.1);
  }, b: [-9.6, cy - rd, -rd, x1, cy + rd, rd] };
}
// side plate outline (right side): it covers the lockwork, runs a tongue forward under the cylinder to the yoke
// screw and stops short of the grip
function gsxRevPlateOutline() {
  return [[22.4, -35.75], [26.05, -35.75, 3.6], [26.05, -43.05, 3.6], [-7.6, -43.05, 3], [-10.3, -47.4, 6], [-12.1, -53.3, 2.6], [-17.2, -54.5, 3],
    [-30, -50.4, 30], [-40.7, -45.6, 4.5], [-43.4, -36, 30], [-44.3, -22.6, 3.5], [-38.2, -21.1, 30], [-33, -19.5, 30], [-27.6, -17.2, 30],
    [-22, -13.6, 30], [-17.8, -9.9, 30], [-14.6, -5.6, 30], [-12.2, -0.9, 30], [-10.4, 3.6, 30], [-8.6, 6.6, 1.6], [-5.6, 5.6, 2], [-8.3, -2, 30],
    [-9.4, -11, 40], [-9, -19, 40], [-7.4, -25.5, 30], [-5.4, -30, 20], [-3.4, -35.75, 2]];
}
function gsxRevFrameSolid(enc) {
  var G = GSXS, R = GSX_RV, hw = xr.HALF_W, cy = xr.CYL_Y;
  var S = G.shape([G.fillet(gsxRevOutline(enc)), G.fillet(gsxRevGuardHole()), G.fillet(gsxRevGripHole())], 0.25);
  var gz = function (x, y) { return gsxSs(-47.8, -51.8, y) * gsxSs(-16, -13, x); };   // 1 in the guard's strap
  var wf = function (x, y) {
    var w = hw + (R.SW - hw) * gsxSs(13, 25, gsxRevGripS(x, y));
    return w + (R.GW - w) * gz(x, y);
  };
  var rf = function (x, y) {
    var top = 1.2 + 1.8 * gsxSs(8.5, 11.5, y) * gsxSs(R.FX - 1, R.FX - 7, x);          // round shoulders of the top strap
    var back = 1.2 + ((enc ? 3.4 : 2.2) - 1.2) * gsxSs(-27, -21, y);                   // the back behind the hammer
    var rr = back + (top - back) * gsxSs(-14, -9, x);
    rr += (1.7 - rr) * gsxSs(11, 15, gsxRevGripS(x, y));                               // straps of the grip frame
    rr += (1.6 - rr) * gz(x, y);
    return rr + (0.5 - rr) * gsxSs(-4.4, -2.6, x) * gsxSs(-36, -34, y) * gsxSs(9.6, 8, y);   // the window and the front face stay crisp
  };
  // the shield flares out of the frame's side through a generous hollow, but shares the breech face with it squarely
  var ext = G.extrude(S, wf, rf), sh = gsxRevShield();
  var body = { f: function (x, y, z) {
    var a = ext.f(x, y, z);
    if (x > R.WX0 + 4 || x < -14 || Math.abs(y - cy) > 24) return a;
    var b = sh.f(x, y, z), k = 3 * gsxSs(R.WX0 - 0.2, R.WX0 - 2.6, x);
    return k > 0.02 ? G.smin(a, b, k) : Math.min(a, b);
  }, b: [ext.b[0], ext.b[1], -19.6, ext.b[3], ext.b[4], 19.6] };
  var cuts = [G.cyl("x", R.WX1 - 0.2, R.FX + 2, 0, 0, 8.2, 0),                           // the barrel's thread
    G.box(-17.5, 51.5, R.CROWN - 0.8, R.CROWN + 3, -3, 3, 0.25),                       // groove the sight leaf lies in
    enc ? G.box(-40, -9.9, -30, 9.4, -3.45, 3.45, 0.4) : G.box(-47, -9.9, -30, 22, -3.45, 3.45, 0.3),   // hammer slot
    G.box(2.3, 15.8, -52, -36, -3.9, 3.9, 0.3),                                        // trigger slot
    G.box(3, 13, -44, -33, -2, 2, 0.3),                                                // cylinder stop
    G.cyl("x", -12, R.WX0 + 1, 0, 0, 1.1, 0),                                          // firing pin hole
    G.extrude(G.shape([G.fillet(gsxRevPlateOutline())], 0.2), 1.2, 0, hw - 1.4 + 1.2)]; // pocket the side plate sits in
  return G.sub.apply(null, [body, 0].concat(cuts));
}
function gsxRevFrame(enc) {
  var R = GSX_RV, hw = xr.HALF_W;
  return gsxPart().sdf("metal", gsxRevFrameSolid(enc), 0.5, { lip: 1.2 })
    .kit("steelBright", le(2.2, R.WX0 - 0.05, R.WX0 + 0.15, 0, 0, 16))               // firing pin bushing
    .out();
}
// side plate with its three screws (the rear one hides under most grips)
function gsxRevScrew(x, y, r, z, slot) {
  var head = gsxTurnZ([[z - 0.5, 0], [z - 0.5, r], [z + 0.12, r], [z + 0.3, r - 0.35], [z + 0.34, 0]], x, y, 32);
  return Qe(head, Ut(X(x - r - 0.3, x + r + 0.3, y - 0.24, y + 0.24, z - 0.1, z + 0.6), slot, [x, y, 0]));
}
function gsxRevSidePlate() {
  var G = GSXS, hw = xr.HALF_W;
  var o = gsxRevPlateOutline(), S = G.shape([G.fillet(o)], 0.2);
  var plate = G.extrude({ d: function (x, y) { return S.d(x, y) + 0.07; }, b: S.b }, 0.68, 0.14, hw - 0.69);
  return gsxPart().sdf("metal", plate, 0.42)
    .kit("steel", gsxRevScrew(22.4, -39.4, 2.4, hw, 25), gsxRevScrew(-13.2, -49.9, 1.7, hw, -40), gsxRevScrew(-39.2, -38.6, 1.9, hw, 70))
    .out();
}
// cylinder release (left side): a thumb latch that lies on the frame's flat behind the recoil shield. Its front
// is a thin flat held by a slotted nut; behind a short ramp the thumb pad stands proud and is checkered. The upper
// front corner is cut back so loaded rounds clear it. The extended one is a longer, thicker paddle with grooves,
// its top edge following the frame's hump. The push-button kind is a checkered button in a round seat.
function gsxRevRelease(t) {
  t = t ?? "std";
  var G = GSXS, hw = xr.HALF_W, ext = t === "ext";
  if (t === "button") {
    var bx = -14.4, by = xr.CYL_Y - 0.4;
    return gsxPart()
      .kit("metal", gsxMirror(gsxTurnZ([[hw - 0.4, 0], [hw - 0.4, 5.3], [hw + 0.3, 5.3], [hw + 0.5, 5.05], [hw + 0.5, 4.4], [hw + 0.12, 4.32], [hw + 0.12, 0]], bx, by, 36)))
      .kit("metal", gsxMirror(gsxTurnZ([[hw - 0.4, 0], [hw - 0.4, 4.12], [hw + 1.35, 4.12], [hw + 1.75, 3.7], [hw + 1.75, 0]], bx, by, 36)))
      .tex("metal", [2, 0, 0.85], Q(3.45, -(hw + 1.79), -(hw + 1.7), bx, by, 30))
      .out();
  }
  var o = ext ? [[-11.6, -10.6, 1.2], [-20, -10.9, 3], [-26.4, -14.6, 2.2], [-26.6, -20.6, 2.4], [-9.4, -20.3, 1.3], [-8.9, -17.2, 1]]
    : [[-11.8, -10.9, 1.2], [-22.4, -12.2, 2.2], [-22.7, -19.4, 2.4], [-9.5, -19.9, 1.2], [-9, -17, 1]];
  var S = G.shape([G.fillet(o)], 0.1);
  // thickness: the front flat, then the ramp up to the pad, which keeps rising a little to its rear end
  // (the ramp's bends must stay well over a cell in radius, or the mesher takes parts of them for sharp edges)
  var xs = ext ? -17 : -16, rl = ext ? 2.6 : 1.7, xe = (ext ? -26.6 : -22.7) + 0.6, t0 = 1.45, t1 = ext ? 3.7 : 2.8, t2 = ext ? 5 : 3.4, sl = (t2 - t1) / (xs - xe);
  var th = function (x) { return t0 + (t1 - t0) * gsxSs(xs + rl, xs, x) + sl * Math.min(xs - xe, Math.max(0, xs - x)); };
  var body = G.inter(G.extrude(S, th, 0.32, -hw), G.plane(0, 0, 1, -hw + 0.3));
  // the cut face of the pad: the outline's rear part drawn in by 0.75 mm, laid on the pad's slope
  var pad = [], x1 = xs - 0.55, k, a, b, ins = 0.75;
  var inset = o.map(function (p, n) {
    var pa = o[(n + o.length - 1) % o.length], pb = o[(n + 1) % o.length];
    var ux = p[0] - pa[0], uy = p[1] - pa[1], vx = pb[0] - p[0], vy = pb[1] - p[1], lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    // inward normals of the two edges (the outline runs counter-clockwise in x, y), then the mitre
    var n1 = [-uy / lu, ux / lu], n2 = [-vy / lv, vx / lv], mx = n1[0] + n2[0], my = n1[1] + n2[1], d = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] + mx * ins / d, p[1] + my * ins / d, Math.max(0.5, p[2] - ins)];
  });
  for (k = 0; k < inset.length; k++) {
    a = inset[k]; b = inset[(k + 1) % inset.length];
    if (a[0] <= x1) pad.push(a);
    if ((a[0] - x1) * (b[0] - x1) < 0) pad.push([x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0]), 0.35]);
  }
  var face = q(N(pad), -0.09, 0.02, 0);
  face.translate(-xs, 0, 0); face.rotateY(-Math.atan(sl)); face.translate(xs, 0, -(hw + t1));
  return gsxPart()
    .sdf("metal", body, 0.2)
    .tex("metal", ext ? [3, Math.PI / 2, 1.25] : [2, 0, 0.9], face)
    .kit("metal", gsxMirror(gsxRevScrew(-12.3, -15, 1.9, hw + t0 + 0.1, 20)))
    .out();
}
// yoke (crane): the arm in front of the cylinder, its pivot barrel along the bottom, and the tube the cylinder turns on
function gsxRevCrane() {
  var G = GSXS, R = GSX_RV, hw = xr.HALF_W, cy = xr.CYL_Y;
  var o = [[R.WX1 + 0.4, -9.95, 0.5], [R.FX - 0.1, -9.95, 0.5], [R.FX - 0.1, -24.6, 2.4], [R.LUGX + 0.2, -28.8, 2.2], [R.LUGX + 0.2, R.LUGT + 0.12, 0.5],
    [R.WX1 + 0.4, R.LUGT + 0.12, 0.3]];
  var arm = G.extrude(G.shape([G.fillet(o)], 0.2), hw - 0.06, 0.5);
  var s = G.sub(arm, 0.25, G.cyl("x", 41, R.FX + 2, cy, 0, 3.2, 0));
  return gsxPart().sdf("metal", s, 0.45)
    .kit("metal", fe([[3.2, 2.6], [3.2, 4.5], [42.1, 4.5], [42.1, 6.2], [R.WX1 + 0.5, 6.2], [R.WX1 + 0.5, 2.6], [3.2, 2.6]], cy, 0, 28))
    .out();
}

// ---------- barrels: a round tube with a sight rib on top and, on most, a lug below that shrouds the ejector rod
// per profile: barrel radius at the frame and at the muzzle, rib top and half width (0 = none), the height the
// front sight sits at, the lug's radius and underside (0 = none)
var GSX_RVB = {
  full: { r0: 9.45, r1: 9.45, rib: 13.3, rw: 4, seat: 15.9, lr: 6.5, lb: -18.3 },
  rib: { r0: 9.45, r1: 9.45, rib: 15.2, rw: 3.9, seat: 16.4, lr: 6.5, lb: -18.3 },
  slab: { r0: 9.5, r1: 9.5, rib: 12.4, rw: 4.2, seat: 15.4, lr: 0, lb: -19.5 },
  half: { r0: 9.1, r1: 8.8, rib: 11.8, rw: 3.3, seat: 15, lr: 6, lb: -18.2 },
  taper: { r0: 9, r1: 7.6, rib: 0, rw: 0, seat: 14, lr: 0, lb: 0 }
};
function gsxRevProf(e) { return e === true ? "rib" : e === false ? "full" : e; }
function gsxRevSeat(e) { var p = GSX_RVB[gsxRevProf(e)]; return p ? p.seat : 7.4; }
function gsxRevRibTop(e) { var p = GSX_RVB[gsxRevProf(e)]; return p ? p.rib || 8.6 : 8.2; }
// a cross-section sd2(z, y, x) carried along x from x0 to x1; r0 and r1 round the two ends (the rounding eats inward)
function gsxRevBar(sd2, x0, x1, r0, r1, b) {
  var xm = (x0 + x1) / 2;
  return { f: function (x, y, z) {
    var r = x < xm ? r0 : r1, d2 = sd2(z, y, x) + r, dx = (x < xm ? x0 - x : x - x1) + r;
    var ox = Math.max(d2, 0), oy = Math.max(dx, 0);
    return Math.min(Math.max(d2, dx), 0) + Math.sqrt(ox * ox + oy * oy) - r;
  }, b: [x0, b[0], b[1], x1, b[2], b[3]] };
}
function gsxRevRbox(z, y, cyy, hz, hy, r) {
  var qx = Math.abs(z) - hz + r, qy = Math.abs(y - cyy) - hy + r;
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
}
// the base the front sight stands on: where it starts, how long its incline is, its half width
function gsxRevSightBase(L, k) {
  var P = GSX_RVB[k], a = rw(L), ex = a - xr.NOSE_X, top = P.rib || P.r1, rise = P.seat - top;
  var len = Math.max(14, Math.min(44, ex * 0.52)), run = Math.max(4, Math.min(rise / 0.29, len - 8));
  return { x0: a - 1.4 - len, run: run, top: top, rise: rise, bw: P.rib ? Math.min(P.rw - 0.1, 3.9) : 3.2 };
}
function gsxRevBarrel(L, e) {
  var k = gsxRevProf(e), P = GSX_RVB[k];
  if (!P) return null;                                    // the single-action barrel stays the base builder's
  var G = GSXS, FX = xr.NOSE_X, a = rw(L), cy = xr.CYL_Y, rod = Qae(L), x0 = FX - 0.6, rm = k === "taper" ? 1.4 : 2.2;      // the rear end sits just inside the frame
  var rr = function (x) { return P.r0 + (P.r1 - P.r0) * Math.min(1, Math.max(0, (x - FX) / (a - FX))); };
  var tube = k === "slab"
    ? gsxRevBar(function (z, y) {
      var st = y >= P.lb + 8.4 ? Math.abs(z) - 8.4 : Math.hypot(z, y - P.lb - 8.4) - 8.4;
      return Math.max(st, y - P.rib, (Math.abs(z) + y - P.rib - P.rw) * 0.7071);
    }, x0, a, 0, rm, [P.lb, -8.4, P.rib, 8.4])
    : gsxRevBar(function (z, y, x) { return Math.hypot(z, y) - rr(x); }, x0, a, 0, rm, [-P.r0, -P.r0, P.r0, P.r0]);
  var s = tube;
  if (P.lr) {
    // the lug is a round bar under the barrel; where the two meet there is a groove along each side
    var lc = P.lb + P.lr, le2 = k === "half" ? (L <= 3.2 ? a - 0.6 : Math.min(rod + 4, a - 1)) : a;
    var lug = gsxRevBar(function (z, y) { return Math.hypot(z, y - lc) - P.lr; }, x0, le2, 0, k === "half" && le2 < a - 2 ? 5 : rm, [P.lb, -P.lr, lc + P.lr, P.lr]);
    s = G.blend(0.7, s, lug);
  }
  if (P.rib && k !== "slab") {
    var rib = gsxRevBar(function (z, y) { return gsxRevRbox(z, y, (P.rib + 4) / 2, P.rw, (P.rib - 4) / 2, 0.7); }, x0, a, 0, 1, [4, -P.rw, P.rib, P.rw]);
    if (k === "rib") {
      var vents = [];
      for (var h = FX + 8; h + 8.6 < a - 20; h += 12.5) vents.push(G.box(h, h + 8.6, 10.5, 12.8, -6, 6, 1));
      rib = G.sub.apply(null, [rib, 0.2].concat(vents));
    }
    s = G.blend(0.9, s, rib);
  }
  // the base the front sight stands on: a long incline up from the rib, then level to the muzzle
  var B = gsxRevSightBase(L, k);
  if (B.rise > 0.3) {
    var sl = B.rise / B.run;
    var base = G.extrude(G.shape([G.fillet([[B.x0 - 1.5 / sl, B.top - 1.5], [B.x0 + B.run, P.seat, 5], [a - 1.5, P.seat, 0.9], [a - 1.1, B.top - 1.5]])], 0.15), B.bw, 0.5);
    s = G.blend(0.5, s, base);
  }
  if (k === "taper") s = G.blend(1.4, s, G.box(rod + 0.5, rod + 8, cy - 3.6, -5, -3.2, 3.2, 1.4));     // locking lug for the rod's tip
  var c1 = Math.min(6.1, P.r1 - rm - 0.9);
  var cuts = [G.cyl("x", x0 - 1, a + 1, 0, 0, 4.5, 0),
    G.revolveX(G.shape([[[a - 1.5, 0], [a - 1.5, 4.5], [a + 0.3, c1], [a + 3, c1], [a + 3, 0]]], 0.12), 0, 0)];   // crown
  if (k === "taper") cuts.push(G.cyl("x", rod - 1, rod + 3, cy, 0, 2.7, 0));
  else cuts.push(G.cyl("x", FX - 1, rod + 1.6, cy, 0, 3.35, 0), G.box(FX - 1, rod + 1.6, cy - 3.35, cy + 3.35, -14, 0, 0));   // the rod's recess, open to the left
  s = G.sub.apply(null, [s, 0.3].concat(cuts));
  // the rib is grooved lengthwise against glare, the sight base across
  var tex = function (x, y, z, nx, ny, nz) {
    if (ny < 0.8) return null;
    if (B.rise > 0.3 && x > B.x0 + 1 && y > B.top + 0.3 && Math.abs(z) < B.bw - 0.3) return [3, 20 + Math.PI / 2, 0.8];
    return P.rib && ny > 0.9 && y > P.rib - 0.3 ? [3, 20, 0.85] : null;
  };
  return gsxPart().sdf("metal", s, 0.5, { tex: tex })
    .kit("metal", fe([[xr.CYL_X1 + 0.2, 4.6], [xr.CYL_X1 + 0.2, 6.6], [xr.CYL_X1 + 1.2, 7.9], [FX + 0.5, 7.9], [FX + 0.5, 4.6]], 0, 0, 32))
    .kit("rubber", le(4.4, xr.CYL_X1 + 1, a - 2.5, 0, 0, 20))
    .out();
}

// ---------- cylinder: one turned solid; chambers, flutes and stop notches are repeated round the axis
// a teardrop in the plane: a circle of radius r1 at the origin running out to one of radius r2 at (0, h)
function gsxTear(px, py, r1, r2, h) {
  px = Math.abs(px);
  var b = (r1 - r2) / h, a = Math.sqrt(1 - b * b), k = py * a - px * b;
  if (k < 0) return Math.sqrt(px * px + py * py) - r1;
  if (k > a * h) return Math.sqrt(px * px + (py - h) * (py - h)) - r2;
  return px * a + py * b - r1;
}
function gsxRevCylinder(n, fluted, kind) {
  var G = GSXS, R = xr.CYL_R, cy = xr.CYL_Y, x1 = xr.CYL_X1, sa = kind === "sa", PI = Math.PI, xm = x1 / 2;
  var pr = _V(n), rc = OT(n), step = 2 * PI / n;
  var fr = n === 8 ? 3.8 : n === 7 ? 4.4 : n === 5 ? 5.5 : 5, fh = (n === 8 ? 22 : n === 7 ? 22.2 : 22.5) - 0.3, xa = 15 + Math.sqrt(Math.max(fr * fr - (fh - R) * (fh - R), 0));
  var fold = function (th, c0) { var d = th - c0; return d - step * Math.round(d / step); };
  var star = sa ? null : G.shape([e0t(n)], 0.2);
  var f = function (x, y, z) {
    var dy = y - cy, rho = Math.sqrt(dy * dy + z * z), th = Math.atan2(dy, z);
    // the turned blank: its front edge is rounded over, its rear edge only broken
    var re = x > xm ? 1.3 : 0.45, qx = Math.abs(x - xm) - xm + re, qr = rho - R + re, ox = qx > 0 ? qx : 0, or = qr > 0 ? qr : 0;
    var d = Math.min(Math.max(qx, qr), 0) + Math.sqrt(ox * ox + or * or) - re;
    var a = fold(th, PI / 2), cu = rho * Math.cos(a) - pr, cv = rho * Math.sin(a);
    d = gsxSmax(d, rc - Math.sqrt(cu * cu + cv * cv), 0.3);
    d = gsxSmax(d, (sa ? 3.2 : 4.6) - rho, 0.3);
    if (fluted) {
      var b = fold(th, PI / 2 + step / 2), fu = rho * Math.cos(b) - fh, fv = rho * Math.sin(b), fx = Math.max(xa - x, 0);
      d = gsxSmax(d, fr - Math.sqrt(fu * fu + fv * fv + fx * fx), 0.6);
    }
    // stop notch: a slot along the axis; the stop rides into it down a shallow teardrop cut on the side it comes from
    var c = fold(th, 1.5 * PI), nu = rho * Math.cos(c), nv = rho * Math.sin(c);
    if (nu > R - 2.2 && x < 9 && nv > -7.6 && nv < 7.6) {
      var nl = sa ? -nv : nv, qa = Math.abs(x - 4.8) - 2.05, qb = Math.abs(nv) - 0.9, oa = qa > 0 ? qa : 0, ob = qb > 0 ? qb : 0;
      var dn = gsxSmax(Math.min(Math.max(qa, qb), 0) + Math.sqrt(oa * oa + ob * ob) - 0.35, R - 1.3 - nu, 0.6);
      var lt = (nl - 1.2) / 4, dl = gsxSmax(gsxTear(x - 4.8, nl - 1.4, 1.25, 0.35, 3.9), R - 0.8 * (1 - (lt < 0 ? 0 : lt > 1 ? 1 : lt)) - nu, 0.5);
      d = gsxSmax(d, -Math.min(dn, dl), 0.25);
    }
    if (star && x < 3.6) d = Math.max(d, -Math.max(star.d(z, y), x - 3));
    return d;
  };
  return gsxPart().sdf("metal", { f: f, b: [0, cy - R, -R, x1, cy + R, R] }, 0.36, { lip: 1.3 }).out();
}

// ---------- hammer, drawn at rest: a flat body in the frame's slot and a thin spur with a checkered thumb pad
function gsxRevHammer2(t) {
  if (t === "sa") return null;
  var G = GSXS, R = GSX_RV, P = [[-10.3, 6.6, 0.6]];
  if (t === "enclosed") P.push([-17, 8.6, 4], [-24.5, 2.5, 6], [-28.5, -8, 8]);
  else {
    P.push([-20.6, 8.9, 1.4], [-21.6, 5, 20], [-23.4, 1.25, 20], [-25.3, -1.25, 12]);
    if (t === "bobbed") P.push([-27.3, -3.6, 8], [-28.6, -6.5, 8], [-29.6, -10.5, 12]);
    else P.push([-27.2, -2.8, 6], [-29.4, -3.45, 3.5], [-32.2, -2.2, 12], [-35.3, -0.3, 20], [-38.4, 1.1, 20], [-41.6, 2, 12], [-44.3, 2.3, 0.85], [-44.75, 0.9, 0.8],
      [-43.4, 0.1, 10], [-40.3, -0.75, 20], [-37.2, -2.5, 20], [-34.7, -4.4, 20], [-32.8, -6.25, 8], [-31.9, -8.1, 3]);
  }
  P.push([-30.4, -14, 30], [-28, -22.5, 30], [-24.5, -30.5, 4.5], [-13.5, -31.5, 3.5], [-10.6, -24, 6], [-10.3, -6]);
  var sw = t === "target" ? 6.2 : 4.5;
  var wf = function (x, y) { return 3.2 + (sw - 3.2) * gsxSs(-30.2, -34, x) * gsxSs(-9.5, -6, y); };
  var rf = function (x, y) { return x < -30 && y > -9 ? 0.9 : 0.5; };
  var s = G.extrude(G.shape([G.fillet(P)], 0.2), wf, rf);
  var tex = function (x, y, z, nx, ny, nz) { return ny > 0.55 && x < -32.5 && y > -3 ? [2, 20, 0.95] : null; };
  var p = gsxPart().sdf("steel", s, 0.4, t === "enclosed" || t === "bobbed" ? null : { tex: tex })
    .kit("steelBright", Q(2.4, -3.6, 3.6, R.HAM[0], R.HAM[1], 16));
  if (t !== "enclosed") p.kit("steelBright", Q(0.6, -3.32, 3.32, -17.1, 3.1, 10));
  return p.out();
}

// ---------- trigger: a crescent blade under the rear of the cylinder
function gsxRevTrigger(t) {
  if (t === "sa") { var pol = GSX_SA.pol; GSX_SA.pol = null; return gsxRevSaTrigger(pol); }
  var G = GSXS, R = GSX_RV;
  var P = [[3, -37, 1.5], [15, -37, 2], [14.8, -45.5, 4], [13.4, -46.7, 4], [9.6, -53.4, 5], [8.6, -54.6, 5], [7.6, -58.7, 30], [7.9, -63, 30], [9.1, -66.6, 30],
    [11.8, -69.8, 30], [15.4, -71.6, 30], [18.95, -72.15, 0.55], [18.6, -73.4, 0.55], [13.9, -73.1, 30], [9.6, -71.2, 30], [6.4, -68, 30], [4.4, -63.7, 30],
    [3.4, -58.7, 30], [3.1, -54.4, 30], [3.15, -46.3]];
  var wide = t === "wide", hw = 3.6;
  var wf = function (x, y) { return wide ? hw + 1.7 * gsxSs(-49.5, -53.5, y) : hw; };
  var rf = function (x, y) { return y > -48 ? 0.5 : wide ? 1.1 : 1.5; };
  var s = G.extrude(G.shape([G.fillet(P)], 0.18), wf, rf);
  var tex = t === "serrated" ? function (x, y, z, nx, ny, nz) { return y < -53 && y > -71 && nx - 0.4 * ny > 0.55 && Math.abs(z) < 3 ? [3, 10 - Math.PI / 2, 0.9] : null; } : null;
  return gsxPart().sdf("steel", s, 0.4, tex ? { tex: tex } : null)
    .kit("steelBright", Q(1.6, -4.3, 4.3, R.TRG[0], R.TRG[1], 12))
    .out();
}
function gsxRevHammerAll(t) {
  var hv = GSX_SA.ham; GSX_SA.ham = null;     // the Super Blackhawk's own hammer, flagged at the call site (hooks.py)
  return t === "sa" ? (hv === "sbh" ? gsxRevSaHammerSbh() : gsxRevHammer(t)) : gsxRevHammer2(t);
}

// ---------- rear sights. Adjustable: a leaf screwed into the top strap's groove, a body with the elevation screw
// and a notched blade moved by the windage screw. Fixed: a hump on the frame with a square notch through it.
function gsxRevRearA(sa) { return function (t, e) { return sa ? null : gsxRevRear(t, e); }; }
function gsxRevRear(t, outline) {
  var G = GSXS, C = GSX_RV.CROWN, n = ACe(t);
  if (t === "fixed") {
    var hump = G.extrude(G.shape([G.fillet([[-11.3, C - 0.9], [-10.7, n, 0.7], [-4.6, n, 3], [8.5, C - 0.1, 8], [8.5, C - 0.9]])], 0.15), 6, 1.5);
    return gsxPart().sdf("metal", G.sub(hump, 0.12, G.box(-12.5, 10, n - 2.7, n + 1.5, -1.6, 1.6, 0.1)), 0.35).out();
  }
  var b = new U(), xb = -13.3;
  b.add("steel", z(-15.6, 50.4, C - 0.75, C + 0.42, -2.85, 2.85, 0.3), de(2.85, C - 0.75, C + 0.42, 50.4, 0, 20));
  b.add("steel", q(N([[-12.3, C - 0.2], [-12.3, 17.5, 0.5], [-2.4, 17.5, 1.6], [5.4, C + 0.9, 4], [5.4, C - 0.2]]), -4.7, 4.7, 0.4, 2));
  b.add("steel", q(N([[-15.8, 12], [-15.8, 15.6, 0.7], [xb, 15.6], [xb, 12]]), -7.6, 7.6, 0.4, 2), z(xb + 1, -10.6, 12, 15.6, -7.6, 7.6, 0.4));
  b.add("steel", Pe(N([[-7.6, 12.4], [7.6, 12.4], [7.6, n - 1], [6.8, n], [1.65, n], [1.65, n - 3.1], [-1.65, n - 3.1], [-1.65, n], [-6.8, n], [-7.6, n - 1]]), xb, xb + 1, 0.12));
  // windage screw through the blade's foot, elevation screw on top, the leaf's screw at the front
  b.add("steelBright", Qe(Q(2.3, 7.55, 8.5, -12.8, 13.75, 18), X(-12.8 - 2.6, -12.8 + 2.6, 13.75 - 0.24, 13.75 + 0.24, 8.15, 8.7)), Q(1.9, -8.3, -7.55, -12.8, 13.75, 14));
  b.add("steelBright", Qe(de(1.8, 17.3, 17.78, -6.8, 0, 18), X(-6.8 - 2, -6.8 + 2, 17.5, 18, -0.24, 0.24)));
  b.add("steelBright", Qe(de(1.5, C + 0.3, C + 0.78, 47.4, 0, 16), Ku(X(47.4 - 1.8, 47.4 + 1.8, C + 0.52, C + 1, -0.22, 0.22), 35, [47.4, 0, 0])));
  if (outline) b.add("white", X(xb - 0.1, xb, n - 3.9, n - 3.4, -2.6, 2.6), X(xb - 0.1, xb, n - 3.9, n - 0.2, -2.6, -2.1), X(xb - 0.1, xb, n - 3.9, n - 0.2, 2.1, 2.6));
  return b.build();
}

// ---------- front sights: each stands on the barrel's ramp (i = its seat) and reaches the same height as before
// A revolver's front sight stands higher over the bore than its rear sight (the muzzle rises before the bullet
// leaves), so the blade's top is above the base app's level line.
function gsxRevFrontTop(e) { return ACe(e) - 0.2 + (e === "fixed" ? 1.2 : 2.2); }
function gsxRevFront(t, e, L, n) {
  if (t === "sablade") return null;
  var G = GSXS, a = rw(L), i = DV(n), o = gsxRevFrontTop(e), ex = a - xr.NOSE_X, l = a - 2.6, s = l - Math.max(11, Math.min(19, ex * 0.23));
  var u = t === "bigdot" || t === "xsfo" ? 2.2 : t === "patridge" ? 1.9 : t === "bead" ? 1.3 : 1.6;
  var mat = t === "ramp" && (e === "fixed" || n === "sa") ? "metal" : "steel";   // single-action ramps are part of the blued barrel
  // the ramp's face rises at about 22 degrees and levels off before the front
  var xt = Math.min(s - 0.5 + (o - i - 0.35) / 0.404, l - 3.5), P;
  if (t === "ramp" || t === "redramp") P = [[l + 0.3, i - 0.4], [s - 0.5, i - 0.4], [s - 0.5, i + 0.35], [xt, o, 0.7], [l - 0.6, o, 0.5], [l + 0.3, i + 1, 0.8]];
  else if (t === "patridge") P = [[l + 0.3, i - 0.4], [s - 0.5, i - 0.4], [s - 0.3, i + 0.5], [s + 0.5, o, 0.25], [l - 3, o - 0.35, 2], [l + 0.3, i + 1, 1.5]];
  else if (t === "bead") P = [[l + 0.3, i - 0.4], [s - 0.5, i - 0.4], [s - 0.3, i + 0.5], [s + 0.6, o - 1.5, 0.3], [s + 3.4, o - 1.5, 0.6], [l + 0.3, i + 1, 1.5]];
  else P = [[l + 0.3, i - 0.4], [s - 0.5, i - 0.4], [s - 0.5, i + 0.5], [s + 0.2, o - 0.5, 0.5], [s + 3.6, o, 1.6], [l + 0.3, i + 1.2, 2]];
  var p = gsxPart();
  if (t === "ramp" || t === "redramp") {
    var blade = G.extrude(G.shape([G.fillet(P)], 0.1), u, 0.22);
    // the face towards the eye is grooved across against glare (on the red ramp only below the insert)
    var ym = t === "redramp" ? i + 0.35 + (o - i - 0.35) * 0.46 : 1e9;
    p.sdf(mat, blade, 0.28, { tex: function (x, y, z, nx, ny, nz) { return nx < -0.15 && ny > 0.5 && Math.abs(nz) < 0.4 && y < ym ? [3, -1.22, 0.75] : null; } });
  } else if (t === "fibre") {
    // a low blade with two posts that hold a light-gathering rod
    var body = G.extrude(G.shape([G.fillet(P)], 0.1), u, 0.22);
    p.sdf(mat, G.sub(body, 0.12, G.box(s + 2.2, s + 8.8, o - 2.3, o + 2, -3, 3, 0.3), G.cyl("x", s - 1, s + 10.6, o - 1.2, 0, 1.12, 0)), 0.26);
    p.kit("green", le(1.05, s + 0.3, s + 10.4, o - 1.2, 0, 14));
  } else p.kit(mat, q(N(P), -u, u, 0.25, 2));
  if (t === "redramp") {
    // the red insert let into the upper half of the ramp's face
    var f0 = 0.5, ax = s - 0.5 + (xt - s + 0.5) * f0, ay = i + 0.35 + (o - i - 0.35) * f0;
    p.kit("redAnodized", q(N([[ax - 0.03, ay + 0.06], [xt - 0.1, o + 0.05], [xt + 2, o + 0.05], [ax + 0.75, ay - 1.75]]), -u - 0.05, u + 0.05));
  }
  else if (t === "bead") p.kit("gold", Wi(1.5, s + 1.9, o - 1.5, 0, 16));
  else if (t === "xsfo") p.kit("red", le(1.25, s - 0.45, s + 5, o - 1.75, 0, 14));
  else if (t === "minimal") { p.kit("white", it(1.3, 0.75, s - 0.4, s + 0.1, o - 1.9, 0, 16)); p.kit("tritium", le(0.75, s - 0.45, s + 0.05, o - 1.9, 0, 12)); }
  else if (t === "bigdot") { p.kit("white", it(2, 0.85, s - 0.45, s + 0.15, o - 2.3, 0, 20)); p.kit("tritium", le(0.85, s - 0.5, s + 0.1, o - 2.3, 0, 12)); }
  // the cross pin that holds the blade's foot in the barrel's base
  var k = gsxRevProf(n), B = GSX_RVB[k] ? gsxRevSightBase(L, k) : null, pw = B && B.rise > 1.6 ? B.bw : u;
  p.kit("steelBright", Q(0.6, -pw - 0.07, pw + 0.07, (s + l) / 2 + 1.5, B && B.rise > 1.6 ? i - 1 : i + 0.55, 8));
  return p.out();
}

// ---------- grips. Each style is a side-view outline (clockwise from its top front corner) made into one solid
// with a palm swell; the frame's own shape is cut out of it, which leaves the back strap bare where a style has an
// open back, and leaves wooden stocks as two panels. Rubber grips with a lobe fill the hollow behind the guard.
var GSX_RVG = {
  // back strap line from the hump down to the heel, and the pieces the rubber grips share
  BS: [[-57.4, -21.6], [-57.9, -24], [-58.9, -28.7], [-60.7, -37], [-61.8, -42.7], [-64.6, -55], [-67.5, -68], [-70.1, -80], [-72.4, -93], [-73.7, -107.8]],
  TOP: [[-37.8, -20.2, 1.5], [-37.3, -28.7, 20], [-37.3, -37.7, 20], [-36.8, -41.7, 8]],
  LOBE: [[-35.3, -44.7, 3], [-32.3, -47.2, 12], [-28.3, -48.2, 20], [-23.3, -47.9, 20], [-19.3, -48.7, 12], [-15, -49.6, 2.5], [-13.4, -52.5, 2], [-13.2, -60, 30], [-13, -66, 30],
    [-13.2, -70.1, 3], [-15.2, -73.6, 2.5], [-18.2, -74.4, 12], [-22.2, -73.5, 30], [-27.3, -72.9, 30], [-31.3, -73.2, 20], [-35.3, -74.2, 5]],
  G3: [[-37.8, -76.2, 8], [-39.3, -78.7, 10], [-39.8, -81.7, 10], [-39.3, -85.2, 12], [-37.8, -88.7, 12], [-36.1, -91.2, 6], [-35.3, -93.2, 1.3], [-36.8, -94.4, 3], [-39.3, -96.7, 8],
    [-40.8, -99.7, 10], [-41.1, -103.7, 10], [-40.1, -107.7, 10], [-38.3, -110.2, 6], [-37.3, -112.5, 1.3], [-38.2, -113.9, 3], [-40.8, -115.2, 8], [-43.3, -117.2, 8], [-44.8, -119.7, 10]],
  G2: [[-37.8, -76.2, 8], [-39.3, -78.7, 10], [-39.8, -81.7, 10], [-39.3, -85.2, 12], [-37.8, -88.7, 12], [-36.1, -91.2, 6], [-35.3, -93.2, 1.3], [-36.8, -94.4, 3], [-39.3, -96.7, 8],
    [-41.6, -100.5, 12]]
};
// back strap points from the heel up to just below the hump, moved back by d (0 = flush with the steel), rounded by r
function gsxRevBack(d, r, yMin) {
  var o = [], B = GSX_RVG.BS;
  for (var i = B.length - 1; i >= 1; i--) if (yMin === undefined || B[i][1] >= yMin) o.push([B[i][0] - d, B[i][1], r || 60]);
  return o;
}
function gsxRevGripDef(t) {
  var V = GSX_RVG, c = function () { return Array.prototype.concat.apply([], arguments); };
  var topR = [[-57.4, -21.6, 1.2], [-46, -20.8, 30]];
  if (t === "squarebutt") return { mat: "grips", w: 15.6, r: 6.5, lobe: 1, tex: [1, 0, 1.55], txY: -54,
    o: c(V.TOP, V.LOBE, V.G3, [[-45.8, -123.2, 4], [-47.3, -125.7, 12], [-52.4, -128.7, 20], [-59.4, -131.2, 30], [-67.4, -132.7, 40], [-74.4, -133.4, 40], [-82.4, -133, 40], [-92.5, -131.2, 30],
      [-98.5, -128.7, 10], [-100.7, -125.2, 4], [-98.7, -118.7, 40], [-95.2, -108.7, 60], [-92, -98.7, 60], [-89, -88.7, 60], [-85.7, -78.7, 60], [-81.4, -68.7, 60], [-74.9, -58.7, 40], [-66.9, -48.7, 30],
      [-61.2, -42.7, 12], [-59.2, -38.7, 20], [-57.4, -33.7, 20], [-55.7, -28.7, 20], [-55.1, -21.7, 1.2], [-46, -20.8, 30]]) };
  if (t === "monogrip") return { mat: "grips", w: 15.4, r: 6.5, lobe: 1, tex: [1, 0, 1.55], txY: -54,
    o: c(V.TOP, V.LOBE, V.G3, [[-45.7, -122.4, 3.5], [-52, -125.8, 30], [-62, -127.6, 30], [-71.6, -126.4, 9], [-76.4, -119.5, 12]], gsxRevBack(0, 60), topR) };
  if (t === "combat") return { mat: "grips", w: 14.6, r: 6, lobe: 1, seam: 1, wood: 1,
    o: c(V.TOP, V.LOBE, V.G3, [[-45.6, -121.6, 4], [-53, -124.2, 30], [-63, -125.2, 30], [-72, -123.4, 9], [-76, -117.5, 12]], gsxRevBack(0, 60), topR) };
  if (t === "tamer") return { mat: "grips", w: 15, r: 6.5, lobe: 1, tex: [1, 0, 1.55], txY: -54, pad: 1,
    o: c(V.TOP, V.LOBE, V.G2, [[-43.4, -104.6, 12], [-44.6, -109.6, 3.5], [-52, -113.4, 30], [-64, -116.6, 30], [-75.5, -116.4, 7], [-78.4, -111.5, 12]], gsxRevBack(3.6, 60), [[-60.6, -21.2, 2.5], [-46, -20.8, 30]]) };
  if (t === "bantam") return { mat: "grips", w: 13.6, r: 5.5, lobe: 1, tex: [1, 0, 1.55], txY: -54,
    o: c(V.TOP, V.LOBE, V.G2, [[-44.3, -100.6, 3], [-50, -102.2, 30], [-74.4, -110.4, 3.5]], gsxRevBack(0, 60), topR) };
  if (t === "boot" || t === "laserRb") return { mat: "grips", w: 13.8, r: 6, lobe: 1, tex: t === "boot" ? [1, 0, 1.3] : null, txY: -56, laser: t === "laserRb",
    o: c(V.TOP, V.LOBE, [[-38.4, -79, 20], [-41.2, -88, 40], [-43.9, -97, 30], [-45.3, -102.6, 4], [-52, -105.6, 30], [-74.9, -113.2, 5.5]], gsxRevBack(0, 60), topR) };
  if (t === "laserSq") return { mat: "grips", w: 14.2, r: 5, lobe: 1, laser: 1,
    o: c(V.TOP, V.LOBE, [[-38.4, -79, 20], [-41.2, -88, 40], [-44.6, -99, 40], [-47.6, -109, 30], [-48.6, -114.4, 3], [-77.4, -121.6, 4], [-75.6, -112, 30]], gsxRevBack(0, 60), topR) };
  // wooden stocks and flat panels: two halves on the frame's sides
  var horn = [[-46, -21.4, 2.5], [-40.4, -33, 30], [-37.6, -47, 30], [-36.3, -58, 20]];
  if (t === "service" || t === "stag") return { mat: "grips", w: t === "stag" ? 13.4 : 12.4, r: t === "stag" ? 6.2 : 5.4, panel: 1, wood: t === "service", screw: [-53.5, -70],
    tex: t === "stag" ? [1, 0.4, 2.6] : [2, 0, 1.15], txIn: t === "stag" ? 1.2 : 3.6, diamond: t === "service",
    o: c(horn, [[-36.3, -64.3, 3], [-47.8, -99.6, 2.5], [-73.9, -108.4, 4]], gsxRevBack(0, 60), [[-57.5, -21.9, 2], [-52, -20.6, 20]]) };
  if (t === "g10") return { mat: "grips", w: 11.6, r: 2.1, panel: 1, screw: [-53.5, -70], tex: [5, 0.3, 3.1], txIn: 2.6,
    o: c(horn, [[-36.3, -64.3, 3], [-48.4, -102, 3], [-74.6, -110.8, 4.5]], gsxRevBack(0, 60), [[-57.5, -21.9, 2], [-52, -20.6, 20]]) };
  if (t === "target") return { mat: "grips", w: 15.8, r: 6.4, seam: 1, wood: 1, screw: [-56, -72], tex: [2, 0, 1.2], txIn: 5.2, txY: -46,
    o: c([[-44.5, -21.2, 2.5], [-39.2, -33, 30], [-36.4, -47, 30], [-35.2, -58, 20], [-36.4, -66, 12], [-40.4, -80, 60], [-44.6, -94, 60], [-49.4, -108, 30], [-51.4, -116, 4.5],
      [-64, -120.2, 40], [-81.4, -121.6, 7], [-80.6, -110, 30], [-76.6, -93, 60], [-71.6, -72, 60], [-66.2, -55, 60], [-61.9, -42.7, 40], [-60.7, -37, 60], [-58.9, -28.7, 40], [-57.5, -21.9, 2], [-52, -20.6, 20]]) };
  return null;
}
// the frame's volume with a little clearance (what a grip is hollowed by)
function gsxRevFrameCut(big) {
  var G = GSXS, hw = xr.HALF_W, R = GSX_RV;
  var S = G.shape([big ? [[-112, -12], [-5, -12], [-5, -140], [-112, -140]] : G.fillet(gsxRevOutline(false))], 0.3);
  return G.extrude(S, function (x, y) { return hw + 0.12 + (R.SW - hw) * gsxSs(13, 25, gsxRevGripS(x, y)); }, 0);
}
function gsxRevGrip(t) {
  var D = gsxRevGripDef(t);
  if (!D) return null;                                   // single-action grips have their own builder
  var G = GSXS, R = GSX_RV, hw = xr.HALF_W, S = G.shape([G.fillet(D.o)], 0.25), top = hw + 2.6;
  var wf = function (x, y) {
    if (D.panel) return D.w - 0.5 * gsxSs(-45, -25, y);
    var w = top + (D.w - top) * gsxSs(-38, -66, y) * (1 - 0.3 * gsxSs(-112, -134, y));
    if (D.lobe) w -= (w - 11.5) * gsxSs(-34, -19, x) * gsxSs(-78, -70, y);
    return w;
  };
  var rf = function (x, y) {
    if (D.panel) return Math.min(D.r, wf(x, y) - R.SW - 0.05);
    return 2 + (D.r - 2) * gsxSs(-27, -44, y);                                      // a thin moulded edge along the top
  };
  var body = G.extrude(S, wf, rf), cuts = [gsxRevFrameCut(D.panel)];
  if (D.seam) cuts.push(G.box(-112, -5, -140, -12, -0.09, 0.09, 0));
  if (D.screw) {
    var sx = D.screw[0], sy = D.screw[1], sw = wf(sx, sy);
    cuts.push(G.cyl("z", -30, 30, sx, sy, 1.9, 0), G.cyl("z", sw - 1.2, sw + 3, sx, sy, 4.1, 0), G.cyl("z", -sw - 3, -sw + 1.2, sx, sy, 4.1, 0));
  }
  var s = G.sub.apply(null, [body, 0.3].concat(cuts));
  var tex = !D.tex ? null : function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.62) return null;
    var zd = -S.d(x, y) - (D.txIn || 4.5);                                          // how far inside the pattern's border (mm)
    if (D.txY !== undefined) {
      var dt = D.txY - (D.lobe ? 0.012 * (x + 60) * (x + 60) : 0) - y;              // moulded grips: the panel's top edge is an arch
      zd = D.lobe ? G.smin(zd, dt, 4) : Math.min(zd, dt);
    }
    if (D.lobe) zd = G.smin(zd, Math.hypot(x + 24, y + 61) - 19.5, 5);              // the lobe behind the guard is smooth
    if (zd <= 0) return null;
    if (D.diamond && (y > -42 || Math.abs(x - D.screw[0]) * 0.85 + Math.abs(y - D.screw[1]) * 0.55 < 6.4)) return null;
    return D.lobe ? [D.tex[0], D.tex[1], D.tex[2], zd / 2.4] : D.tex;                // moulded pebbling runs out towards its border
  };
  // wood grain runs down the grip
  var uv = D.wood ? function (x, y, z) { return [-(y + 20) * 0.96 - (x + 40) * 0.3 + (z > 0 ? 137 : 20), (x + 40) * 0.96 - (y + 20) * 0.3 + (z > 0 ? 61 : 0)]; } : null;
  var opt = {}; if (tex) opt.tex = tex; if (uv) opt.uv = uv;
  var p = gsxPart().sdf(D.mat, s, 0.55, opt);
  if (D.pad) {
    // the cushion let into the back of the grip
    var po = gsxRevBack(4.3, 60, -100).concat(gsxRevBack(-1, 60, -100).reverse());
    p.sdf("rubber", G.sub(G.extrude(G.shape([G.fillet(po)], 0.25), 5.6, 2.4), 0.2, gsxRevFrameCut(false)), 0.55);
  }
  if (D.laser) {
    // laser housing on the right under the cylinder, the arm that joins it to the grip, and the pad on the front strap
    var L = tie, arm = G.extrude(G.shape([G.fillet([[L[0] + 0.2, L[1] + 3.5, 1.2], [L[0] + 0.2, L[1] - 4.3, 1.5], [L[0] - 14, L[1] - 4.6, 2], [-36, -44, 6], [-38.5, -30, 3], [L[0] - 14, L[1] + 3.3, 6]])], 0.2), 2.5, 1.1, L[2]);
    p.sdf("black", G.sub(arm, 0.2, G.cyl("x", L[0] - 1.2, L[0] + 2, L[1], L[2], 1.25, 0)), 0.45);
    p.kit("red", le(1.1, L[0] - 1.25, L[0] - 0.95, L[1], L[2], 14));
    p.kit("rubber", Rt(Ut(z(-3.4, 0.9, -7, 7, -4.2, 4.2, 1.6), 18, [0, 0, 0]), -39.9, -84.5, 0));     // activation pad
  }
  return p.out();
}
// grip screws: wooden stocks and flat panels take one through the sides, in brass cups; the rubber grips take a
// socket-head screw up through the butt
function gsxRevGripScrew(t) {
  var D = gsxRevGripDef(t);
  if (!D) return null;
  if (D.screw) {
    var w = D.w - 0.5 * gsxSs(-45, -25, D.screw[1]) - 1.15, x = D.screw[0], y = D.screw[1];
    return new U().add("steel", Q(1.7, -w, w, x, y, 12), Qe(Q(3.4, -w - 0.3, -w + 0.4, x, y, 20, 3), Ut(X(x - 3.8, x + 3.8, y - 0.3, y + 0.3, -w - 0.6, -w - 0.02), 30, [x, y, 0])), Q(3.4, w - 0.4, w + 0.3, x, y, 20, 3))
      .add("brass", gsxTurnZ([[w - 0.75, 3.45], [w - 0.75, 4.05], [w + 0.1, 4.05], [w + 0.1, 3.45]], x, y, 24), gsxTurnZ([[-w - 0.1, 3.45], [-w - 0.1, 4.05], [-w + 0.75, 4.05], [-w + 0.75, 3.45]], x, y, 24)).build();
  }
  var b = { squarebutt: [-73, -133.1], monogrip: [-61, -127.3], combat: [-62, -125], tamer: [-62, -116], bantam: [-62, -106.2], boot: [-62, -109], laserRb: [-62, -109], laserSq: [-63, -118] }[t] || [-62, -120];
  return new U().add("steel", Qe(de(2.9, b[1] - 0.2, b[1] + 3, b[0], 0, 18), de(1.5, b[1] - 0.6, b[1] + 1.4, b[0], 0, 6))).build();
}
