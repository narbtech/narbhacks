// Gunsemble photoreal pass, hammer-fired pistol (2026-12-23): frame, slide and trigger drawn to the CZ 75 SP-01,
// measured on CZ's own left-side product photo (czfirearms.com, CZ 75 SP-01, 207 mm overall; shape and proportions
// only, no markings drawn). On a CZ 75 the slide rides inside the frame: the frame's walls come up the slide's sides
// to just under the bore line and the slide is narrower below its ledge. The dust cover runs forward with the rail
// cut into it, the guard is squared with a straight front (serrated on the steel frame), the beavertail is the short
// CZ one and the trigger is the CZ's curved blade. The grip (the base loft the grip panels are shaped on), the hammer
// and the lockwork are the base drawing. Coordinates as the base: x 0 at the slide's rear face, +x to the muzzle,
// y 0 on the bore line, mm. The photo's outline was levelled (it is tilted about 0.6 degrees) and moved 3 mm back so
// its grip sits on the base grip. The light now sits on this rail (fn.RAIL_Y, hooks.py).
var GSX_HF = {
  wallY: -1.4, rearX: -2.6,      // top of the frame's walls along the slide; their rear face, just behind the slide
  dcY: -22.2,                    // dust cover's lower edge on the sides
  hw: 11.7, hwGrip: 11.3,        // frame half width; over the grip, just inside the grip panels
  chan: 10.45,                   // the channel the slide's lower part runs in
  slideLow: 10.2, slideStep: -1.2,   // slide: half width below its ledge, and the ledge (just over the walls)
  slotW: 4.6, slotP: 10, slotEnd: 6.7
};
// frame: t = "alloy" | "compact" | "steel" (mW)
function gsxHfFrame(t) {
  var P = GSX_HF, M = mW[t], BER = GSX_BER.cur;
  GSX_BER.cur = null;
  if (!M) return null;
  // the service frame's dust cover runs to the slide's nose, as on the CZ (the base app stopped it 14 mm short); the
  // compact's stops 12 mm short of it
  var F = t === "alloy" ? J5(false) - 2.4 : t === "compact" ? J5(false) - 12 : M.front, gE = M.gripEnd, steel = t === "steel", railed = !!M.railed, WY = P.wallY, RX = P.rearX, dc = P.dcY;
  // Beretta 92 (real_hammer_ber.js): the slide rides on top of the frame, so the frame stops at the slide's bottom,
  // and the dust cover and its rail run to the slide's nose
  if (BER) { WY = -15.5; F = J5(!!BER.long) - 0.6; }
  var RY = fn.RAIL_Y, TP = fn.TRIGGER_PIN;
  // ---- side outline: the walls' top, front face, dust cover, the top of the trigger opening, the frame over the grip
  // (kept inside the grip's loft, so the grip panels cover its lower edge), the web and the beavertail
  var o = [[RX, WY, "c"], [F, WY, "cs"], [F, -17.6], [F - 0.4, -19.6], [F - 1.2, -20.7], [F - 1.6, dc, "cs"],
    [122, dc], [116, -22.9], [110, -24.3], [106, -26.1], [102.1, -27.5], [98.4, -26.1], [94.5, -25.9], [91.7, -26.6],
    [87, -27.9], [80, -28.5], [75.1, -28.7], [72.9, -29.6], [70.9, -30.9], [68.6, -32.6], [65.9, -36], [64.6, -39.1],
    [64.1, -43.4], [64.6, -46.6], [62.5, -50.4], [58, -52.2], [54, -50.2], [50.5, -46.2], [47.4, -44.6], [45.6, -38.6],
    [44.2, -34.8], [37, -31.8], [30.1, -30.1], [22.2, -28.7], [16.7, -29.8], [12.4, -31], [8.8, -32.4], [7.5, -30.8],
    [3.7, -27.5], [0.1, -26.3], [-6.6, -26.3], [-10.9, -25.5], [-14.7, -24.1], [-18.3, -22.5], [-19.7, -21.1], [-19.1, -19.8],
    [-14, -20.4], [-9.5, -20.4], [-5.5, -19.6], [-3.4, -17.8], [RX, -15.5, "s"]];
  if (BER) o.pop();                                                   // it would repeat the first point
  var S = GSXS.shape(gsxCurve(o, true, 0.5), 0.3);
  var wf = function (x, y) {
    var w = P.hw;
    if (x < 63) w -= (P.hw - P.hwGrip) * gsxSs(-24.5, -29, y);
    if (x < -3) w -= 1.7 * gsxSm((-3 - x) / 16);
    return w;
  };
  var rf = function (x, y) {
    var r = gsxLerp(1.3, 2.2, gsxSs(1, -4, x));
    r = gsxLerp(r, 1.1, gsxSs(F - 4, F - 1, x));
    return gsxLerp(r, 0.55, gsxSs(WY - 3.5, WY - 1.5, y));
  };
  var body = GSXS.extrude(S, wf, rf);
  // ---- trigger guard: the ring between the traced outer line and the opening, its top carried up into the body
  var top = railed ? [[116.1, -28], [118.7, -26.9], [122, -25.4]] : [[116.4, -27.3], [119.2, -24.6], [122.5, -22.9]];
  var gO = gsxCurve([[53.4, -57.8], [56.9, -56.3], [61, -54.8], [65.3, -54.9], [72.9, -58.1], [77.6, -59.3], [83.3, -59.9], [89.1, -59.7],
    [96, -58.3], [104.7, -55.4], [109, -53.4], [110.3, -52.6], [111.2, -51.2, "s"], [111.2, -39], [111.6, -36.6], [112.3, -32.6], [114.4, -29.4]]
    .concat(top, [[126, -23, "c"], [126, -18, "c"], [66, -18, "c"], [50, -50, "c"]]), true, 0.5);
  var gI = gsxCurve([[83, -56.5], [88.9, -56.2], [96.9, -54.2], [100.5, -52.4], [103.8, -49.8], [106.1, -47.9], [106.8, -46.2], [107.4, -43.5],
    [108, -40.3], [107.8, -36.2], [106.1, -31.7], [104.4, -29.4], [102.1, -27.5], [98.4, -26.1], [94.5, -25.9], [91.7, -26.6], [87, -27.9],
    [80, -28.5], [75.1, -28.7], [72.9, -29.6], [70.9, -30.9], [68.6, -32.6], [65.9, -36], [64.6, -39.1], [64.1, -43.4], [65, -47.3],
    [66.9, -50.5], [69.6, -52.9], [73.5, -54.8], [77.6, -55.9]], true, 0.5);
  var guard = GSXS.extrude(GSXS.shape([gO, gI], 0.3), steel ? 5.0 : 4.8, 2.0);
  var parts = [body, guard];
  // ---- the rail cut into the dust cover: crest RY, 45 degree flanks to the full width, a short undercut up into
  // the dust cover's lower edge; its front face leans back like the CZ's
  var x1 = 0;
  if (railed) {
    x1 = BER ? F - 1.5 : M.railX1;
    var RS = gsxShape([[-2, dc + 0.9], [9.4, dc + 0.9], [9.4, dc, 0.2], [10.6, RY + 3.2, 0.2], [10.6, RY + 2.8, 0.2], [7.8, RY, 0.3], [-2, RY]], 0, 0.2);
    var rx0 = 116.5;
    parts.push({
      f: function (x, y, z) {
        var d = RS.d(Math.abs(z), y), q = Math.max(rx0 - x, x - x1 + (y - RY) * 0.55);
        return q > 0 && d > 0 ? Math.sqrt(d * d + q * q) : Math.max(d, q);
      },
      b: [rx0 - 1, RY - 1, -11.6, x1 + 4, dc + 1.5, 11.6]
    });
  }
  var frame = GSXS.blend(1.4, ...parts);
  // ---- cuts
  var cuts = [];
  if (!BER) cuts.push(GSXS.box(RX - 4, F + 4, -16.2, 20, -P.chan, P.chan, 0.4));          // the slide's channel
  cuts.push(GSXS.box(-26, 17, -29, 20, -3.7, 3.7, 0.5));                         // hammer slot between the ears
  cuts.push(GSXS.box(74.5, 91.5, -33, -15, -3.8, 3.8, 0.5));                     // the slot the trigger hangs through
  if (railed) {
    // cross slots: three, the last 6.7 mm behind the rail's front, 10 mm apart
    for (var k = 0; k < 3; k++) { var sx = x1 - P.slotEnd - P.slotW - k * P.slotP; cuts.push(GSXS.box(sx, sx + P.slotW, RY - 2, RY + 2.8, -12, 12, 0.3)); }
  }
  // pin holes: the pins' ends sit just inside the surface, as on the real frame
  // (a Beretta 92's decocker is on the slide, so its frame has no hole at the CZ lever's pivot)
  [[fn.HAMMER_PIVOT, 1.75], [TP, 1.65], [fn.CTRL_PIVOT, BER ? 0 : 2.25], [fn.TAKEDOWN_PIN, 2.25]].forEach(function (q) { if (q[1]) cuts.push(GSXS.cyl("z", -20, 20, q[0][0], q[0][1], q[1])); });
  cuts.push(GSXS.cyl("z", -20, 0, fn.STOP_PIN[0], fn.STOP_PIN[1], 1.95));
  if (steel) {
    // serrated front of the guard
    for (var yy = -50.2; yy < -39; yy += 1.25) cuts.push(GSXS.box(110.75, 113, yy - 0.32, yy + 0.32, -7, 7, 0.15));
  }
  frame = GSXS.sub(frame, 0.4, ...cuts);
  var out = gsxPart().sdf("metal", frame, 0.6, { lip: 1.3 }).kit("metal", tbt(gE));
  if (steel) for (var g = 24; g < gE - 6; g += 2.6) out.kit("metal", obt(gE, g, g + 1.2, Math.PI - 0.75, Math.PI + 0.75, 0.45));
  return out.out();
}
// ---- slide: the CZ section (flats under a broad top chamfer, the ledge it rides on, narrower below), the rear chamfer,
// fine rear serrations, the nose. Same cuts as the base (port, dovetails, deck, bore) where the base parts sit in them.
function gsxHfGroove(out, x0, w, y0, y1, d) {
  var hw = fn.HALF_W, t = Math.min(0.32, w * 0.2);
  var g = Tr(N([[x0 + t, hw - d], [x0 + w - t, hw - d], [x0 + w, hw + 0.02], [x0 + w, hw + 1.6], [x0, hw + 1.6], [x0, hw + 0.02]]), y0, y1);
  out.push(g, Ur(g));
}
function gsxHfSlide(t) {
  var ber = GSX_BER.cur;
  GSX_BER.cur = null;
  if (ber) return gsxBerSlide(t);
  var P = GSX_HF, lg = t === "long" || t === "longoptic", e = J5(lg), r = fn.BREECH_X, n = fn.SLIDE_TOP, hw = fn.HALF_W, lo = P.slideLow, st = P.slideStep;
  var sec = [[-lo, -15.5], [lo, -15.5], [lo, st, 0.25], [hw, st, 0.35], [hw, 7.6, 0.5], [8.6, n, 0.9], [-8.6, n, 0.9], [-hw, 7.6, 0.5], [-hw, st, 0.35], [-lo, st, 0.25]];
  var a = Pe(N(sec), 0, e, 0.8, 2);
  // inside: open underneath, the breech block solid above the firing pin
  a = Qe(a, bt([q(N([[3, -17], [e - 8, -17], [e - 8, 9.4], [r, 9.4], [r, -5.5], [3, -5.5]]), -8.9, 8.9)]));
  var s = [];
  // nose: the flats run in a little toward the muzzle
  var nz = Tr(N([[e - 8, hw + 0.01], [e - 3, hw - 0.3], [e - 0.8, hw - 0.9], [e + 2, hw - 1.2], [e + 2, 20], [e - 8, 20]]), -20, 20);
  s.push(nz, Ur(nz));
  // ejection port on the right and over the top, its lower edge just over the ledge
  s.push(q(N([[r + 2, -0.4], [r + 38, -0.4], [r + 38, 20], [r + 2, 20]]), -6.5, 20));
  s.push(le(7.6, e - 9, e + 1, 0, 0, 36), le(3.3, e - 9, e + 1, fn.SPRING_Y, 0, 16), le(2.4, -1, r + 1, 0, 0, 14));
  s.push(X(4, 14, n - 3.4, 20, -20, 20));                                 // rear sight dovetail
  var l = e - 24;
  s.push(X(l, l + 10, n - 3, 20, -20, 20));                               // front sight dovetail
  s.push(X(80, 93, -16, -12.5, -13, -9.6));                               // slide stop notch
  // rear serrations: thirteen fine grooves on each flat
  for (var k = 0; k < 13; k++) gsxHfGroove(s, 12 + k * 2.1, 1.15, st + 0.6, 7.0, 0.7);
  if (t === "optic" || t === "longoptic") s.push(X(fn.DECK_X0, fn.DECK_X1, fn.DECK_Y, 20, -20, 20));
  if (lg) for (var j = 0; j < 9; j++) gsxHfGroove(s, e - 40 + j * 2.1, 1.15, st + 0.6, 7.0, 0.7);
  if (t === "long") for (var u of [128, 154]) { var w = q(Ar(u, 2.2, 24, 6), 7, 14); s.push(w, Ur(w)); }
  // rear: the top corner chamfered back; nose: the top runs down to the muzzle, the lower front edge broken
  s.push(q(N([[-1, 8.5], [5.34, 13.6], [-1, 13.6]]), -20, 20));
  s.push(q(N([[e - 12, n + 0.02], [e - 6, 11.9], [e - 2.4, 10.4], [e, 8.9], [e + 1, 8.9], [e + 1, 20], [e - 12, 20]]), -20, 20));
  s.push(q(N([[e - 1.6, -16], [e + 1, -16], [e + 1, -13.4]]), -20, 20));
  a = Qe(a, bt(s));
  return new U().add("slide", a).build();
}
// ---- trigger: the CZ's blade, curved forward to its tip, hung on the pin above the opening
function gsxHfTrigger(t) {
  var TP = fn.TRIGGER_PIN, flat = t === "flat", srt = t === "srt";
  var front = flat ? [[87.4, -23], [86.9, -29.6], [86.4, -34.3], [86.4, -46.8], [87.6, -49.6]] : [[87.6, -23], [86.6, -29.8], [86.2, -34.3], [86.2, -39.1], [87.3, -42.5], [89, -45.1], [91, -47.1], [94.3, -49], [96, -49.4]];
  var tip = flat ? [[88.6, -50.3], [88.2, -51.0], [85.2, -50.9]] : [[96.6, -49.9], [96, -50.5], [93.6, -50.6], [91.9, -50.2]];
  var back = flat ? [[83.6, -49.6], [83.2, -40.6], [82.8, -33.7], [80.5, -30.6], [78.1, -28.4], [77.6, -23]] : [[88.7, -48.3], [86.6, -46.3], [84.9, -43.9], [83.4, -40.3], [82.7, -33.7], [80.5, -30.6], [78.1, -28.4], [77.6, -23]];
  var pts = front.concat(tip, back).map(function (p, i, A) { return [p[0], p[1], i === 0 || i === A.length - 1 ? 0 : 0.6]; });
  var g = q(N(pts, 0.1), -3.1, 3.1, 1, 2);
  var b = new U().add(srt ? "steelBright" : flat ? "aluminum" : "steel", g);
  if (srt) for (var y = -47; y < -31; y += 2.0) { var c = X(-0.35, 0.35, -0.4, 0.4, -2.5, 2.5); Rt(c, 86.2 + 0.05 + (y < -42 ? (-42 - y) * 0.45 : 0), y, 0); b.add("steelBright", c); }
  if (flat) b.add("steel", le(1, 86.2, 88.2, -44, 0, 10));
  b.add("steel", Q(1.6, -rc - 0.15, rc + 0.15, TP[0], TP[1], 12));
  return b.build();
}
// trigger bar: up 2.2 mm, so it stays inside the frame over the CZ's higher opening
function gsxHfBar(o) {
  if (!Array.isArray(o)) return null;
  return o.map(function (it) { var g = it.geo.clone(); g.translate(0, 2.2, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: it.mat }; });
}
