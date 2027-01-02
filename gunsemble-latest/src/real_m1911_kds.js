// ---- Kimber KDS9c (featured build kimber-kds9c-black, 2026-12-24). The platform drew it on its 2011 frame: a steel
// upper with a rail on a grey polymer grip module. Kimber's KDS9c is one 7075 aluminum frame machined from billet,
// "taking cues from the Model 1911 including an upswept beavertail" (Guns & Ammo), with no rail (the rail came with the
// later KDS9c Rail). Drawn here from Kimber's three-quarter photo of the right side (shape only: no markings, serials or
// logos) and the reviews: the 1911's outline and round trigger guard, the frame undercut behind the guard; the
// beavertail part of the frame ("doesn't move and is not a safety", Guns & Ammo); the long plain dust cover (on the
// photo it ends about 15 mm short of the muzzle); the grip widened below the levers for the 15-round magazine; a
// scalloped front strap and a rounded, scalloped mainspring housing; thin gray and black G10 panels ("less aggressive
// than checkering") with one screw each. Kimber's figures: 7.75" long, 5.35" high, 1.33" wide (Pew Pew Tactical).
// Grip coordinates as in real_m1911.js: ti(t, e), t down the grip from the front strap's top, e back from the strap.
var GSX_KDS = {
  gEnd: 84.5,         // the butt line (the 1911's is 88): Kimber's 5.35" height with the 15-round magazine's tall pad
  wGrip: 12.8,        // the grip's half width below the levers: the double-stack well (10.95) in 1.85 mm walls
  well: 10.95,
  wCatch: 12.85,      // the magazine catch's button sits on the wide grip
  chan: 9.65,         // the mainspring housing's channel between the walls (the housing is 9.6, as wide as the frame)
  dust: 28,           // the dust cover runs this much past the 1911's
  pT: 3.0,            // the G10 sheet: about 31.6 mm across the panels
  screw: [26.5, 44],  // the panel's one screw [e, t]
  txt: "Kimber's one-piece 7075 aluminum frame, machined from billet: the serialised part. The grip is wide for the double-stack magazine, the beavertail is part of the frame (it doesn't move and is not a safety), and the long dust cover has no rail.",
  mshTxt: "Rounded, scalloped back strap under the beavertail. It holds the mainspring that drives the hammer, and slides off downward once its pin is out."
};
function gsxKdsTry(name, fn) { return gsxPs90Try("kds-" + name, fn); }
// the grip's wide block, in grip coordinates [e, t, corner radius]: its top runs under the slide stop and the thumb
// safety, rising a little to the rear, and steps down in front of the safety's plate to the walls' rear edge
function gsxKdsTop(e) { return -1.5 + (e + 6) * 0.123; }
function gsxKdsBlockPts() {
  var K = GSX_KDS, eB = GSX_M.eFrame, tB = K.gEnd + 0.164 * eB;
  return [[-6, gsxKdsTop(-6), 0.6], [38, gsxKdsTop(38), 1.5], [41, 14, 3], [eB, 23, 1], [eB, tB, 6], [0, K.gEnd, 1.5], [0, 29.4, 2], [-6, 17]];
}
function gsxKdsFrame(r) {
  r = r ?? gn.FRAME_FRONT;
  var G = GSXS, M = GSX_M, n = gn, K = GSX_KDS, gEnd = K.gEnd, GT = gsxM1911GT, GE = gsxM1911GE;
  var xf = r + K.dust, top = n.FRAME_TOP, W = M.fw, cyT = M.tunY, R = M.dcR, yb = cyT - R, eB = M.eFrame, tB = gEnd + 0.164 * eB;
  var P = function (t, e, rr) { var p = ti(t, e); return rr === undefined ? p : [p[0], p[1], rr]; };
  // the side outline: the 1911's top, the platform's beavertail and the web under it (here machined with the frame),
  // the back strap down to the housing, the walls' rear edge to a rounded heel, the butt, the front strap, the round
  // guard undercut where it meets the strap, the long round dust cover
  var outer = [[xf, top, 0.5], [-0.6, top, 0.6], [-2.1, -17.4, 1.5],
    [-4.6, -19.8, 1], [-10, -21.3], [-14, -22.2], [-20, -23.2], [-27.9, -24.3, 1.4], [-29.5, -25.6, 1.2], [-28.1, -27.2, 1.2], [-18, -30.5], [-12.5, -31.8],
    [-10.1, -31.5, 3], [-5.5, -33.8], [-2.8, -36.3], [-1.1, -39.4], [-0.4, -41.9], [-0.4, -45.9], [-1.2, -49], P(46.9, 50.7, 0.6), P(46.9, eB, 0.4),
    P(tB, eB, 6), P(gEnd, 0, 1.5), P(29.4, 0, 2.2), [48.5, -58.4, 1.5], [51.8, -56.9, 1], [55, -56.5, 1], [58.4, -56.3, 1], [63, -56.2], [84.3, -56, 2],
    [88.3, -54.5, 1], [90.1, -53.2, 1], [92.3, -50.8, 1], [94.1, -47.4, 1.5], [95, -42.6, 2], [95.2, -36.5, 2], [96.5, -33.5, 1], [97.4, -32.2, 1], [99.8, -30.1, 1], [101.6, -29, 1],
    [105.1, yb + 0.3, 3], [112, yb, 4], [xf, yb, 1.2]];
  var hole = [[88.1, -32.7, 1], [85, -30.8, 1], [82.4, -29.8, 1], [69.7, -29.5], [62.4, -29.5, 1.5], [55.6, -45, 4.5], [57.6, -50.2, 4], [64.5, -53.9, 5], [81, -53.9],
    [85.5, -52.7, 1], [87.9, -51.3, 1], [89.2, -50, 1], [91, -47.3, 1], [91.9, -45.1, 1], [92.3, -43.1, 1], [92.3, -40.1, 1], [91.9, -38.3, 1], [91.2, -36.4, 1], [89.6, -34.2, 1]];
  var S = G.shape([G.fillet(outer), G.fillet(hole)], 0.25);
  var gz = function (x, y) { return Math.max(gsxSs(-52.4, -54.6, y) * gsxSs(55, 60.5, x), gsxSs(89.3, 91.8, x) * gsxSs(-28.4, -31.4, y)); };
  var wf = function (x, y) {
    var w = W + 1.3 * gsxSs(-12.5, -18, x) * gsxSs(-32.5, -31, y);              // the beavertail's tail, 21.8 mm across
    if (y < cyT && x > 96) { var dy = y - cyT; w = W + (Math.min(Math.sqrt(Math.max(R * R - dy * dy, 25)), W) - W) * gsxSs(96, 104.5, x); }
    return Math.min(w, W + (5 - W) * gz(x, y));
  };
  var rf = function (x, y) {
    if (y > top - 1.5) return 0.45;                                              // the rails stay crisp
    var rr = 1.2, ee = GE(x, y), tt = GT(x, y);
    if (x > 96 && y < -20) rr = 3.2;                                             // the dust cover's round bottom
    else if (x > 58 && y < -25) rr = 3;                                          // under the trigger
    else if (x < -3 || ee > 46) rr = 1.6 + 1.4 * gsxSs(28, 34, tt) * gsxSs(46, 48.5, ee);   // the beavertail; the back strap rounder
    return rr + (1.2 - rr) * gz(x, y);
  };
  var main = G.extrude(S, wf, rf);
  var B = G.shape([G.fillet(gsxKdsBlockPts().map(function (p) { return P(p[1], p[0], p[2]); }))], 0.25);
  var rb = function (x, y) {
    var tt = GT(x, y), ee = GE(x, y), rr = 1.5;
    rr = rr + (5 - rr) * gsxSs(9, 3, ee) * gsxSs(25, 31, tt);                    // the front strap is round
    rr = rr + (1.1 - rr) * gsxSs(gEnd - 3, gEnd + 1, tt - 0.164 * ee);          // the butt's edge
    rr = rr + (0.7 - rr) * gsxSs(36, 38.5, ee) * gsxSs(25, 22, tt);              // and where it steps down in front of the safety
    return rr + (0.7 - rr) * gsxSs(gsxKdsTop(ee) + 2.5, gsxKdsTop(ee) + 0.5, tt);  // the step under the levers is crisp
  };
  var block = G.extrude(B, K.wGrip, rb);
  // the magazine well: single column under the feed lips, wide below them, a bevel at the mouth
  var q4 = [ti(-46, -6), ti(-46, 44), ti(tB + 4, -6), ti(tB + 4, 44)], xs = q4.map(function (p) { return p[0]; }), ys = q4.map(function (p) { return p[1]; });
  var mw = {
    f: function (x, y, z) {
      var tt = GT(x, y), ee = GE(x, y), fl = gsxSm((tt - 0.164 * ee - (gEnd - 4.5)) / 5);
      var de = Math.max((2.3 - 1.1 * fl) - ee, ee - (38.1 + 0.7 * fl));
      var dz = Math.abs(z) - (7.15 + (K.well - 7.15) * gsxSs(-34.5, -38.5, y) + 0.6 * fl), dt = -45 - tt;
      var ox = Math.max(de, 0), oz = Math.max(dz, 0), ot = Math.max(dt, 0);
      return Math.sqrt(ox * ox + oz * oz + ot * ot) + Math.min(Math.max(de, dz, dt), 0);
    },
    b: [Math.min.apply(null, xs) - 1, Math.min.apply(null, ys) - 1, -12, Math.max.apply(null, xs) + 1, Math.max.apply(null, ys) + 1, 12]
  };
  var chan = G.extrude(G.shape([[P(46.9, 39.2), P(46.9, 62), P(tB + 12, 62), P(tB + 12, 39.2)]], 0.3), K.chan, 0.3);
  var cuts = [mw, chan,
    G.extrude(G.shape([G.fillet(hole)], 0.25), 15, 0),                                         // the guard's opening through the wide grip too
    G.extrude(G.shape([[[4, -25.4], [-2.6, -24], [-7, -22.4], [-10.3, -20.7], [-12.2, -20.1], [-14.8, -19.9], [-16, -19.9], [-16, -8], [4, -8]]], 0.3), 4.4, 0.4),  // the hammer's room in the beavertail
    G.box(-3, 14, -32, -10, -3.95, 3.95, 0.3),                                                  // hammer slot between the ears
    G.box(50, 64, -47.6, -30, -4.25, 4.25, 0.4),                                                // trigger slot
    G.ellipsoid(65, -38.5, 13.6, 10.5, 11.5, 6.4), G.ellipsoid(65, -38.5, -13.6, 10.5, 11.5, 6.4),   // reliefs behind the trigger
    G.box(-2, 98, -17.4, -15.8, 8.25, 11, 0), G.box(-2, 98, -17.4, -15.8, -11, -8.25, 0),       // slide rail grooves
    G.box(62, 101, -25.5, -8, -6.3, 6.3, 1),                                                    // room for the barrel's lug and link
    G.box(99, xf + 3, cyT, -8, -7.95, 7.95, 0), G.cyl("x", 99, xf + 3, cyT, 0, 7.95, 0),        // spring tunnel
    G.cyl("z", -14, 14, 49, -47.8, 3.75, 0), G.cyl("z", -11, 11, n.STOP_PIN[0], n.STOP_PIN[1], 2.5, 0)];
  // the front strap's scallops: shallow round grooves across it, about 3 mm apart (Kimber's photo)
  for (var t = 33.5; t < gEnd - 3; t += 2.95) { var c = ti(t, -0.6); cuts.push(G.cyl("z", -14, 14, c[0], c[1], 1.15, 0)); }
  var s = G.sub.apply(null, [G.blend(0.8, main, block), 0.35].concat(cuts));
  var pin = P(gEnd + 0.164 * 43 - 5.5, 43);
  return gsxPart().sdf("metal", s, 0.5, { lip: 1.9 }).kit("steel", Q(2, -K.wGrip - 0.03, K.wGrip + 0.03, pin[0], pin[1], 14)).out();
}
// ---- the mainspring housing: the lower back strap in the channel, rounded across and scalloped like the front strap,
// its foot rounded with the heel
function gsxKdsMsh(gEnd) {
  gEnd = gEnd ?? GSX_KDS.gEnd;
  var G = GSXS, K = GSX_KDS, eb = 50.7, te = function (e) { return gEnd + 0.164 * e; };
  var Sh = G.shape([G.fillet([[39.2, 46.9, 0.3], [eb, 46.9, 0.6], [eb, te(eb), 9], [39.2, te(39.2), 0.3]])], 0.3);
  var rfn = function (ee, tt) { return Math.max(0.4 + 3 * gsxSs(47.6, 49.6, ee) * gsxSs(46.9, 49, tt), 1.1 * gsxSs(te(ee) - 3, te(ee) - 1, tt)); };
  var body = G.extrude(Sh, K.chan - 0.05, rfn), cuts = [];
  for (var t = 50.5; t < te(eb) - 9; t += 2.95) cuts.push(G.cyl("z", -12, 12, eb + 0.6, t, 1.15, 0));
  return gsxPart().sdf("metal", gsxM1911InGrip(G.sub.apply(null, [body, 0.3].concat(cuts))), 0.45, { lip: 1.6 }).out();
}
// ---- the G10 panels: thin sheet on the grip's flat sides. Kimber's photo shows a grid of curved cells over most of
// the panel (shader pattern 1010, real_render.js), a smooth border, and the layers bared where the rear and top-rear
// edges are cut down: the sheet's grey layers show as lines that follow the edge
function gsxKdsPanelPts(gEnd) {
  var tb = function (e) { return gEnd + 0.164 * e - 2.5; };
  return [[5.5, gsxKdsTop(5.5) + 1.8, 1.5], [35.8, gsxKdsTop(35.8) + 1.8, 3], [39.4, 14.8, 5], [44.6, 22, 8], [44.6, tb(44.6) - 4, 5], [41, tb(41), 3], [6.5, tb(6.5), 2], [5.5, tb(5.5) - 1.5, 1.5]];
}
function gsxKdsGrip(side, gEnd, mat) {
  gEnd = gEnd ?? GSX_KDS.gEnd; mat = mat ?? "grips";
  var G = GSXS, K = GSX_KDS, sg = side < 0 ? -1 : 1, S = G.shape([G.fillet(gsxKdsPanelPts(gEnd))], 0.3);
  // the cut-down rear border: a straight bevel from the band's edge, so its layers start right at the edge
  var tp = function (e, t) { return Math.pow(Math.min(Math.max((5.5 + S.d(e, t)) / 5.5, 0), 1), 0.85) * gsxSs(30, 37, e); };
  var H = function (e, t) { return K.pT - 0.25 - 1.5 * tp(e, t); }, thin = function () { return 0.25; };
  var slab = gsxSlab(S, sg > 0 ? H : thin, sg > 0 ? thin : H, function () { return 0.8; });
  var sp = ti(K.screw[1], K.screw[0]), zTop = K.wGrip + K.pT, zc = sg * (zTop - 1.0);
  var bore = G.cyl("z", Math.min(zc, zc + 5 * sg), Math.max(zc, zc + 5 * sg), sp[0], sp[1], 3.55, 0.3);
  var s = G.sub(G.move(gsxM1911InGrip(slab), 0, 0, sg * (K.wGrip + 0.25)), 0.25, bore);
  // per vertex: pattern 1010, how much of the pattern shows (0 on the border and round the screw), depth below the
  // face. Pattern and border are meshed apart (strength 1 and 0.99), so the thinned mesh keeps the border's line
  var tex = function (x, y, z, nx, ny, nz) {
    if (nz * sg < -0.5) return null;
    var ee = gsxM1911GE(x, y), tt = gsxM1911GT(x, y), din = -S.d(ee, tt), ds = Math.hypot(x - sp[0], y - sp[1]);
    var m = gsxSs(1.0, 2.2, din) * (1 - gsxSs(0, 0.08, tp(ee, tt))) * gsxSs(4.2, 5.1, ds);
    return [1010, m, Math.max(0, zTop - Math.abs(z)), m > 0.5 ? 1 : 0.99];
  };
  return gsxPart().sdf(mat, s, 0.45, { tex: tex, lip: 1.2 }).out();
}
// the panel's screw: a black socket head in the counterbore
function gsxKdsScrew(side, gEnd) {
  var G = GSXS, K = GSX_KDS, sg = side < 0 ? -1 : 1, sp = ti(K.screw[1], K.screw[0]), z0 = K.wGrip + K.pT - 1.0;
  var hex = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; hex.push([sp[0] + 1.45 * Math.cos(a), sp[1] + 1.45 * Math.sin(a)]); }
  var head = G.sub(G.cyl("z", sg > 0 ? z0 - 0.1 : -z0 - 0.75, sg > 0 ? z0 + 0.75 : -z0 + 0.1, sp[0], sp[1], 3.05, 0.3), 0.08,
    G.extrude(G.shape([hex], 0.1), 0.5, 0, sg * (z0 + 0.75)));
  return gsxPart().sdf("black", head, 0.15, { lip: 1.0 }).kit("steel", [Q(1.5, sg > 0 ? K.wGrip - 2 : -z0, sg > 0 ? z0 : -K.wGrip + 2, sp[0], sp[1], 10)]).out();
}
