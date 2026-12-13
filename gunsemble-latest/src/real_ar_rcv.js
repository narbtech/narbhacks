// Gunsemble photoreal pass (2026-12-10): AR-15 receivers and their small parts, second build.
// The lower is one forged solid (signed-distance model): a framed panel on each side of the magazine well, a
// fence round the magazine button, bosses round the pins, a flared and funnelled well mouth, guard ears and the
// receiver-extension ring blended in. Pin positions, the deck line and every pocket are where they were, so fit,
// explode and x-ray behave as before. Pins, catches and guards are real shapes instead of discs and bars.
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
var GSX_AR_GF = [-62, -73.2], GSX_AR_GR = [-122, -68.4];      // trigger-guard pins: front (unchanged) and rear

function gsxArLower2() {
  var G = GSXS;
  var S = gsxShape([[2, -19.5, 0.8], [6, -23, 2], [6, -32, 2], [4.6, -84, 1.2], [-62.5, -73.4, 1], [-62.5, -46, 2.2], [-108, -46, 5],
    [-116.5, -62, 4], [-118.2, -72.4, 2.6], [-126, -71.2, 2.6], [-131, -62, 2], [-152, -55, 2.5], [-160, -40, 3], [-196, -36, 8], [-214, -22, 4],
    [-214, -14.8, 0], [-198.2, -14.8, 0], [-198.2, -19.5, 0]], 0, 0.3);
  var dMouth = function (x, y) { return (x + 62.5) * 0.1561 + (y + 73.4) * 0.9877; };       // height above the well's mouth
  var common = function (x, y) {
    var w = 11.2 + 2.7 * gsxSs(-67, -60.5, x);
    w += 1.4 * gsxSs(-184, -200, x);                                                        // swell into the extension ring
    // a shallow panel let into each side of the well, leaving a frame round it and a boss round the pivot pin
    var dP = Math.max(gsxRRd(x, y, -27, -51, 24.5, 20, 4), 8.5 - dMouth(x, y), 7.4 - Math.hypot(x + 14, y + 26));
    w -= 0.6 * gsxSs(0.9, -0.9, dP);
    w += 0.9 * gsxSs(1.2, -0.8, Math.hypot(x + 181, y + 26) - 8.5);                          // takedown-pin boss
    w += 0.45 * gsxSs(0.8, -0.5, Math.hypot(x + 141, y + 32) - 7.6);                         // selector boss
    return w;
  };
  var body = gsxSlab(S, common, common, function (x, y) { return 0.35 + 0.9 * gsxSs(-21, -25, y); });
  var rr4 = function (cx, cy, hx, hy, r) { return gsxShape([[cx - hx, cy - hy, r], [cx + hx, cy - hy, r], [cx + hx, cy + hy, r], [cx - hx, cy + hy, r]], 0, 0.3); };
  // the fence: a raised rim round the magazine button; on the left a pedestal under the bolt catch
  var fence = G.extrude(rr4(-69, -40.2, 10.7, 8.3, 5.2), 2.75, 0.55, 11.75);
  var pedestal = G.box(-75.5, -54.5, -43, -15, -13.9, -9, 1.1);
  var ears = [G.box(-67.5, -57.6, -77, -68.2, 5.9, 10.6, 1.4), G.box(-67.5, -57.6, -77, -68.2, -10.6, -5.9, 1.4)];
  var lip = G.rotZ(G.box(-63.8, 6.7, -73.4, -68.8, -15.1, 15.1, 1.7), -8.98, -62.5, -73.4);
  var rib = G.box(4.2, 7.3, -81, -37, -4.2, 4.2, 1.3);
  var tower = G.cyl("x", -214, -198.2, 0, 0, 17.2, 1);
  var solid = G.blend(4.5, G.blend(2.4, G.blend(1.6, G.blend(0.9, body, fence, pedestal), ears[0], ears[1]), lip, rib), tower);
  // the magazine well, widening over the last few millimetres into a funnel
  var well = {
    f: function (x, y, z) {
      var fl = 0.62 * Math.max(0, 2.8 - dMouth(x, y));
      return Math.max(Math.abs(z) - 11.3 - fl, x - 2.5 - fl, -58.5 - fl - x, y - 5, -112 - y);
    },
    b: [-61, -112, -13.5, 5, 5, 13.5]
  };
  var Fp = GSX_AR_GF, Rp = GSX_AR_GR;
  solid = G.sub(solid, 0.25, well,
    G.box(-152, -66, -43.5, 5, -8.3, 8.3, 0.5), G.box(-110, -86, -62, -40, -3.7, 3.7, 0.4), G.box(-193, -171, -31, 5, -6.6, 6.6, 0.5),
    G.box(-198.2, 20, -19.5, 60, -40, 40), G.cyl("x", -220, -196, 0, 0, 14.6),
    G.box(Rp[0] - 6.5, Rp[0] + 8.5, -80, -63.2, -5.75, 5.75, 0.3),
    G.cyl("z", -20, 20, -14, -26, 3.3), G.cyl("z", -20, 20, -181, -26, 3.3), G.cyl("z", -20, 20, -141, -32, 4.9),
    G.cyl("z", -20, 20, -79, -31, 2.1), G.cyl("z", -20, 20, -100, -36, 2.1),
    G.cyl("z", -20, 20, Fp[0], Fp[1], 1.6), G.cyl("z", -20, 20, Rp[0], Rp[1], 1.6), G.cyl("z", 5, 20, -69, -40.2, 2.3),
    G.extrude(rr4(-69, -40.2, 8.35, 5.95, 4.4), 1.6, 0, 13.7), G.box(-68, -45, -44.4, -36.2, -16, -12.3, 0.4));   // button pocket, catch-bar slot
  return gsxPart().sdf("receiver", solid, 0.68, { lip: 1.12 })
    .kit("steelBright", Q(1.4, -11.85, -11.2, -113, -32, 12), q(N([[-143.6, -21.6], [-138.4, -21.6], [-141, -25.6]]), -11.85, -11.2))
    .out();
}
// pivot and takedown pins: the head on the right is a low disc with a chamfer and a dimple, the left end is flush
function gsxArPin(t, e) {
  return new U().add("steel", gsxTurnZ([[-e - 0.25, 0], [-e - 0.25, 1], [-e - 0.6, 1.4], [-e - 0.6, 2.6], [-e - 0.1, 3.15], [e, 3.15], [e, 4.75], [e + 1.7, 4.75],
    [e + 2.3, 4.15], [e + 2.4, 1.6], [e + 1.95, 1.15], [e + 1.95, 0]], t, -26, 32)).build();
}
// trigger and hammer pins: plain ground pins, a touch proud of the walls, ends chamfered
function gsxArFcPins() {
  var p = [[-11.5, 0], [-11.5, 1.5], [-11.15, 1.95], [11.15, 1.95], [11.5, 1.5], [11.5, 0]];
  return new U().add("steel", gsxTurnZ(p, -100, -36, 18), gsxTurnZ(p, -79, -31, 18)).build();
}
// magazine catch: an oval grooved button in the fence on the right, its shaft, and the catch bar let into the left side
function gsxArMagCatch() {
  var ob = function (x0, x1, y0, y1) { var r = (y1 - y0) / 2 - 0.01; return N([[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]]); };
  var t = new U().add("steel", q(ob(-76, -62, -44.7, -35.7), 12, 15.2, 0.45, 2), Q(2, -13.2, 12.2, -69, -40.2, 12), z(-67.5, -46, -43.7, -36.9, -13.3, -12.3, 0.45));
  for (var i = 0; i < 5; i++) { var y = -43.55 + i * 1.6, inset = i === 0 || i === 4 ? 3.2 : 1.6; t.add("steel", z(-76 + inset, -62 - inset, y, y + 0.85, 15.1, 15.55, 0.2, 1)); }
  return t.build();
}
// bolt catch: a ribbed paddle above the pivot and a smaller ribbed pad below it
function gsxArBoltCatch() {
  var t = new U().add("steel", q(N([[-71, -10.5], [-58, -10.5], [-58, -23.5], [-61.5, -25.5], [-61.5, -30.5], [-60, -32], [-60, -39.5], [-69, -39.5], [-69, -32],
    [-67.5, -30.5], [-67.5, -25.5], [-71, -23.5]], 1.5), -17.4, -14.4, 0.6, 2), le(1.2, -70.5, -58.5, -28, -14.6, 10));
  for (var i = 0; i < 4; i++) t.add("steel", z(-70, -59, -13.6 - i * 2.6, -12.5 - i * 2.6, -17.95, -17.3, 0.25, 1));
  for (var j = 0; j < 2; j++) t.add("steel", z(-68.2, -60.8, -35.3 - j * 2.5, -34.2 - j * 2.5, -17.95, -17.3, 0.25, 1));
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
  return [Q(1.5, -e, e, F[0], F[1], 10), Rt(Ku(it(1.5, 0.8, -e, e, 0, 0, 12), -90), R[0], R[1], 0)];
}
function gsxArGuard() {
  var P = gsxPart().sdf("receiver", gsxArGuardBody(0, 3, 5.6), 0.4);
  var pins = gsxArGuardPins(5.6);
  return P.kit("steel", pins[0], pins[1]).out();
}
function gsxArGuardBow(t) {
  var moe = t === "moe", hw = moe ? 5.8 : 5.2;
  var P = gsxPart().sdf(moe ? "polymer" : "black", gsxArGuardBody(moe ? 7.5 : 5.5, moe ? 4.2 : 3.4, hw), 0.4);
  var pins = gsxArGuardPins(hw);
  return P.kit("steel", pins[0], pins[1]).out();
}

// ---------- upper receiver, second build: one forged solid as well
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
var GSX_AR_FA = [-160, 1.5, 17.5, 20];      // forward assist: where its axis starts and its angle outwards
function gsxArFaAt(s) { var A = GSX_AR_FA; return GSXS.move(gsxRotY(s, A[3], 0, 0), A[0], A[1], A[2]); }

function gsxArUpper2() {
  var G = GSXS, h = lo.UPPER_LEN;
  // the tube the carrier runs in, a skirt as wide as the lower behind the magazine well, and the flat top under the rail
  var body = G.blend(1.5, G.cyl("x", -h, 0, 0, 0, 16.5, 0.7), G.box(-h, 0, -19.5, -4, -11.45, 11.45, 0.6), G.box(-h, 0, 10, 21, -10.6, 10.6, 0.6));
  // forward assist housing with the forged web under and ahead of it
  var fa = gsxArFaAt(G.cyl("x", -22, 12, 0, 0, 7.4, 1.2));
  var faWeb = G.box(-181, -150, -11.5, 8, 8, 15.4, 2.4);
  // shell deflector: steep face towards the port, long tail back into the forward assist, top and bottom cut on a slope
  var dS = gsxShape([[-127.4, 12.5, 0.3], [-129.4, 24.3, 1.5], [-136.6, 25.5, 2.2], [-151.5, 15, 2]], 0, 0.3);
  var defl = G.inter(G.inter(G.extrudeY(dS, -7.8, 9.8, 1.2), G.plane(0, 0.753, 0.659, 19.75), 1.4), G.plane(0, -0.6, 0.8, 21.6), 1);
  // hinge lugs for the port cover, each on a small web, and the pin lugs underneath
  var lugs = [G.cyl("x", -131.2, -126.4, -10.4, 17, 2.95, 0.45), G.cyl("x", -53.6, -48.8, -10.4, 17, 2.95, 0.45),
    G.box(-131.2, -126.4, -13.6, -8.2, 10.5, 16.6, 0.6), G.box(-53.6, -48.8, -13.6, -8.2, 10.5, 16.6, 0.6)];
  var pinLug = function (x) { return G.blend(0.8, G.box(x - 7, x + 7, -27, -18, -5.5, 5.5, 1.2), G.cyl("z", -5.5, 5.5, x, -26, 5.4, 1)); };
  // the bump on the left where the cam pin turns
  var cam = G.box(-78, -44, 1.5, 12.5, -16.5, -12, 1.6);
  var solid = G.blend(3.2, body, fa, faWeb);
  solid = G.blend(2, solid, defl, cam);
  solid = G.blend(1.1, solid, lugs[0], lugs[1], lugs[2], lugs[3], pinLug(-14), pinLug(-181));
  solid = G.sub(solid, 0.3,
    G.cyl("x", -h - 2, 2, 0, 0, 13), G.box(-h - 2, 2, 9.6, 18.5, -8.8, 8.8, 0.3),              // carrier bore, charging-handle channel
    G.box(-150, -24, -26, -7, -9, 9, 0.4),                                                    // open underneath for the magazine and hammer
    G.box(-126, -54, -9.5, 5.5, 8, 26, 1.3),                                                  // ejection port
    gsxArFaAt(G.cyl("x", -24, -6, 0, 0, 5.5)),                                                // socket for the plunger
    G.cyl("z", -8, 8, -14, -26, 3.3), G.cyl("z", -8, 8, -181, -26, 3.3),                        // pivot and takedown pin holes
    G.cyl("x", -133, -47, -10.4, 17, 1.45));                                                  // hinge rod
  return gsxPart().sdf("receiver", solid, 0.7)
    .kit("receiver", Gr(-194, -2, lo.RAIL_TOP, { phase: lo.RAIL_PHASE, neck: 9.2 }), it(15.9, 13, -1, 16, 0, 0, 48))
    .out();
}
// forward assist plunger: a shaft in its socket and a round cap with three grooves and a dished face
function gsxArFwdAssist() {
  var A = GSX_AR_FA, g = fe([[-37.7, 0], [-37.3, 3.6], [-37.7, 4.4], [-37.1, 5.9], [-36.3, 6.9], [-35.7, 6.9], [-35.5, 6.35], [-35, 6.35], [-34.8, 6.9],
    [-34.2, 6.9], [-34, 6.35], [-33.5, 6.35], [-33.3, 6.9], [-32.7, 6.9], [-32.5, 6.35], [-32, 6.35], [-31.6, 6.9], [-31.2, 6.9], [-30.6, 5.2], [-17, 5.2], [-17, 0]], 0, 0, 36);
  Rt(Ku(g, A[3]), A[0], A[1], A[2]);
  return new U().add("steel", g).build();
}
// ejection port cover, hanging open: stamped sheet with two pressed panels, the latch housing, rolled hinge knuckles,
// the hinge rod with its clip, and the door spring wound round the rod
function gsxArDustCover(style, mat) {
  var G = GSXS, m = mat || "receiver", hy = -10.4, hz = 17;
  var plate = G.blend(0.7, G.box(-125, -55, -26.5, -12, 16.5, 17.55, 0.45),
    G.cyl("x", -125, -103.5, hy, hz, 2.35, 0.35), G.cyl("x", -76.5, -55, hy, hz, 2.35, 0.35), G.box(-94.5, -85.5, -26.3, -20.6, 17.2, 19.5, 0.55));
  var cuts = [G.box(-121.5, -98, -24.6, -14.4, 17.2, 19, 0.9), G.box(-82, -58.5, -24.6, -14.4, 17.2, 19, 0.9)];
  if (style === "ribbed") { cuts = []; for (var n = -120; n < -60; n += 7) plate = G.blend(0.5, plate, G.box(n, n + 3, -24.5, -13.5, 17.2, 18.5, 0.6)); }
  var body = G.sub(plate, 0.35, cuts[0], cuts[1], G.cyl("y", -27.5, -24.5, -90, 18.45, 1.05));
  var turn = function (g) { return Ft(g, 7, [0, hy, hz]); };
  var coil = [[-102.6, 0], [-102.6, 1.9]];
  for (var x = -102.2; x < -77.6; x += 1.15) coil.push([x, 1.95], [x + 0.3, 2.5], [x + 0.75, 2.5], [x + 1.05, 1.95]);
  coil.push([-77.4, 1.9], [-77.4, 0]);
  var p = gsxPart().sdf(m, body, 0.36, null, turn)
    .kit("steel", fe([[-132.6, 0], [-132.6, 2.1], [-131.6, 2.1], [-131.6, 1.4], [-48.6, 1.4], [-48.6, 1], [-48.1, 1], [-48.1, 1.4], [-47.3, 1.4], [-47.1, 0]], hy, hz, 16),
      it(2.5, 1, -48.65, -48.05, hy, hz, 14), fe(coil, hy, hz, 16),
      turn(z(-103, -102.1, -19.5, hy - 1.6, 17.55, 18.4, 0.3, 1)));
  return p.out();
}

// ---------- pistol grips, second build: drawn where they sit on the rifle, so the top follows the receiver. The
// straps and the base come from each style's side profile; the top is the same for all: side ears beside the
// receiver's grip boss, a slot for it between them, a shelf under the trigger guard and (where the style has one)
// a beavertail tucked under the rear of the receiver. Textured side panels, ribbed straps and a base-plate seam.
function gsxArGrip2(t, e, r, n, a, i) {
  var G = GSXS, rk = n * Math.PI / 180, cs = Math.cos(rk), sn = Math.sin(rk);
  var W = function (p) { return [p[0] * cs + p[1] * sn - 140, -p[0] * sn + p[1] * cs - 58.5]; };
  var body0 = t.slice(0, t.length - 1), front = body0.filter(function (p) { return p[0] > 0; }).map(W), back = body0.filter(function (p) { return p[0] <= 0; });
  var tail = back.some(function (p) { return p[1] > 15; }), rubber = a === "rubber", yb = Math.min.apply(null, t.map(function (p) { return p[1]; }));
  back = back.map(W).filter(function (p) { return p[1] < -60; });
  var fr = front.filter(function (p) { return p[1] < -78; });
  var out = [[-124.5, -61.8, 2.5], [-124.9, -70.5, 2.5]];
  if (!fr.length || fr[0][1] < -88) out.push([-129.2, -82.5, 14]);
  fr.forEach(function (p, k) { out.push([p[0], p[1], k === fr.length - 1 ? Math.max(e, 4) : Math.max(e, 9)]); });
  back.forEach(function (p, k) { out.push([p[0], p[1], k === 0 ? Math.max(e, 5) : Math.max(e, 12)]); });
  (tail ? [[-171.8, -50, 9], [-175.8, -40.8, 3], [-172.8, -36.4, 2.5], [-161.6, -37.6, 2], [-155.5, -50.2, 3]]
    : [[-167.2, -52, 7], [-166, -41.2, 2], [-160.8, -39.2, 1.5], [-155.5, -50.2, 3]]).forEach(function (p) { out.push(p); });
  out.push([-131.5, -57.8, 1.5]);
  var S = gsxShape(out, 0, 0.3);
  // along the grip (0 at the mount, negative downwards) and across it (positive towards the front strap)
  var ly = function (x, y) { return (x + 140) * sn + (y + 58.5) * cs; }, lx = function (x, y) { return (x + 140) * cs - (y + 58.5) * sn; };
  var wf = function (x, y) {
    var v = ly(x, y), u = lx(x, y), bk = gsxSs(20, -22, u);
    var w = r * (0.75 + 0.25 * bk) * (1 + 0.05 * Math.exp(-(v + 50) * (v + 50) / 900) * bk) * (1 + 0.045 * gsxSs(yb + 22, yb + 2, v));
    return w + (r - w) * gsxSs(-18, -3, v);
  };
  var rf = function (x, y) { var v = ly(x, y), w = wf(x, y); return Math.min(w * 0.8, (rubber ? 8.5 : 6.6) - 3.6 * gsxSs(-16, -2, v)); };
  var body = G.extrude(S, wf, rf);
  // the receiver's grip boss and the web behind the trigger guard sit in a slot between the ears
  var slot = G.extrude(gsxShape([[-131, -62.2], [-152, -55.2], [-160, -40.2], [-198, -36], [-198, -20], [-108, -20], [-112.5, -62.5], [-118, -73.2], [-126.4, -71.8]], 0.6, 0.3), 11.6, 0.2);
  // base-plate seam: a fine groove round the grip, a few millimetres above the base
  var fb = front[front.length - 1], bb = W(body0.filter(function (p) { return p[0] <= 0; })[0]);
  var bdx = fb[0] - bb[0], bdy = fb[1] - bb[1], bl = Math.hypot(bdx, bdy), bnx = -bdy / bl, bny = bdx / bl;
  if (bny < 0) { bnx = -bnx; bny = -bny; }
  var seam = { f: function (x, y, z) { var d = (x - bb[0]) * bnx + (y - bb[1]) * bny; return Math.max(Math.abs(d - 3.8) - 0.22, -(body.f(x, y, z) + 0.4)); }, b: body.b };
  var solid = G.sub(body, 0.25, slot, rubber ? null : seam);
  // ribs across both straps (moulded grips), pebbling all over (rubber ones)
  var tex = rubber ? [1, 0, 1.5] : function (x, y, z, nx, ny, nz) {
    var v = ly(x, y); return Math.abs(nz) < 0.45 && v < -16 && v > yb + 9 ? [3, -rk, 2.3] : null;
  };
  var P = gsxPart().sdf(a, solid, 0.8, { tex: tex, lip: 1.15 });
  if (i) {
    var m = (yb + 14) / -82;
    var pp = [[12.5, -13], [14, -40], [12.5, -82], [-15.5, -84], [-18.5, -48], [-17, -15]].map(function (p) { return W([p[0], p[1] < -12 ? -12 + (p[1] + 12) * m : p[1]]); });
    var PS = gsxShape(pp, 3.5, 0.3), pb = PS.b, wmax = r * 1.1;
    var pad = function (side) {
      return {
        f: function (x, y, z) { var zz = z * side, d = body.f(x, y, zz) - 0.32, fl = (wf(x, y) - 3.6) - zz; return G.smax(G.smax(d, PS.d(x, y), 0.3), fl, 0.2); },
        b: side > 0 ? [pb[0], pb[1], r * 0.45, pb[2], pb[3], wmax + 1] : [pb[0], pb[1], -wmax - 1, pb[2], pb[3], -r * 0.45]
      };
    };
    var ptex = n === 26 ? [2, -rk, 2.1] : [1, 0, i === "rubber" ? 1.3 : 0.95];
    P.sdf(i, pad(1), 0.55, { tex: ptex }).sdf(i, pad(-1), 0.55, { tex: ptex });
  }
  return P.out();
}
