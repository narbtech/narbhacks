// Gunsemble photoreal pass (2026-12-13): AR-15 receivers, controls, grip and trigger.
//
// Layout. The app's first AR-15 had its controls 20 to 30 mm from where a real rifle has them: the trigger, hammer,
// selector, magazine catch, guard and grip too far forward, the magazine well short, the ejection port, its cover
// and the deflector too far back, the forward assist ahead of the upper's rear face instead of behind it. The
// places below were measured on a square-on photograph of a real rifle's right side (Wikimedia Commons, "AR-15
// style rifle with variable power scope against steel plate", CC BY-SA 4.0): pivot pin at pixel (715, 243),
// takedown pin at (168, 243), 3.379 px per mm. The pins stay at x = -14 and -181 as before (5 mm further apart
// than the real 161.9 mm), so lengths along the rifle are stretched by 3 percent:
//   x = -14 - 0.30527 * (715 - px),  y = -26 - 0.29595 * (py - 243).
// Every part keeps its key, its slot and the way it explodes.
var GSX_AR = {
  sel: [-160.8, -39.3],                       // selector axis
  trig: [-130.6, -42.6], ham: [-108, -34.6],  // trigger and hammer pins
  btn: [-95.2, -40.5],                        // magazine button and the catch's shaft
  gf: [-93, -80.7], gr: [-141.3, -80.2],      // trigger-guard pins, front and rear
  wellX: [-86.5, -22.5], magX: -54.5,         // magazine well (inside) and the magazine's middle
  mouth: [-91.3, -84.4, -18.6, -72.9],        // the well's mouth: rear corner, front corner (it rises to the front)
  under: -52, seat: -52.8, tang: -183.2,      // underside above the trigger; where the grip seats; rear end of that seat
  rearUnder: -36.4,                           // underside behind the grip
  port: [-98, -26], cover: [-103, -21.5],     // ejection port and its cover
  bc: -88                                     // bolt catch, middle
};
var GSX_AR_GF = GSX_AR.gf, GSX_AR_GR = GSX_AR.gr;

function gsxSs(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
// signed distance to a rounded rectangle centred (cx, cy), half sizes hx, hy, corner radius r (negative inside)
function gsxRRd(x, y, cx, cy, hx, hy, r) {
  var qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
  return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
}
// a side outline extruded with its own half-width on each side of the centre plane (wp for z > 0, wn for z < 0,
// both functions of x and y) and an edge radius rf(x, y) where the sides meet the outline
function gsxSlab(S, wp, wn, rf) {
  var fp = GSXS.bake2(S, wp), fq = GSXS.bake2(S, wn), fr = GSXS.bake2(S, rf), wmax = 0;
  for (var i = 0; i <= 80; i++) for (var j = 0; j <= 40; j++) {
    var x = S.b[0] + (S.b[2] - S.b[0]) * i / 80, y = S.b[1] + (S.b[3] - S.b[1]) * j / 40;
    wmax = Math.max(wmax, fp(x, y), fq(x, y));
  }
  wmax += 0.3;
  return {
    f: function (x, y, z) {
      var d2 = S.d(x, y), ww = z >= 0 ? fp(x, y) : fq(x, y), rr = fr(x, y);
      if (rr > ww) rr = ww;
      var qx = d2 + rr, qy = Math.abs(z) - ww + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - rr;
    },
    b: [S.b[0], S.b[1], -wmax, S.b[2], S.b[3], wmax]
  };
}
// a part turned on a lathe about the z axis at (x, y): profile points are [z, radius]
function gsxTurnZ(profile, x, y, segs) { return Rt(Ku(fe(profile, 0, 0, segs || 28), -90), x, y, 0); }
// corner radii that never ask for more than the neighbouring edges can give
function gsxFit(pts, want) {
  return pts.map(function (p, k) {
    var a = pts[(k + pts.length - 1) % pts.length], b = pts[(k + 1) % pts.length];
    var m = Math.min(Math.hypot(p[0] - a[0], p[1] - a[1]), Math.hypot(p[0] - b[0], p[1] - b[1]));
    return [p[0], p[1], Math.min(p.length > 2 ? p[2] : want, m * 0.42)];
  });
}

// ---------- lower receiver: one forged solid
var gsxArLowS = null;
// side outline of the lower's body (the grip boss with the guard's rear lug is a separate, narrower solid)
function gsxArLowerShape() {
  if (gsxArLowS) return gsxArLowS;
  var A = GSX_AR, M = A.mouth;
  gsxArLowS = gsxShape([[-8.4, -19.5, 0.8], [-8.4, -31.8, 5.2], [-18.9, -31.8, 2], [M[2], M[3], 1.4], [M[0], M[1], 1.2],
    [-91.6, A.under, 6.5], [-139, A.under, 0], [A.tang, A.seat, 0.8], [A.tang, A.rearUnder, 15], [-214, A.rearUnder, 2],
    [-214, -14.8, 0], [-198.2, -14.8, 0], [-198.2, -19.5, 0]], 0, 0.3);
  return gsxArLowS;
}
// the grip boss under the rear of the lower, with the lug the guard's rear pin goes through at its front;
// grow > 0 gives the slot a grip needs to slide over it
function gsxArBoss(grow) {
  var G = GSXS, R = GSX_AR.gr;
  var S = gsxShape([[-143.3, -47], [-143.3, -79.5, 1], [-145, -83.4, 1.5], [-148.5, -83, 2], [-181.6, -62.6, 2.5], [-183.2, -57, 1], [-183.2, -47]], 0, 0.3);
  var s = G.blend(1.2, G.extrude(S, function (x, y) { return 6.6 + 1.6 * gsxSs(-153, -150, x); }, 0.7), G.cyl("z", -8.2, 8.2, R[0], R[1], 3.7, 0.7));
  if (!grow) return s;
  return { f: function (x, y, z) { return s.f(x, y, z) - grow; }, b: [s.b[0] - grow, s.b[1] - grow, s.b[2] - grow, s.b[3] + grow, s.b[4] + grow, s.b[5] + grow] };
}
function gsxArLower2() {
  var G = GSXS, A = GSX_AR, M = A.mouth, B = A.btn, Fp = A.gf, Rp = A.gr, W = A.wellX, S = gsxArLowerShape();
  var dMouth = function (x, y) { return -(x - M[0]) * 0.1562 + (y - M[1]) * 0.9877; };       // height above the well's mouth
  var side = function (right) {
    return function (x, y) {
      // the well is wider than the fire-control part; on the left the wide part runs back past the catch bar
      var w = 11.2 + 2.7 * (right ? gsxSs(-86.5, -81.5, x) : gsxSs(-104.5, -99.5, x));
      w += 1.4 * gsxSs(-184, -200, x);                                                        // swell into the extension ring
      // a shallow panel let into each side of the well, leaving a frame round it
      var dP = Math.max(gsxRRd(x, y, -48.4, -53.3, 26.7, 21.7, 3), 6.8 - dMouth(x, y));
      w -= 0.6 * gsxSs(0.9, -0.9, dP);
      // the ledge along the top of the well (the open port cover hangs against it)
      w += 1.2 * gsxSs(-27.4, -25.6, y) * (right ? gsxSs(-104, -101, x) : gsxSs(-80, -77, x));
      w += 0.9 * gsxSs(1.2, -0.8, Math.hypot(x + 181, y + 26) - 8.5);                          // takedown-pin boss
      w += 0.45 * gsxSs(0.8, -0.5, Math.hypot(x - A.sel[0], y - A.sel[1]) - 7.6);              // selector boss
      return w;
    };
  };
  var body = gsxSlab(S, side(true), side(false), function (x, y) { return 0.35 + 0.9 * gsxSs(-21, -25, y); });
  var rr4 = function (cx, cy, hx, hy, r) { return gsxShape([[cx - hx, cy - hy, r], [cx + hx, cy - hy, r], [cx + hx, cy + hy, r], [cx - hx, cy + hy, r]], 0, 0.3); };
  // right side: the fence round the magazine button, the shelf under it and the rib that ends the well
  var fence = G.extrude(rr4(B[0] + 0.7, B[1] + 1.3, 8.3, 11.1, 3.5), 2.75, 0.55, 11.55);
  var shelf = G.box(-101.5, -80.5, B[1] - 11.3, B[1] - 8.7, 9, 14.1, 0.8);
  var rib = G.box(-82.5, -79.3, -64.5, -24, 9, 14.5, 1.3);
  // left side: the pad the bolt catch sits on
  var pad = G.box(A.bc - 8.5, A.bc + 8.5, -34, -19.6, -15.2, -9, 1.1);
  // ears for the guard's front pin, the flared lip round the mouth, the rib down the front of the well, the extension ring
  var ears = [G.box(Fp[0] - 4.2, Fp[0] + 5, Fp[1] - 3.9, Fp[1] + 4.6, 5.9, 10.6, 1.4), G.box(Fp[0] - 4.2, Fp[0] + 5, Fp[1] - 3.9, Fp[1] + 4.6, -10.6, -5.9, 1.4)];
  var lip = G.rotZ(G.box(M[0] - 1.2, M[0] + 74.6, M[1], M[1] + 4.6, -15.1, 15.1, 1.7), 8.99, M[0], M[1]);
  var frib = G.box(-19.7, -16.5, -70, -36, -4.2, 4.2, 1.3);
  var tower = G.cyl("x", -214, -198.2, 0, 0, 17.2, 1);
  var solid = G.blend(4.5, G.blend(2.4, G.blend(1.6, G.blend(0.9, body, fence, shelf, rib, pad), ears[0], ears[1], gsxArBoss(0)), lip, frib), tower);
  // the magazine well, widening over the last few millimetres into a funnel
  var well = {
    f: function (x, y, z) {
      var fl = 0.62 * Math.max(0, 2.8 - dMouth(x, y));
      return Math.max(Math.abs(z) - 11.3 - fl, x - W[1] - fl, W[0] - fl - x, y - 5, -112 - y);
    },
    b: [W[0] - 2.5, -112, -13.5, W[1] + 2.5, 5, 13.5]
  };
  solid = G.sub(solid, 0.25, well,
    G.box(-172, -99, -49.5, 5, -8.3, 8.3, 0.5),                                               // fire-control pocket
    G.box(-138, -119, -60, -45, -3.7, 3.7, 0.4),                                              // slot the trigger hangs through
    G.box(-193, -171, -31, 5, -6.6, 6.6, 0.5), G.box(-22, -2, -32.5, 5, -5.9, 5.9, 0.4),       // pockets for the upper's two lugs
    G.box(-198.2, 20, -19.5, 60, -40, 40), G.cyl("x", -220, -196, 0, 0, 14.6),                // the deck, and the thread for the extension
    G.box(Rp[0] - 8, Rp[0] + 6.5, -92, -73.5, -5.75, 5.75, 0.3),                               // the guard's rear end, between the lug's ears
    G.box(Fp[0] - 4, Fp[0] + 4.6, -92, Fp[1] + 3.6, -5.75, 5.75, 0.3),                         // and its front end
    G.cyl("z", -20, 20, -14, -26, 3.3), G.cyl("z", -20, 20, -181, -26, 3.3), G.cyl("z", -20, 20, A.sel[0], A.sel[1], 4.9),
    G.cyl("z", -20, 20, A.ham[0], A.ham[1], 2.1), G.cyl("z", -20, 20, A.trig[0], A.trig[1], 2.1),
    G.cyl("z", -20, 20, Fp[0], Fp[1], 1.6), G.cyl("z", -20, 20, Rp[0], Rp[1], 1.6), G.cyl("z", 5, 20, B[0], B[1], 2.3),
    G.extrude(rr4(B[0] + 0.7, B[1] + 1.3, 6.4, 9.2, 2.6), 1.6, 0, 13.7),                        // button pocket inside the fence
    G.box(B[0] - 4.4, B[0] + 25, B[1] - 4.1, B[1] + 4.1, -16, -12.3, 0.4),                      // catch-bar slot on the left
    G.rotZ(G.cyl("y", -86, -64, -164.8, 0, 3.1), -31.3, -164.8, -72.8));                        // grip screw
  var sx = A.sel[0], sy = A.sel[1];
  return gsxPart().sdf("receiver", solid, 0.68, { lip: 1.12 })
    .kit("steelBright", Q(1.4, -11.85, -11.2, sx + 27.6, sy + 1.7, 12), q(N([[sx - 2.6, sy + 10.4], [sx + 2.6, sy + 10.4], [sx, sy + 6.4]]), -11.85, -11.2))
    .out();
}
// pivot and takedown pins: the head on the right is a low disc with a chamfer and a dimple, the left end is flush
function gsxArPin(t, e) {
  return new U().add("steel", gsxTurnZ([[-e - 0.25, 0], [-e - 0.25, 1], [-e - 0.6, 1.4], [-e - 0.6, 2.6], [-e - 0.1, 3.15], [e, 3.15], [e, 4.75], [e + 1.7, 4.75],
    [e + 2.3, 4.15], [e + 2.4, 1.6], [e + 1.95, 1.15], [e + 1.95, 0]], t, -26, 32)).build();
}
// trigger and hammer pins: plain ground pins, a touch proud of the walls, ends chamfered
function gsxArFcPins() {
  var A = GSX_AR, p = [[-11.5, 0], [-11.5, 1.5], [-11.15, 1.95], [11.15, 1.95], [11.5, 1.5], [11.5, 0]];
  return new U().add("steel", gsxTurnZ(p, A.trig[0], A.trig[1], 18), gsxTurnZ(p, A.ham[0], A.ham[1], 18)).build();
}
// magazine catch: an upright oval grooved button in the fence on the right, its shaft, and the catch bar let into the left side
function gsxArMagCatch() {
  var B = GSX_AR.btn, x0 = B[0] - 3.35, x1 = B[0] + 3.35, y0 = B[1] - 5.9, y1 = B[1] + 5.9;
  var t = new U().add("steel", q(N([[x0, y0, 3.3], [x1, y0, 3.3], [x1, y1, 3.3], [x0, y1, 3.3]]), 12, 14.05, 0.45, 2), Q(2, -13.2, 12.2, B[0], B[1], 12),
    z(B[0] - 3.4, B[0] + 24, B[1] - 3.5, B[1] + 3.4, -13.75, -12.3, 0.45));
  for (var i = 0; i < 7; i++) { var y = y0 + 1.2 + i * 1.45, inset = i === 0 || i === 6 ? 1.9 : 0.9; t.add("steel", z(x0 + inset, x1 - inset, y, y + 0.75, 13.95, 14.4, 0.2, 1)); }
  return t.build();
}
// bolt catch: a ribbed paddle above the pivot and a smaller ribbed pad below it
function gsxArBoltCatch() {
  var d = GSX_AR.bc + 64.5;
  var t = new U().add("steel", q(N([[-71, -10.5], [-58, -10.5], [-58, -22.6], [-61.5, -24.4], [-61.5, -28], [-60, -29.4], [-60, -35.9], [-69, -35.9], [-69, -29.4],
    [-67.5, -28], [-67.5, -24.4], [-71, -22.6]].map(function (p) { return [p[0] + d, p[1]]; }), 1.5), -17.4, -14.4, 0.6, 2), le(1.2, -70.5 + d, -58.5 + d, -26.2, -14.6, 10));
  for (var i = 0; i < 4; i++) t.add("steel", z(-70 + d, -59 + d, -13.6 - i * 2.6, -12.5 - i * 2.6, -17.95, -17.3, 0.25, 1));
  for (var j = 0; j < 2; j++) t.add("steel", z(-68.2 + d, -60.8 + d, -32.2 - j * 2.3, -31.2 - j * 2.3, -17.95, -17.3, 0.25, 1));
  return t.build();
}
// trigger guards: a flat band with a boss at each pin (sag > 0 bows it downwards, as the enhanced guards do)
function gsxArGuardBody(sag, thick, hw) {
  var G = GSXS, F = GSX_AR_GF, R = GSX_AR_GR, dx = R[0] - F[0], dy = R[1] - F[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  if (ny < 0) { nx = -nx; ny = -ny; }
  var top = [], bot = [], n = sag > 0 ? 16 : 1;
  for (var i = 0; i <= n; i++) {
    var t = i / n, s = sag * Math.sin(Math.PI * t), cx = F[0] + dx * t - nx * s, cy = F[1] + dy * t - ny * s;
    // the band's own normal follows the bow
    var ds = sag * Math.PI * Math.cos(Math.PI * t) / L, tx = ux - nx * ds, ty = uy - ny * ds, tl = Math.hypot(tx, ty), mx = -ty / tl, my = tx / tl;
    if (my < 0) { mx = -mx; my = -my; }
    top.push([cx + mx * thick / 2, cy + my * thick / 2]); bot.unshift([cx - mx * thick / 2, cy - my * thick / 2]);
  }
  var S = G.shape(top.concat(bot), 0.2);
  var band = G.extrude(S, hw, Math.min(0.9, thick * 0.3));
  var solid = G.blend(1.1, band, G.cyl("z", -hw, hw, F[0], F[1], 2.9, 0.7), G.cyl("z", -hw, hw, R[0], R[1], 2.9, 0.7));
  return G.sub(solid, 0, G.cyl("z", -20, 20, F[0], F[1], 1.5), G.cyl("z", -20, 20, R[0], R[1], 1.5));
}
function gsxArGuardPins(hw) {
  var F = GSX_AR_GF, R = GSX_AR_GR, e = Math.max(hw + 0.8, 10.7);
  return [Q(1.5, -e, e, F[0], F[1], 10), Rt(Ku(it(1.5, 0.8, -8.35, 8.35, 0, 0, 12), -90), R[0], R[1], 0)];
}
function gsxArGuard() {
  var P = gsxPart().sdf("receiver", gsxArGuardBody(0, 3, 5.6), 0.4);
  var pins = gsxArGuardPins(5.6);
  return P.kit("steel", pins[0], pins[1]).out();
}
function gsxArGuardBow(t) {
  var moe = t === "moe", hw = moe ? 5.6 : 5.2;
  var P = gsxPart().sdf(moe ? "polymer" : "black", gsxArGuardBody(moe ? 7.5 : 5.5, moe ? 4.2 : 3.4, hw), 0.4);
  var pins = gsxArGuardPins(hw);
  return P.kit("steel", pins[0], pins[1]).out();
}

// ---------- upper receiver: one forged solid as well
// rotate a solid about the y axis by deg around (px, pz), in the same sense as the kit's Ku
function gsxRotY(s, deg, px, pz) {
  var t = deg * Math.PI / 180, c = Math.cos(t), si = Math.sin(t), b = s.b, xs = [], zs = [];
  for (var i = 0; i < 4; i++) {
    var X0 = i & 1 ? b[3] : b[0], Z0 = i & 2 ? b[5] : b[2], dx = X0 - px, dz = Z0 - pz;
    xs.push(px + dx * c + dz * si); zs.push(pz - dx * si + dz * c);
  }
  return {
    f: function (x, y, z) { var dx = x - px, dz = z - pz; return s.f(px + dx * c - dz * si, y, pz + dx * si + dz * c); },
    b: [Math.min.apply(null, xs), b[1], Math.min.apply(null, zs), Math.max.apply(null, xs), b[4], Math.max.apply(null, zs)]
  };
}
// forward assist: a point on its axis and its angle outwards. Along the axis, 0 is that point and negative runs
// back: the housing starts at the upper's rear face (-22), the cap stands behind it (to -35.7).
var GSX_AR_FA = [-176, -2.3, 16, 14];
function gsxArFaAt(s) { var A = GSX_AR_FA; return GSXS.move(gsxRotY(s, A[3], 0, 0), A[0], A[1], A[2]); }

function gsxArUpper2() {
  var G = GSXS, h = lo.UPPER_LEN, P = GSX_AR.port, C = GSX_AR.cover;
  // the tube the carrier runs in, a skirt as wide as the lower behind the magazine well, and the flat top under the rail
  var body = G.blend(1.5, G.cyl("x", -h, 0, 0, 0, 16.5, 0.7), G.box(-h, 0, -19.5, -4, -11.45, 11.45, 0.6), G.box(-h, 0, 10, 21, -10.6, 10.6, 0.6));
  // forward assist housing, from the rear face forward until it sinks into the wall, with the forged web under it
  var fa = gsxArFaAt(G.cyl("x", -22.2, 36, 0, 0, 7.4, 1.2));
  var faWeb = G.box(-196, -140, -12.5, 6, 8, 15.4, 2.4);
  // shell deflector behind the port: steep face towards the port, long tail back, top and bottom cut on a slope
  var dS = gsxShape([[-102, 12.5, 0.3], [-104, 24.3, 1.5], [-111.2, 25.5, 2.2], [-126, 15, 2]], 0, 0.3);
  var defl = G.inter(G.inter(G.extrudeY(dS, -3.6, 15.4, 1.2), G.plane(0, 0.753, 0.659, 23.5), 1.4), G.plane(0, -0.6, 0.8, 18.6), 1);
  // hinge lugs for the port cover, each on a small web, and the pin lugs underneath
  var lugs = [G.cyl("x", C[0] - 6.2, C[0] - 1.4, -10.4, 17, 2.95, 0.45), G.cyl("x", C[1] + 1.4, C[1] + 6.2, -10.4, 17, 2.95, 0.45),
    G.box(C[0] - 6.2, C[0] - 1.4, -13.6, -8.2, 10.5, 16.6, 0.6), G.box(C[1] + 1.4, C[1] + 6.2, -13.6, -8.2, 10.5, 16.6, 0.6)];
  var pinLug = function (x) { return G.blend(0.8, G.box(x - 7, x + 7, -27, -18, -5.5, 5.5, 1.2), G.cyl("z", -5.5, 5.5, x, -26, 5.4, 1)); };
  // the bump on the left where the cam pin turns
  var cam = G.box(-78, -44, 1.5, 12.5, -16.5, -12, 1.6);
  var solid = G.blend(3.2, body, fa, faWeb);
  solid = G.blend(2, solid, defl, cam);
  solid = G.blend(1.1, solid, lugs[0], lugs[1], lugs[2], lugs[3], pinLug(-14), pinLug(-181));
  solid = G.sub(solid, 0.3,
    G.cyl("x", -h - 2, 2, 0, 0, 13), G.box(-h - 2, 2, 9.6, 18.5, -8.8, 8.8, 0.3),              // carrier bore, charging-handle channel
    G.box(-150, -22, -26, -7, -9, 9, 0.4),                                                    // open underneath for the magazine and hammer
    G.box(P[0], P[1], -9.5, 5.5, 8, 26, 1.3),                                                 // ejection port
    gsxArFaAt(G.cyl("x", -30, -4, 0, 0, 5.6)),                                                // socket for the plunger
    G.cyl("z", -8, 8, -14, -26, 3.3), G.cyl("z", -8, 8, -181, -26, 3.3),                        // pivot and takedown pin holes
    G.cyl("x", C[0] - 8, C[1] + 8, -10.4, 17, 1.45));                                          // hinge rod
  return gsxPart().sdf("receiver", solid, 0.7)
    .kit("receiver", Gr(-194, -2, lo.RAIL_TOP, { phase: lo.RAIL_PHASE, neck: 9.2 }), it(15.9, 13, -1, 16, 0, 0, 48))
    .out();
}
// forward assist plunger: a round cap standing behind the housing, three grooves and a dished face, on its shaft
function gsxArFwdAssist() {
  var A = GSX_AR_FA, pr = [[-35.7, 0], [-35.3, 3.6], [-35.7, 4.4], [-35.1, 5.9], [-34.3, 6.9]];
  for (var k = 0; k < 3; k++) { var s = -33.7 + k * 1.5; pr.push([s, 6.9], [s + 0.2, 6.35], [s + 0.7, 6.35], [s + 0.9, 6.9]); }
  pr.push([-24.7, 6.9], [-24.1, 6.3], [-23.7, 5.3], [-5, 5.3], [-5, 0]);
  var g = fe(pr, 0, 0, 36);
  Rt(Ku(g, A[3]), A[0], A[1], A[2]);
  return new U().add("steel", g).build();
}
// ejection port cover, hanging open: stamped sheet with two pressed panels, the latch housing, rolled hinge knuckles,
// the hinge rod with its clip, and the door spring wound round the rod
function gsxArDustCover(style, mat) {
  var G = GSXS, C = GSX_AR.cover, x0 = C[0], x1 = C[1], c = (x0 + x1) / 2, m = mat || "receiver", hy = -10.4, hz = 17;
  var plate = G.blend(0.7, G.box(x0, x1, -29.5, -12, 16.5, 17.55, 0.45),
    G.cyl("x", x0, c - 9.8, hy, hz, 2.35, 0.35), G.cyl("x", c + 9.8, x1, hy, hz, 2.35, 0.35), G.box(c - 4.5, c + 4.5, -29.3, -22.8, 17.2, 19.5, 0.55));
  var cuts = [G.box(x0 + 3.5, c - 9.5, -27.5, -14.4, 17.2, 19, 0.9), G.box(c + 9.5, x1 - 3.5, -27.5, -14.4, 17.2, 19, 0.9)];
  if (style === "ribbed") { cuts = []; for (var n = x0 + 5; n < x1 - 6; n += 7) plate = G.blend(0.5, plate, G.box(n, n + 3, -27.4, -13.5, 17.2, 18.5, 0.6)); }
  var body = G.sub(plate, 0.35, cuts[0], cuts[1], G.cyl("y", -30.5, -27.5, c, 18.45, 1.05));
  var turn = function (g) { return Ft(g, 7, [0, hy, hz]); };
  var coil = [[c - 9.4, 0], [c - 9.4, 1.9]];
  for (var x = c - 9; x < c + 8.2; x += 1.15) coil.push([x, 1.95], [x + 0.3, 2.5], [x + 0.75, 2.5], [x + 1.05, 1.95]);
  coil.push([c + 9.4, 1.9], [c + 9.4, 0]);
  var p = gsxPart().sdf(m, body, 0.36, null, turn)
    .kit("steel", fe([[x0 - 7.6, 0], [x0 - 7.6, 2.1], [x0 - 6.6, 2.1], [x0 - 6.6, 1.4], [x1 + 6.4, 1.4], [x1 + 6.4, 1], [x1 + 6.9, 1], [x1 + 6.9, 1.4], [x1 + 7.7, 1.4], [x1 + 7.9, 0]], hy, hz, 16),
      it(2.5, 1, x1 + 6.35, x1 + 6.95, hy, hz, 14), fe(coil, hy, hz, 16),
      turn(z(c - 9.7, c - 8.8, -19.5, hy - 1.6, 17.55, 18.4, 0.3, 1)));
  return p.out();
}

// ---------- fire-control parts. The trigger is a solid shoe with a rounded face; the hammer, disconnector and
// selector keep their shapes and move to the measured pins.
function gsxArTrigShape(pts, r, mat) {
  var A = GSX_AR, dx = A.trig[0] + 100, dy = A.trig[1] + 36;
  // the blade hangs from just inside the receiver to a few millimetres above the guard
  var S = gsxShape(pts.map(function (p) { return [p[0] - 27, p[1] > -41.5 ? -43.6 : -47 + (p[1] + 41) * 1.1]; }), r, 0.15);
  return gsxPart().sdf(mat || "steel", GSXS.extrude(S, 3.3, 1.45), 0.3)
    .kit("steel", q(N([[-119, -39.5], [-88, -39.5], [-86, -33.5], [-96, -32], [-119, -35]].map(function (p) { return [p[0] + dx, p[1] + dy]; }), 1), -4.4, 4.4, 0.6))
    .out();
}
function gsxArTrigger(flat, mat) {
  return gsxArTrigShape(flat ? [[-96.5, -41], [-97.2, -67], [-101.4, -67.4], [-102.5, -41]]
    : [[-95.5, -41], [-98.6, -50], [-99.2, -58], [-96.4, -66.5], [-100.6, -67.4], [-104, -58], [-103.6, -50], [-102, -41]], flat ? 0.6 : 1.4, mat);
}
function gsxArTrigger2(style, mat) {
  var r = { sd3g: [[-96.5, -41], [-97, -63], [-95.2, -66.4], [-97.4, -68], [-101.6, -67.2], [-102.5, -41]], straight: [[-95.8, -41], [-99.4, -67.2], [-103.6, -66.8], [-101.8, -41]],
    g2s: [[-95, -41], [-99, -49], [-100.2, -58], [-97.6, -67.2], [-102, -68.4], [-105, -58], [-104, -49], [-101.6, -41]] }[style];
  return r ? gsxArTrigShape(r, 1, mat) : null;
}
// the hammer, cocked: turned a little further down than the app had it so that its hook still meets the disconnector
function gsxArHammer() {
  var A = GSX_AR, th = 5.4 * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
  var P = [[-75.5, -36], [-72.5, -29], [-78, -23.5], [-104, -20.5], [-113, -23], [-111, -28.5], [-88, -30], [-82, -37]].map(function (p) {
    var dx = p[0] + 79, dy = p[1] + 31; return [A.ham[0] + dx * c - dy * s, A.ham[1] + dx * s + dy * c];
  });
  return new U().add("steel", q(N(P, 1.6), -4, 4, 0.8)).build();
}
var gsxArBusy = 0;
// a part the app already draws well enough, moved to its measured place: the app's own builder is asked for the shape
function gsxArMoved(fn, dx, dy) {
  if (gsxArBusy) return null;
  var r; gsxArBusy = 1;
  try { r = fn(); } finally { gsxArBusy = 0; }
  r.forEach(function (e) { e.geo.translate(dx, dy, 0); e.geo.computeBoundingBox(); e.geo.computeBoundingSphere(); });
  return r;
}
function gsxArDisconnector() { return gsxArMoved(B6e, GSX_AR.trig[0] + 100, GSX_AR.trig[1] + 36); }
function gsxArSelector() { return gsxArMoved(z6e, GSX_AR.sel[0] + 141, GSX_AR.sel[1] + 32); }
function gsxArSelector2(t) { return gsxArMoved(function () { return Q6e(t); }, GSX_AR.sel[0] + 141, GSX_AR.sel[1] + 32); }

// ---------- pistol grips: drawn where they sit on the rifle. The straps and the base come from each style's side
// profile; the top is whatever the receiver leaves: the grip is cut by the lower's own outline, so it seats on the
// underside, fills in under the rear of the receiver where the style has a beavertail, and has a slot for the grip
// boss. Textured side panels, ribbed straps and a base-plate seam.
function gsxArGrip2(t, e, r, n, a, i) {
  var G = GSXS, A = GSX_AR;
  var pts = t.slice(0, t.length - 1), fl = pts.filter(function (p) { return p[0] > 0; }), bl = pts.filter(function (p) { return p[0] <= 0; });
  var tail = bl.some(function (p) { return p[1] > 15; }), rubber = a === "rubber", a2 = !tail && !rubber;
  var yb = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
  // the straps lean less than the nominal grip angle, the front one least: real grips widen towards the base
  var th = (n - (a2 ? 1 : 3.5)) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th), sh = a2 ? 0.03 : 0.11, xs = 0.95;
  var W0 = function (p, front) { var u = p[0] * xs + (front ? sh * Math.max(0, -p[1]) : 0); return [u * cs + p[1] * sn, -u * sn + p[1] * cs]; };
  // the front strap's top corner sits just behind the lug the guard is pinned to
  var f0 = W0([fl[0][0], 4], true), Mx = -150.6 - f0[0], My = A.seat - 0.7 - f0[1];
  var W = function (p, front) { var q = W0(p, front); return [q[0] + Mx, q[1] + My]; };
  var out = [];
  var up = W([fl[0][0], 30], true); out.push([up[0], up[1], 0]);                       // above the seat: the receiver cuts this away
  var fs = fl.filter(function (p) { return p[1] < 6; });
  fs.forEach(function (p, k) { var q = W(p, true); out.push([q[0], q[1], k === fs.length - 1 ? Math.max(e, 4) : Math.max(e, 9)]); });
  var bs = bl.filter(function (p) { return p[1] <= -10; });
  bs.forEach(function (p, k) { var q = W(p, false); out.push([q[0], q[1], k === 0 ? Math.max(e, 5) : Math.max(e, 10)]); });
  var lastB = bs[bs.length - 1];
  if (tail) {
    // beavertail: out from the back strap under the rear of the receiver
    var reach = 4 + Math.max.apply(null, bl.filter(function (p) { return p[1] > -10; }).map(function (p) { return lastB[0] - p[0]; }));
    var bt = W(lastB, false);
    out.push([bt[0] - reach, bt[1] + 6.5, 3.2], [bt[0] - reach + 0.8, -30, 0]);
  } else {
    var ub = W([lastB[0] + 2.5, 30], false); out.push([ub[0], ub[1], 0]);
  }
  var Sg = gsxShape(gsxFit(out, 0), 0, 0.3);
  // along the grip (0 at the top, negative downwards) and across it (positive towards the front strap)
  var loc = function (x, y) { var qx = x - Mx, qy = y - My; return [qx * cs - qy * sn, qx * sn + qy * cs]; };
  var wf = function (x, y) {
    var L = loc(x, y), u = L[0], v = L[1], bk = gsxSs(22, -22, u);
    var w = r * (0.78 + 0.22 * bk) * (1 + 0.05 * Math.exp(-(v + 50) * (v + 50) / 900) * bk) * (1 + 0.045 * gsxSs(yb + 22, yb + 2, v));
    return w + (r * 0.93 - w) * gsxSs(-20, -4, v);
  };
  var rf = function (x, y) { var v = loc(x, y)[1], w = wf(x, y); return Math.min(w * 0.8, (rubber ? 8.5 : 6.6) - 3.6 * gsxSs(-16, -2, v)); };
  var raw = G.extrude(Sg, wf, rf), low = gsxArLowerShape();
  // the receiver cuts the top; behind the seat the cut is rounded more, so a grip without a beavertail ends in a soft horn
  var body = {
    f: function (x, y, z) { return G.smax(raw.f(x, y, z), 0.2 - low.d(x, y), 1.2 + (tail ? 0 : 2.6 * gsxSs(-184, -190, x)) + 2.2 * gsxSs(-153.5, -148.5, x)); },
    b: raw.b
  };
  // base-plate seam: a fine groove round the grip, a few millimetres above the base
  var fb = W(fs[fs.length - 1], true), bb = W(bs[0], false);
  var bdx = fb[0] - bb[0], bdy = fb[1] - bb[1], bl2 = Math.hypot(bdx, bdy), bnx = -bdy / bl2, bny = bdx / bl2;
  if (bny < 0) { bnx = -bnx; bny = -bny; }
  var seam = { f: function (x, y, z) { var d = (x - bb[0]) * bnx + (y - bb[1]) * bny; return Math.max(Math.abs(d - 3.8) - 0.22, -(raw.f(x, y, z) + 0.4)); }, b: raw.b };
  var solid = G.sub(body, 0.25, gsxArBoss(0.3), rubber ? null : seam);
  // ribs across both straps (moulded grips), pebbling all over (rubber ones)
  var tex = rubber ? [1, 0, 1.6] : function (x, y, z, nx, ny, nz) {
    var v = loc(x, y)[1]; return Math.abs(nz) < 0.45 && v < -18 && v > yb + 9 ? [3, -th, 2.3] : null;
  };
  var P = gsxPart().sdf(a, solid, 0.8, { tex: tex, lip: 1.15 });
  if (i) {
    // side panels: the grip's own outline drawn in a little, from under the top band to above the base
    var padD = function (x, y) { var v = loc(x, y)[1]; return G.smax(Sg.d(x, y) + 5.5, Math.max(v + 22, yb + 7 - v), 3); };
    var wmax = r * 1.12, sb = Sg.b;
    var pad = function (side) {
      return {
        f: function (x, y, z) { var zz = z * side, d = raw.f(x, y, zz) - 0.3, fl2 = (wf(x, y) - 3.6) - zz; return G.smax(G.smax(d, padD(x, y), 0.3), fl2, 0.2); },
        b: side > 0 ? [sb[0], sb[1], r * 0.45, sb[2], Math.min(sb[3], A.seat - 14), wmax + 1] : [sb[0], sb[1], -wmax - 1, sb[2], Math.min(sb[3], A.seat - 14), -r * 0.45]
      };
    };
    var ptex = a2 ? [2, Math.PI / 2 - th, 2.1] : [1, 0, i === "rubber" ? 1.2 : 0.85];
    P.sdf(i, pad(1), 0.55, { tex: ptex }).sdf(i, pad(-1), 0.55, { tex: ptex });
  }
  return P.out();
}
