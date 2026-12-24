// ---- 1911 controls at the places measured on the photo (see real_m1911.js). +z is the pistol's right side, so
// the slide stop, thumb safety, plunger tube and the magazine catch's button lie on -z against the frame (-9.6).
var GSX_MC = { cock: 52 };
function gsxM1911GT(x, y) { return -(x - w9[0]) * wV - (y - w9[1]) * SV; }
function gsxM1911GE(x, y) { return -(x - w9[0]) * SV + (y - w9[1]) * wV; }
// a solid described in grip coordinates (x = e, back from the front strap; y = t, down the grip) set on the pistol
function gsxM1911InGrip(s) {
  var b = s.b, xs = [], ys = [];
  for (var i = 0; i < 4; i++) { var p = ti(i & 2 ? b[4] : b[1], i & 1 ? b[3] : b[0]); xs.push(p[0]); ys.push(p[1]); }
  return {
    f: function (x, y, z) { return s.f(gsxM1911GE(x, y), gsxM1911GT(x, y), z); },
    b: [Math.min.apply(null, xs), Math.min.apply(null, ys), b[2], Math.max.apply(null, xs), Math.max.apply(null, ys), b[5]]
  };
}
// ---- trigger: the short service trigger is a crescent with a checkered face; the long ones are flatter
function gsxM1911Trigger(t, e) {
  e = e ?? "metal";
  var F = t === "short" ? [67.4, 63.4, 68.4] : t === "medium" ? [66.7, 66.7, 66.7] : t === "longsolid" ? [68.2, 67.4, 68.2] : [68.3, 67.6, 68.1];
  var yT = -30.3, yM = -41.3, yB = -52.3, n = 12, k, y, pts = [[53.5, -30.6], [F[0] - 2, -30.3]], band = [];
  var fx = function (v) {
    return F[0] * (v - yM) * (v - yB) / ((yT - yM) * (yT - yB)) + F[1] * (v - yT) * (v - yB) / ((yM - yT) * (yM - yB)) + F[2] * (v - yT) * (v - yM) / ((yB - yT) * (yB - yM));
  };
  for (k = 0; k <= n; k++) {
    y = yT + (yB - yT) * k / n;
    pts.push(k === 0 ? [fx(y), y, 0.7] : k === n ? [fx(y), y, 0.45] : [fx(y), y]);
    if (k > 0 && k < n) band.push([fx(y) + 0.06, y]);
  }
  if (t === "short") pts.push([61.5, -49.6], [57.2, -46.9], [53.5, -46.6]);
  else pts.push([63.5, -51.7], [59.5, -49], [56.8, -47], [53.5, -46.6]);
  var sh = N(pts);
  if (t === "medium") je(sh, qTe(61.9, -36.4, 7, 2.6), qTe(61.9, -44.4, 7, 2.6));
  else if (t !== "short" && t !== "longsolid") je(sh, jt(62.7, -35.7, 1.7), jt(62.6, -41.5, 1.7), jt(62.5, -47.3, 1.7));
  var face = N(band.concat(band.slice().reverse().map(function (p) { return [p[0] - 0.4, p[1]]; })));
  var bow = X(15, 56, -36.6, -31.4, 7.15, 7.75);
  return gsxPart().kit(e, q(sh, -4, 4, 0.7, 2))
    .tex(e, t === "short" ? [2, 10, 1] : [3, 10 - Math.PI / 2, 0.95], q(face, -3.25, 3.25, 0))
    .kit("steel", bow, Ur(bow), X(14.4, 15.2, -36.6, -31.4, -7.75, 7.75)).out();
}
// ---- hammer: drawn at rest against the slide (the pose that was measured), then swung back to full cock
function gsxM1911Hammer(t) {
  var P = gn.HAMMER_PIVOT, px = P[0], py = P[1], c = GSX_MC.cock, piv = [px, py, 0], k;
  var low = [[1.7, -7.4, 0.5], [3.2, -9.2], [6.4, -13.2], [9.9, -17.4], [11.9, -20.4, 1.2], [12.2, -23.2, 1], [11, -24.4, 0.3], [11.6, -25.4, 0.3],
    [10.2, -26.7, 1.5], [7.5, -27.3, 2], [4.4, -26, 2], [3, -22.8, 2], [2.9, -19.6], [0.8, -15], [-0.6, -10.5]];
  var head, hole = null, strip = null;
  if (t === "spur") {
    head = [[-1.2, -6.8, 3], [-1.9, -4.9], [-3.3, -2.7, 3], [-6, -0.2], [-8.8, 1.6, 4], [-13.3, 3.6, 0.6], [-13.6, 4.6, 0.9], [-12.7, 6.1, 1], [-11, 6.8], [-9.4, 6.8],
      [-7.8, 6.3, 1.5], [-5.8, 4.6], [-4.4, 4.1, 2], [-2.3, 4.1], [-0.9, 4.5, 2], [2.7, 6, 0.8], [3, 3], [3.6, 1, 0.5]];
    strip = [[-12.9, 6], [-11, 6.95], [-9.4, 6.95], [-7.6, 6.45], [-7.7, 6], [-9.4, 6.5], [-11, 6.5], [-12.6, 5.6]];
  } else if (t === "round") {
    head = [[-1.2, -6.8, 3], [-2.4, -3.8], [-6.4, -0.6, 3], [-9.6, 1.8, 2.2], [-9.9, 4.6, 2.2], [-7.6, 6.6, 2], [-3.6, 6.4, 3], [2.6, 6.6, 1], [3, 3], [3.6, 1, 0.5]];
    strip = [[-10.05, 3.2], [-10.05, 4.7], [-9, 6], [-7.5, 6.8], [-7.3, 6.4], [-8.6, 5.7], [-9.6, 4.6], [-9.6, 3.2]];
  } else if (t === "bobbed") {
    head = [[-1.2, -6.8, 3], [-2.6, -2.6, 2], [-3.4, 2.4, 2.5], [-1.2, 5.6, 2.5], [2.6, 6.2, 1], [3, 3], [3.6, 1, 0.5]];
  } else {
    // Commander ring
    head = [[-1.2, -6.8, 3], [-2.3, -5.2, 2]];
    for (k = 245; k >= 15; k -= 15) head.push([-3.4 + 6.2 * Math.cos(k * Math.PI / 180), 2.2 + 6.2 * Math.sin(k * Math.PI / 180)]);
    head.push([3.6, 1, 0.5]);
    hole = jt(-3.4, 2.2, 3.3);
  }
  var sh = N(low.concat(head));
  if (hole) je(sh, hole);
  var body = bt([q(sh, -3.5, 3.5, 0.6, 2), Q(4.2, -3.8, 3.8, px, py, 24), Q(1, -3.7, 3.7, 4.6, -24.6, 10)]);
  Ut(body, c, piv);
  var part = gsxPart().kit("metal", body);
  if (strip) {
    var a = c * Math.PI / 180, s = q(N(strip), -3.1, 3.1, 0);
    Ut(s, c, piv);
    part.tex("metal", [3, Math.atan2(Math.cos(a), -Math.sin(a)), 1], s);
  }
  return part.kit("steel", Q(1.6, -9.72, 9.72, px, py, 12)).out();
}
// ---- sear and disconnector (inside the frame)
function gsxM1911Sear() {
  var S = gn.SEAR_PIN, x = S[0], y = S[1];
  var sear = [[x - 2.6, y + 5.6, 0.5], [x - 1, y + 5.9, 0.4], [x + 2.3, y + 1.5, 1], [x + 2.6, y - 2.2, 1], [x + 0.9, y - 5.4, 0.6], [x - 0.9, y - 5.2, 0.6], [x - 2.4, y - 1.2, 1]];
  var disc = [[x + 2.4, y - 5.5, 0.4], [x + 4.6, y - 5.3, 0.4], [x + 4.4, y + 9], [x + 3.9, y + 16.2, 0.6], [x + 2.5, y + 16.2, 0.6], [x + 2.2, y + 9]];
  return new U().add("steelBright", q(N(sear), 1.5, 3.4, 0.2), q(N(sear), -3.4, -1.5, 0.2), q(N(disc), -1.4, 1.4, 0.2)).add("steel", Q(1.5, -9.7, 9.7, x, y, 12)).build();
}
// ---- slide stop: a flat lever with a round nose on its pin, a grooved thumb pad behind it and the lug that
// rises into the slide's notch above the pad
function gsxM1911SlideStop(t) {
  t = t ?? "std";
  var S = gn.STOP_PIN, sx = S[0], sy = S[1], zf = -9.65, ext = t === "ext", x0 = ext ? 43.2 : 48.9;
  var lever = [[83.7, -18.7, 2.4], [83.7, -22, 3], [80.4, -24.7, 2.2], [66, -24.7, 1.2], [63.2, -22.7, 1], [x0 + 0.5, -22.5, 1], [x0, -16.6, 1], [62.6, -16.25, 0.5], [81, -16.3, 2]];
  var pad = ext ? q(N([[43.4, -16.5], [63, -16], [63, -22], [44.6, -22.4]], 0.8), zf - 5.7, zf - 1.6, 0.7, 2) : q(N([[49.3, -16.1], [63, -16], [63, -21.9], [49.3, -22]], 0.8), zf - 3.7, zf - 1.6, 0.6, 2);
  return gsxPart().kit("metal", q(N(lever), zf - 1.8, zf, 0.45, 2), X(53.6, 60.4, -16.5, -14.4, zf - 1.75, zf),
    Q(2.42, zf - 0.5, 9.75, sx, sy, 20), Q(2.42, 9.75, 10.05, sx, sy, 20, 1.9))
    .tex("metal", [3, 0, 1.2], pad).out();
}
function gsxM1911Plunger() {
  var zc = -11.35, y = -18.15;
  return new U().add("metal", le(1.85, 16.3, 47.7, y, zc, 18), X(18, 46, -19.7, -16.6, -10.6, -9.6))
    .add("steelBright", le(0.9, 15.2, 16.4, y, zc, 10), le(0.9, 47.6, 48.9, y, zc, 10)).build();
}
// ---- thumb safety: the plate covers the hammer and sear pins and reaches back to the frame's horn; the service
// lever has a small tab, the extended one a shelf that runs forward outside the plunger tube
function gsxM1911ThumbSafety(t) {
  t = t ?? "ext";
  var P = gn.SAFETY_PIVOT, px = P[0], py = P[1], zf = -9.62, part = gsxPart(), rib = [3, -Math.PI / 2, 1.15];
  var plate = [[15.2, -17, 0.8], [5.6, -16.9], [-1.4, -18.2, 1.5], [-4.2, -20.3], [-9.4, -22.7], [-11.5, -23.9, 0.8], [-11.6, -25.5, 1.2], [-8.8, -28.1, 2], [-4.4, -30.7, 3],
    [-1.2, -33.5, 3], [0.9, -35.8, 1], [4.2, -37, 1.2], [12.6, -27, 2], [14.7, -22.4, 1.5]];
  var root = [[15.2, -16.5, 0.8], [15.3, -19.9, 0.8], [7.6, -22.9, 1.2], [5.3, -22, 1], [5.3, -16.4, 1]];
  part.kit("metal", q(N(plate), zf - 1.75, zf, 0.5, 2), Q(1.95, -11.2, 9.66, px, py, 14));
  if (t === "gi") part.tex("metal", rib, q(N(root), -15.3, -11.3, 0.9, 2));
  else {
    part.kit("metal", q(N(root), -13.7, -11.3, 0.4, 1));
    part.tex("metal", rib, q(N([[27.2, -17.8, 1.3], [26.6, -20.6, 1.3], [16, -21.9], [8, -23.4, 1.6], [4.6, -22.2, 1], [4.6, -16.3, 1], [14, -16], [22, -16.6]]), -17.6, -13.5, 1, 2));
  }
  if (t === "ambi") {
    var p2 = [[13.5, -17.2, 1], [-1.4, -18.2, 1.5], [-4.2, -20.3], [-9.4, -22.7], [-11.5, -23.9, 0.8], [-11.6, -25.5, 1.2], [-8.8, -28.1, 2], [-4, -30.2, 2], [1.5, -28.5, 2], [6, -24.5, 1.5], [13, -23.4], [14.6, -20, 1.2]];
    part.kit("metal", q(N(p2), 9.62, 11.2, 0.5, 2));
    part.tex("metal", rib, q(N([[22, -17.7, 1.2], [21.6, -20.3, 1.2], [8, -23.2, 1.5], [4.6, -22.2, 1], [4.6, -16.5, 1], [14, -16.2]]), 11.2, 15.8, 0.9, 2));
  }
  return part.out();
}
// ---- magazine catch: a checkered button on the left, the catch lock's slotted head on the right
function gsxM1911MagCatch(t) {
  var W = (t ?? 11) > 12 ? Math.min(t, 14.2) : 9.6, x = 49, y = -47.8, zo = -(W + 2.15);   // (the KDS9c's wide grip passes its own width)
  var slot = X(-2.1, 2.1, -0.3, 0.3, W - 0.2, W + 0.12);
  Ut(slot, 35); Rt(slot, x, y, 0);
  return gsxPart().kit("metal", gsxTurnZ([[zo, 0], [zo, 3.05], [zo + 0.35, 3.62], [W - 0.05, 3.62], [W - 0.05, 0]], x, y, 28))
    .tex("metal", [2, 0, 0.95], Q(3, zo - 0.06, zo + 0.02, x, y, 24))
    .kit("steel", Qe(Q(1.9, W - 0.3, W + 0.1, x, y, 18), slot)).out();
}
// ---- grip safety: it fills the channel at the back of the frame, pivots on the thumb safety's pin and ends
// in the tang over the web of the hand: the short service tang, or a wide beavertail over the frame's horn
function gsxM1911GripSafety(t, e) {
  t = t ?? "std"; e = e ?? "metal";
  var G = GSXS, r = Ngt[t] || Ngt.std, gi = t === "gi", P = gn.SAFETY_PIVOT;
  var S = ti(46.5, 50.7), T = ti(46.9, 40.2), U0 = ti(13, 40.2), xt = -22.1, top;
  var web = [[-10.1, -31.5, 3], [-5.5, -33.8], [-2.8, -36.3], [-1.1, -39.4], [-0.4, -41.9], [-0.4, -45.9], [-1.2, -49], [S[0], S[1], 0.6], [T[0], T[1], 0.6], [U0[0], U0[1], 1.5], [7, -27.8, 2], [3.5, -25.4, 1]];
  if (gi) top = [[-9.5, -22.2], [-12.4, -22], [-15.4, -22.3], [-17.9, -23.1], [-19.1, -23.8], [-21.1, -25.6], [-21.9, -26.8, 1.2], [-22.1, -29.6, 1.2], [-21.6, -30.3], [-15.4, -30.8]];
  else {
    xt = -29.5 - 1.2 * r.tail;
    var yt = -24.3 + 0.45 * r.lift;
    top = [[-4.6, -19.8, 1], [-10, -21.3], [-14, -22.2 + 0.08 * r.lift], [-20, -23.2 + 0.25 * r.lift], [xt + 1.6, yt, 1.4], [xt, yt - 1.3, 1.2], [xt + 1.4, yt - 2.9, 1.2],
      [-18, -30.5 + 0.2 * r.lift - 0.5 * r.pad], [-12.5, -31.8 - 0.4 * r.pad]];
  }
  var Sh = G.shape([G.fillet(top.concat(web))], 0.3);
  var wf = function (x, y) {
    return gi ? 7.15 : 7.15 + 2.63 * gsxSs(-3, -6.5, x) * gsxSs(-33.6, -31.6, y) + 1.12 * gsxSs(-12.5, -18, x) * gsxSs(-32.5, -31, y);
  };
  var rf = function (x, y) { return 1.6 + 1.4 * gsxSs(-31.5, -36, y) * gsxSs(4, 0, x); };
  // seen from above the tang ends in round corners
  var rc = gi ? 4.6 : 7, plan = G.extrudeY(G.shape([G.fillet([[20, -12.5], [xt, -12.5, rc], [xt, 12.5, rc], [20, 12.5]])], 0.3), -75, 0, 0);
  var body = G.inter(G.extrude(Sh, wf, rf), plan, 1), cuts = [G.cyl("z", -8, 8, P[0], P[1], 2.05, 0)];
  // room for the hammer between the frame's ears
  if (!gi) cuts.push(G.extrude(G.shape([[[4, -25.4], [-2.6, -24], [-7, -22.4], [-10.3, -20.7], [-12.2, -20.1], [-14.8, -19.9], [-16, -19.9], [-16, -8], [4, -8]]], 0.3), 4.4, 0.4));
  var s = G.sub.apply(null, [body, 0.3].concat(cuts)), bump = r.bump + 0.5 * r.pad;
  // the memory bump: a ramp across the whole width that rises towards the bottom of the part
  if (bump > 0) s = G.blend(1.1, s, gsxM1911InGrip(G.extrude(G.shape([G.fillet([[47, 28.5], [48.75, 30.2, 3], [50.6 + 0.82 * bump, 40.6, 5], [50.7 + bump, 44.3, 1.7],
    [50.75, 46.4, 0.5], [47, 46.4]])], 0.3), 6.75, 2.4)));
  return gsxPart().sdf(e, s, 0.5).out();
}
// ---- mainspring housing: the lower back strap. Flat, or arched as on the service pistol; grooved lengthwise
function gsxM1911Msh(t, e) {
  t = t ?? "flat"; e = e ?? gn.GRIP_END;
  var G = GSXS, arch = t === "arched" || t === "lanyard", k = (e + 8.4 - 46.9) / 49.5;
  var tt = function (v) { return 46.9 + (v - 46.9) * k; }, tEnd = function (ee) { return e + 0.164 * ee; };
  var back = arch ? [[49.9, 46.9, 0.8], [50.6, 54], [51.4, 58.4], [52.1, 62.8], [52.7, 67.2], [53.4, 71.6], [54, 76], [54.2, 80.3], [54.2, 84.4], [54, 88.6]] : [[50.5, 46.9, 0.8], [50.7, 70]];
  var eb = arch ? 53.7 : 50.7, pts = [[39.2, 46.9]].concat(back.map(function (p) { return [p[0], tt(p[1]), p[2] || 0]; }));
  pts.push([eb, tEnd(eb), arch ? 3.4 : 2.2], [39.2, tEnd(39.2)]);
  var Sh = G.shape([G.fillet(pts)], 0.3);
  var body = gsxM1911InGrip(G.extrude(Sh, 7.15, function (ee) { return 0.4 + 2.2 * gsxSs(47.6, 49.4, ee); }));
  var spec = t === "magwell" ? [2, 10, 1.25] : [3, 10 - Math.PI / 2, 1.4], t0 = tt(49.6);
  var tex = function (x, y, z, nx, ny) {
    if (-nx * SV + ny * wV < 0.75 || Math.abs(z) > 5.1) return null;
    var tv = gsxM1911GT(x, y);
    return tv > t0 && tv < tEnd(50) - 4.5 ? spec : null;
  };
  var pin = ti(e + 4.4, 42.9), part = gsxPart().sdf("metal", body, 0.5, { tex: tex }).kit("steel", Q(2, -9.72, 9.72, pin[0], pin[1], 14));
  if (t === "lanyard") {
    var lp = ti(tEnd(47.4) - 0.6, 47.4);
    part.kit("metal", de(1.15, lp[1] - 5.2, lp[1] + 0.6, lp[0], -3.3, 10), de(1.15, lp[1] - 5.2, lp[1] + 0.6, lp[0], 3.3, 10), Q(1.15, -3.3, 3.3, lp[0], lp[1] - 5.2, 10),
      gsxTurnZ([[-4.4, 0], [-4.4, 0.6], [-3.9, 1.15], [-2.7, 1.15], [-2.2, 0.6], [-2.2, 0]], lp[0], lp[1] - 5.2, 10), gsxTurnZ([[2.2, 0], [2.2, 0.6], [2.7, 1.15], [3.9, 1.15], [4.4, 0.6], [4.4, 0]], lp[0], lp[1] - 5.2, 10));
  }
  if (t === "magwell") part.kit("metal", gsxM1911Funnel(e, { lap: 1.2, eF: -1.2, eB: 52, zT: 11.2, drop: 7.5, flare: 2.2, zB: 13.2, lip: 2.6 }));
  return part.out();
}
// a magazine funnel under the butt. Its rings follow the butt's slant: where it meets the frame, the flared
// lower edge, the mouth, and the top of the funnel at the magazine well
function gsxM1911Funnel(gEnd, o) {
  var ring = function (t0, eF, eB, zH, cr) {
    var out = [], cs = [[eB - cr, zH - cr, 0], [eF + cr, zH - cr, 90], [eF + cr, -zH + cr, 180], [eB - cr, -zH + cr, 270]];
    cs.forEach(function (c) {
      for (var d = 0; d <= 5; d++) { var a = (c[2] + 18 * d) * Math.PI / 180, ee = c[0] + Math.cos(a) * cr, p = ti(t0 + 0.164 * ee, ee); out.push(new pt.Vector3(p[0], p[1], c[1] + Math.sin(a) * cr)); }
    });
    return out;
  };
  var f = o.flare, zI = o.zI || 7.25;
  return PRe([ring(gEnd - o.lap, o.eF, o.eB, o.zT, 3), ring(gEnd + o.drop, o.eF - f, o.eB + f * 0.6, o.zB, 5), ring(gEnd + o.drop, o.eF - f + o.lip, o.eB + f * 0.6 - o.lip, o.zB - o.lip, 3.5),
    ring(gEnd + 0.4, 2.4, 37.4, zI, 1.6)]);
}
