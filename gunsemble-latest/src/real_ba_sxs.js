// Gunsemble realism, side-by-side receiver (2026-12-23). Drawn after Stoeger's own product photos of the Coach Gun
// Supreme (stoegerindustries.com, content/images/2022-04/CoachGunSingleTriggerDetail2.png) and the Double Defense
// side-by-side (content/images/2022-01/31446-1.png); shape only, no markings. The original drew the action as a long
// flat box reaching 82 mm behind the breech, with a raised engraved panel and an oval on each side. The real boxlock
// is short behind the breech: a polished fence hoods each barrel's breech end, the flat sides end in a near-upright
// edge about 17 mm behind the breech face, the stock's wood comes forward to meet that edge, and two pin heads show
// low on each side. The bar, knuckle, lump slot and top tang are the original's, so the barrels, forend iron, hinge
// pin, trigger plate and top lever still fit.
var GSX_SXS = {
  // the action's rear edge where the wood meets it (x, mm); the head's sections end 0.4 mm into the steel
  rearX: -18.8, top: 9,
  // the sides' top line from the rear edge forward: flat to the fences' back, then down to the barrels' axis height
  // and on to the breech face, inside the part of each hood that the flat of the side trims (so no crease shows):
  // above it each hood rounds over its barrel's breech end
  topLine: [[-14.5, 9, 3], [-11.5, 1.0, 3], [0, 0.5, 0.6]],
  // the fences: the hood over each barrel's breech, a profile [x, radius about the barrel's axis] from the back
  // (where it runs down onto the top strap) to the breech face, 1 mm larger than the monobloc so a lip shows
  fence: [[-23, 3, 0], [-20.5, 9.8, 3], [-15, 13.9, 6], [-7, 15.3, 6], [-2.5, 15.1, 3], [0, 14.4, 0.8]],
  // the top strap between and behind the fences, under the top lever: half width front / rear, bottom, top
  strap: { w0: 10, w1: 7.6, bot: 5.5, top: 12, x1: -58 },
  // the two pin heads low on each side (x, y), their radius and how far they stand proud
  pins: [[-16.2, -20.5], [-4.2, -20.5]], pinR: 1.25, pinUp: 0.15,
  edgeTop: 1.0, edgeBelly: 4.0,
  // the stock's head (wood) from the stock's front to the action: bottom line (x, y) over the trigger plate
  headBot: [[-74.2, -34], [-66, -33.2], [-50, -31], [-32, -30.2], [-18.4, -30]]
};

// the side's half width at x: as the original, the sides close in a little from 14 mm behind the breech
function gsxSxsHalf(e, x) {
  var M = -14;
  if (x >= M) return e.half;
  var q = Math.min(1, (M - x) / (M - _d));
  return e.half * (1 + (e.rearHalf / e.half - 1) * q);
}
function gsxBaRcvSxs(e) {
  var r = e.pin[0], n = e.pin[1], K = GSX_SXS;
  var k0 = Math.asin(Math.max(-1, Math.min(1, (e.recBot - n) / e.noseR))) * 180 / Math.PI;
  var k1 = Math.asin(Math.max(-1, Math.min(1, (-14.2 - n) / e.noseR))) * 180 / Math.PI;
  // the lower body and bar, side view: rear edge foot, the belly forward, round the hinge knuckle, back along the
  // bar's top under the barrels, up the breech face, back along the top of the sides, down the rear edge
  var X0 = K.rearX, TL = K.topLine.slice().reverse(), pts = [[X0, e.recBot, 1.2]].concat(gsxBaArc(r, n, e.noseR, k0, k1, 12),
    [[0, -14.2, 0.4]], TL, [[X0, K.top, 1.4]]);
  var S2 = GSXS.shape([GSXS.fillet(pts)], 0.25);
  var rf = function (x, y) { return K.edgeTop + (K.edgeBelly - K.edgeTop) * gsxSm((-19 - y) / 9); };
  var body = GSXS.extrude(S2, function (x) { return gsxSxsHalf(e, x); }, rf);
  // the fences, one hood round each barrel's breech, trimmed to the flat of the sides
  var F = K.fence, fp = [[F[0][0], -5, 0]].concat(F.map(function (p) { return [p[0], p[1], p[2]]; }), [[0, -5, 0]]);
  var FS = GSXS.shape([GSXS.fillet(fp)], 0.2);
  var hoods = e.bores.map(function (b) { return GSXS.revolveX(FS, b[0], b[1]); });
  var slab = GSXS.box(-40, 4, -40, 40, -e.half, e.half, 0);
  var fences = GSXS.inter(GSXS.union.apply(null, hoods), slab, 1.2);
  // the top strap: between the fences, back under the top lever to the tang, its top sloping down to the tang's
  var Q2 = K.strap, sw = function (x) { return x > -18 ? Q2.w0 : Q2.w0 + (Q2.w1 - Q2.w0) * Math.min(1, (-18 - x) / (-18 - Q2.x1)); };
  var stp = [[0, Q2.bot, 0], [0, Q2.top, 0.8], [Q2.x1, Q2.top, 5], [-66, 11.6, 3], [-74, 9.6, 2], [-78, 8.0, 1], [-78, Q2.bot, 0]];
  var strap = GSXS.extrude(GSXS.shape([GSXS.fillet(stp)], 0.25), function (x) { return sw(x); }, 1.2);
  var solid = GSXS.blend(2.2, body, fences, strap);
  // the slot along the bar's top where the barrels' lump drops in (as the original)
  solid = GSXS.sub(solid, 0.4, GSXS.box(4, 66, -45, -13.9, -7.2, 7.2, 0));
  var P = gsxPart().sdf("receiver", solid, 0.42, { lip: 1.0 });
  // the two pin heads low on each side, just ahead of the rear edge and under the fence
  var pins = [];
  K.pins.forEach(function (p) {
    var w = gsxSxsHalf(e, p[0]);
    pins.push(Q(K.pinR, w - 0.6, w + K.pinUp, p[0], p[1], 18), Q(K.pinR, -w - K.pinUp, -w + 0.6, p[0], p[1], 18));
  });
  // kept from the original: the top tang along the wrist with its screw (its front end 7 mm further back, so it
  // lies under the top lever's bend instead of standing above the strap; real_ba_ctl.js)
  var tang = Tr(N([[-67, -7.5], [-108, -6.2], [-120, -3.6, 3], [-123, 0, 3], [-120, 3.6, 3], [-108, 6.2], [-67, 7.5]], 1), 0, 2.6, .8, 2);
  tang.applyMatrix4(coe(e));
  var screw = de(2.6, 2.2, 3.1, -114, 0, 14);
  screw.applyMatrix4(coe(e));
  P.kit("receiver", tang).kit("steel", screw).kit("steel", pins);
  return P.out();
}

// the stock for the side-by-side runs on forward of its own front (x -74) to the action's rear edge: the head, the
// wood between the trigger plate and the top strap, its sides flush with the action's and closing in behind as the
// original receiver's did. Added as more sections of the stock's own loft (hook on uoe, the section list KLe lofts),
// so the sculpt pass shapes stock and head as one piece of wood with crisp edges at the action (GSX_SC.head).
function gsxBaStockSec(t, e, r, n, a) {
  var ns = Ns[t];
  if (!ns || !ns.sxs || r !== n4 || Math.abs(n - (_d - .2)) > 1e-6) return null;
  var out = [], o = Math.max(2, Math.ceil((n - r) / a));
  for (var s = 0; s <= o; s++) out.push(cw(t, e, r + (n - r) * s / o));
  var last = out[out.length - 1], K = GSX_SXS, x1 = K.rearX + 0.4, B = K.headBot;
  var bot = function (x) { for (var i = 0; i + 1 < B.length; i++) if (x <= B[i + 1][0]) { var u = (x - B[i][0]) / (B[i + 1][0] - B[i][0]); return B[i][1] + (B[i + 1][1] - B[i][1]) * gsxSm(u); } return B[B.length - 1][1]; };
  var steps = 12;
  for (var k = 1; k <= steps; k++) {
    var u = k / steps, x = last.x + (x1 - last.x) * u;
    out.push({ x: x, top: last.top + (K.top - last.top) * gsxSm(Math.min(1, u * 1.6)), bot: bot(x), w: gsxSxsHalf(ns, x) - 0.3, n: last.n + (12 - last.n) * gsxSm(Math.min(1, u * 2)) });
  }
  return out;
}
