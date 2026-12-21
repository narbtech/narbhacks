// Gunsemble realism pass: AR-15 stocks and the angled fore grip as smooth, filleted solids. The receivers, the
// fire-control parts and the grips are in real_ar_rcv.js, the magazines in real_ar_mag.js.

// ---------- AR stocks: housing round the buffer tube at full width, slender I-beam struts in the lower frame
// (rim round every edge, thinner web between), side slots, a ribbed rubber butt pad and moulded levers.
var GSX_AR_STOCKS = {
  m4: { outline: [[-250, 19.5], [-394, 19.5], [-400, 13], [-400, -92], [-392, -100], [-374, -98], [-292, -34], [-250, -27]], windows: [[[-312, -30], [-388, -30], [-388, -86], [-372, -84]]], half: 17.5, butt: -400, toe: -100, latch: [-300, -256, -40, -26] },
  ctr: { outline: [[-246, 19.5], [-392, 19.5], [-400, 12], [-400, -88], [-394, -98], [-380, -98], [-300, -37], [-270, -42], [-258, -52], [-246, -40]], windows: [[[-318, -30], [-388, -30], [-388, -84], [-376, -82]]], half: 17.5, butt: -400, toe: -98, slots: true, lever: true },
  sopmod: { outline: [[-250, 20.5], [-394, 20.5], [-402, 12], [-402, -90], [-394, -99], [-372, -99], [-318, -46], [-250, -30]], windows: [[[-380, -42], [-389, -42], [-389, -80], [-380, -80]]], half: 20.5, butt: -402, toe: -99, latch: [-306, -258, -44, -28] }
};
function gsxStockBody(st) {
  var outline = st.outline, wins = st.windows || [], half = st.half;
  var loops = [GSXS.fillet(outline.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 5]; }))];
  wins.forEach(function (w) { loops.push(GSXS.fillet(w.map(function (p) { return [p[0], p[1], 4]; }))); });
  var S = GSXS.shape(loops, 0.35);
  var yH = -1e9, xB = 1e9;
  wins.forEach(function (w) { w.forEach(function (p) { yH = Math.max(yH, p[1]); xB = Math.min(xB, p[0]); }); });
  var taper = function (y) { return 1 - 0.2 * gsxSm((-22 - y) / 72); };
  var rimW = Math.min(half * 0.47, 8.5), webW = rimW * 0.62;
  var zoneF = function (x, y) {
    if (!wins.length || st.solid) return 1;
    return Math.max(gsxSm((y - (yH - 4)) / 7), gsxSm(((xB + 3) - x) / 7));
  };
  var wf = function (x, y) {
    var full = half * taper(y), zn = zoneF(x, y);
    if (zn >= 1) return full;
    var d = S.d(x, y), rim = 1 - gsxSm((-d - 1.8) / 3.2);
    var wF = webW + (rimW - webW) * rim;
    return wF + (full - wF) * zn;
  };
  var rmax = st.round || 6.2;
  var rf = function (x, y) { var w = wf(x, y); return Math.min(w * 0.72, 2.6 + (rmax - 2.6) * zoneF(x, y)); };
  var body = GSXS.extrude(S, wf, rf);
  var xf0 = -1e9; outline.forEach(function (p) { xf0 = Math.max(xf0, p[0]); });
  var cuts = [GSXS.cyl("x", xf0 - 9, xf0 + 2, 0, 0, 15.6, 0)];
  if (st.slots) {
    [1, -1].forEach(function (sd) {
      var z0 = sd > 0 ? half - 2.3 : -half - 6, z1 = sd > 0 ? half + 6 : -half + 2.3;
      cuts.push(GSXS.box(-298, -268, 2.5, 9, z0, z1, 2.6), GSXS.box(-374, -343, -15, -8.5, z0, z1, 2.6), GSXS.box(-387, -381, -15.5, -9.5, z0, z1, 1.2));
    });
  }
  return GSXS.sub(body, 0.8, ...cuts);
}
function gsxButtPad(butt, toe, half, thick, top) {
  // rubber pad spanning x from (butt + 1 - thick) to (butt + 1); ribbed rear face
  thick = thick || 10; top = top == null ? 15 : top;
  var hw = half - 1.5, x0 = butt + 1 - thick, x1 = butt + 1;
  var pad = GSXS.box(x0, x1, toe + 1, top, -hw, hw, 3.5);
  var f = function (x, y, z) {
    var t = 1 - 0.22 * gsxSm((-22 - y) / 72);
    var d = pad.f(x, y, z / t);
    if (x < x0 + 3) { var k = gsxSm((x0 + 3 - x) / 2); d -= k * 0.32 * Math.cos(y * Math.PI * 2 / 2.8); }
    return d;
  };
  return { f: f, b: [x0 - 1, toe, -half, x1 + 1, top + 1, half] };
}
function gsxArStock(t) {
  if (t === "a2") {
    // A2 fixed rifle stock: one full-width hollow-moulded body with big radii, a hinged trap door in the butt plate
    var a2 = { outline: [[-217, 17], [-446, 17], [-452, 11], [-452, -104], [-444, -110], [-428, -108], [-330, -58], [-217, -30]], windows: [], half: 19, butt: -452, toe: -110, solid: true, round: 9 };
    return gsxPart().sdf("furniture", gsxStockBody(a2), 1.1, { lip: 1.4 })
      .sdf("furniture", GSXS.box(-460, -450, -108, 16, -17.5, 17.5, 3.5), 0.8)
      .kit("furniture", z(-461.5, -459, -82, -12, -10, 10, 1.5))
      .kit("steel", le(4, -462, -458, -30, 0, 12), it(5.4, 3.8, -424, -416, -104, 0, 16)).out();
  }
  if (t === "prs") {
    // PRS: skeleton body, a raised cheek piece and the two adjustment knobs on each side
    var pr = { outline: [[-224, 20], [-272, 20], [-280, 15, 2], [-386, 15, 2], [-392, 8], [-392, -84], [-384, -96], [-330, -96], [-300, -58], [-262, -34], [-224, -30]], windows: [[[-318, -34], [-372, -34], [-372, -78], [-338, -78]]], half: 18.5, butt: -392, toe: -96 };
    return gsxPart().sdf("furniture", gsxStockBody(pr), 1.05, { lip: 1.6 })
      .sdf("furniture", GSXS.extrude(gsxShape([[-284, 14], [-284, 27], [-292, 32], [-372, 32], [-380, 27], [-380, 14]], 4), 16, 5), 0.8)
      .sdf("rubber", gsxButtPad(-399, -96, 18.5, 16, 12), 0.75, { lip: 1.3 })
      .kit("steel", le(4, -400, -390, -20, 0, 12), le(4, -400, -390, -70, 0, 12), Q(9, -21.5, 21.5, -306, 3, 20), Q(9, -21.5, 21.5, -352, 3, 20)).out();
  }
  var st = GSX_AR_STOCKS[t] || (K6e[t] ? { outline: K6e[t].outline, windows: K6e[t].windows, half: K6e[t].half, butt: K6e[t].butt, toe: K6e[t].toe, latch: K6e[t].latch, tubes: K6e[t].tubes, riser: K6e[t].riser } : null);
  if (!st) return null;
  var P = gsxPart().sdf("furniture", gsxStockBody(st), 1.05, { lip: 1.6 });
  P.sdf("rubber", gsxButtPad(st.butt, st.toe, st.half), 0.75, { lip: 1.3 });
  if (st.lever) {
    // CTR: friction-lock lever under the front of the housing and the angled adjustment latch with grip ridges
    var fl = GSXS.box(-290, -262, -51, -38.5, -8, 8, 3);
    var lat = GSXS.blend(2, GSXS.capsule(-306, -33.5, 0, -347, -44, 0, 3.6, 3.0), GSXS.capsule(-306, -33.5, 0, -312, -31, 0, 4.2, 4.2));
    var latF = { f: function (x, y, z) { var d = lat.f(x, y, 0), q = Math.abs(z) - 6.2; var o = Math.max(d, q); var ins = Math.min(Math.max(d, q), 0); var ox = Math.max(d, 0), oz = Math.max(q, 0); var dd = Math.sqrt(ox * ox + oz * oz) + ins; var u = (x + 318) / 3.2; return dd - (x < -322 && x > -345 ? 0.35 * Math.max(0, Math.cos(u * Math.PI * 2)) : 0); }, b: [-352, -50, -7, -300, -26, 7] };
    P.sdf("furniture", GSXS.union(fl, latF), 0.45, { lip: 1.3 });
    P.kit("steel", Q(3.2, -18.5, 18.5, -256, -34, 12), Q(2.2, -18.2, 18.2, -303, -31.5, 12));
  } else if (st.latch) {
    var L = st.latch;
    P.sdf("furniture", GSXS.box(L[0], L[1], L[2], L[3], -7.5, 7.5, 2.5), 0.5);
  }
  if (st.tubes) {
    var s0 = st.tubes[0], s1 = st.tubes[1], ty = st.tubes[2], tr = st.tubes[3], dz = st.half - tr * 0.55;
    P.sdf("furniture", GSXS.union(GSXS.cyl("x", s0, s1, ty, dz, tr, 2.2), GSXS.cyl("x", s0, s1, ty, -dz, tr, 2.2)), 0.7);
    P.kit("rubber", le(tr - 1, s1, s1 + 3, ty, dz, 24), le(tr - 1, s1, s1 + 3, ty, -dz, 24));
  }
  if (st.riser) P.sdf("furniture", GSXS.extrude(gsxShape([[-282, 20], [-282, 28], [-290, 32], [-372, 32], [-380, 28], [-380, 20]], 4), 15, 5), 0.8);
  if (t === "sopmod") P.kit("steel", it(6.5, 4.4, 0, 1).rotateY(Math.PI / 2).translate(-300, -12, st.half - 0.2), it(6.5, 4.4, 0, 1).rotateY(-Math.PI / 2).translate(-300, -12, -st.half + 0.2));
  else if (GSX_AR_STOCKS[t] == null) P.kit("steel", Q(4.5, st.half - 1, st.half + 0.4, -312, -24, 16), Q(4.5, -st.half - 0.4, -st.half + 1, -312, -24, 16));
  return P.out();
}




// ---------- Magpul AFG-2 angled fore grip (MAG414), drawn from the maker's figure (length 4.70 in) and a side
// photo of the grip: a thin rail bar along the top, the rear leg leaning forward to a small heel, the palm ramp at
// about 34 degrees with a through window between leg, ramp and bar, a finger knuckle where the ramp ends, a scalloped
// finger groove up to the bar and a short hook at the front. Grooves run across the ramp, the finger groove and the
// underside of the bar and wrap a few millimetres up the sides; three cross screws sit in counterbores and the rail
// bar's thumb nut is on the right side. Local frame as the base's: x forward, y down from the rail face, z across.
// Measured in mm from the grip's rear end (X) and its top edge (Y); the top edge wraps the rail 6 mm.
var GSX_AFG = {
  len: 119.4,
  out: [[0.8, 0, 1.5], [119.4, 0, 2], [119.4, 18, 3.5], [116, 24.9, 3.5], [111.8, 23.5, 2.5], [110, 14.5, 2], [100, 13.3, 0],
    [82, 13.4, 6], [70.5, 18.3, 4], [67.6, 21, 2], [66.4, 26, 1.8], [62.5, 26.3, 3], [56.7, 26.5, 0], [25.6, 47.5, 2],
    [24.6, 53, 3], [21.3, 56.3, 3.5], [18.2, 53.5, 3], [8, 27.5, 0], [4.2, 15, 1.8], [0.8, 13.3, 1.5]],
  win: [[16.4, 12.9, 1.5], [45.5, 12.9, 1.4], [19.6, 31.1, 3.5]],
  // groove sets along an edge from (X0,Y0) to (X1,Y1): first and last groove centre (mm along the edge), pitch,
  // width, depth, and how far up the sides they run
  grooves: [
    { a: [56.7, 26.5], b: [25.6, 47.5], s0: 3.2, n: 11, pitch: 3.05, w: 1.15, dep: 0.7, up: 8 },
    { a: [82, 13.4], b: [70.5, 18.3], s0: 1.5, n: 4, pitch: 2.9, w: 1.1, dep: 0.6, up: 6 },
    { a: [106.5, 13.3], b: [82, 13.4], s0: 0.8, n: 10, pitch: 2.55, w: 1.05, dep: 0.6, up: 8.2 }
  ],
  screws: [[8.1, 8.9], [16.8, 37.8], [115.1, 9.4]],
  knob: [60, 3.3]
};
function gsxAfg() {
  var A = GSX_AFG, X0 = A.len / 2, Y0 = 6;
  var L = function (p) { return [p[0] - X0, p[1] - Y0, p.length > 2 ? p[2] : 0]; };
  var loops = [GSXS.fillet(A.out.map(L)), GSXS.fillet(A.win.map(L))];
  var S = GSXS.shape(loops, 0.25);
  // a hair narrower toward the heel (moulding draft); edges rounded about 3 mm all round, the window's too
  var wf = function (x, y) { return 14.2 - 0.8 * gsxSm((y - 8) / 42); };
  var body = GSXS.extrude(S, wf, 3);
  // counterbores for the cross screws on both sides
  var cb = [];
  A.screws.forEach(function (s) {
    var q = L(s), zb = wf(q[0], q[1]) - 1;
    cb.push(GSXS.cyl("z", zb, zb + 3, q[0], q[1], 3.1, 0), GSXS.cyl("z", -zb - 3, -zb, q[0], q[1], 3.1, 0));
  });
  var solid = GSXS.sub(body, 0.35, ...cb);
  var sets = A.grooves.map(function (g) {
    var a = L(g.a), b = L(g.b), ux = b[0] - a[0], uy = b[1] - a[1], l = Math.sqrt(ux * ux + uy * uy);
    ux /= l; uy /= l;
    // inward normal: the side of the edge the solid is on (the outline runs with the part on its left)
    return { x0: a[0], y0: a[1], ux: ux, uy: uy, nx: -uy, ny: ux, l: l, s0: g.s0, s1: g.s0 + (g.n - 1) * g.pitch, pitch: g.pitch, w: g.w, dep: g.dep, up: g.up };
  });
  var groove = function (x, y) {
    var out = 0;
    for (var i = 0; i < sets.length; i++) {
      var g = sets[i], px = x - g.x0, py = y - g.y0, s = px * g.ux + py * g.uy;
      if (s < g.s0 - g.pitch || s > g.s1 + g.pitch) continue;
      var t = px * g.nx + py * g.ny;
      if (t > g.up + 1.5 || t < -2) continue;
      var k = Math.round((s - g.s0) / g.pitch);
      if (k < 0) k = 0; else if (k > Math.round((g.s1 - g.s0) / g.pitch)) k = Math.round((g.s1 - g.s0) / g.pitch);
      var dd = Math.abs(s - (g.s0 + k * g.pitch));
      var prof = gsxSm((g.w / 2 + 0.22 - dd) / 0.44);
      var v = g.dep * prof * gsxSm((g.up - t) / 1.6);
      if (v > out) out = v;
    }
    return out;
  };
  var grooved = GSXS.displace(solid, function (x, y) { return -groove(x, y); }, 0.8);
  var P = gsxPart().sdf("furniture", grooved, 0.42, { lip: 1.3 });
  // socket-head cross screws, a little below the faces, and the rail bar's thumb nut (right side of the gun is -z here)
  var heads = [], sockets = [];
  A.screws.forEach(function (s) {
    var q = L(s), w = wf(q[0], q[1]);
    [1, -1].forEach(function (sd) {
      // head face 0.5 mm below the grip's face, a hex socket in it
      var a = sd * (w - 1.3), b = sd * (w - 0.5);
      heads.push(Q(2.55, Math.min(a, b), Math.max(a, b), q[0], q[1], 18));
      sockets.push(Oo(1.25, sd * (w - 0.56), sd * (w - 0.42), 6, q[0], q[1]));
    });
  });
  P.kit("steel", ...heads);
  P.kit("black", ...sockets);
  // the thumb nut: a disc standing 2.4 mm proud with a rounded rim and a coin slot across it
  var k = L(A.knob), kw = wf(k[0], k[1]);
  P.kit("furniture", Q(5.1, -kw - 2.4, -kw + 0.4, k[0], k[1], 28), Q(4.4, -kw - 2.9, -kw - 2.3, k[0], k[1], 28));
  P.kit("black", X(k[0] - 3.6, k[0] + 3.6, k[1] - 0.45, k[1] + 0.45, -kw - 2.95, -kw - 2.75));
  P.kit("steel", Q(1.3, kw - 0.4, kw + 0.5, k[0], k[1], 12));
  return { geo: P.out(), span: [-68, 68] };
}

