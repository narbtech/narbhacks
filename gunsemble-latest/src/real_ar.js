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
  if (t === "ctr") {
    try { var ctr = gsxCtrStock(); if (ctr) return ctr; } catch (e) { gsxRErr("gsxCtrStock", e); }
  }
  if (t === "mod0") {
    try { var m0 = gsxMod0Stock(); if (m0) return m0; } catch (e) { gsxRErr("gsxMod0Stock", e); }
  }
  if (t === "m4") {
    try { var m4 = gsxM4Stock(); if (m4) return m4; } catch (e) { gsxRErr("gsxM4Stock", e); }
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

// ---------- Magpul CTR carbine stock (MAG310), drawn to the real stock: the side profile traced from a side photo of
// it (primaryarms MAG310-BLK_00.jpg, 7.733 px/mm, which matches Magpul's 7.0 in length and 5.2 in height) and
// Magpul's figures (1.7 in wide at most, a 0.30 in rubber butt pad). x forward, y up, the buffer tube's axis at y = 0
// with the housing's top 19.5 above it and the front face at x -246, where the base put its stock. The housing round
// the tube is full width (19 a side at the front, 20.2 at the back) down to a ledge 15 under the axis; below it the
// frame is an I-beam (a rim round every edge, the web 3 mm in) with the A-frame window, a slot in the rear column, one
// in the diagonal strut and the toe's lanyard hole. Two long slots and a short one open the housing into the tube
// channel, with a plain panel between them (no markings). The QD sling boss sits at the window's top rear corner with
// a steel cup through it; the friction-lock lever hangs under the housing from a pin at its front, its tail ribbed
// underneath; the release latch fills the front under the housing (a pivot screw near its front, finger ridges along
// its lower edge, a small pin behind its chamfer); the rubber pad's front is toothed against the frame, its back ribbed.
var GSX_CTR = {
  // frame outline without the pad: [x, y, fillet]
  body: [[-246.7, 19.5, 4], [-246.0, 3.0], [-246.3, -12.0], [-247.3, -25.0], [-248.3, -32.7, 2.5], [-262.0, -32.4], [-275.4, -31.6, 4],
    [-310.5, -54.4, 1], [-378.9, -101.5, 4], [-382.6, -108.6, 5], [-388.5, -112.2, 4], [-400.9, -112.3, 1.5],
    [-401.8, -101.9], [-403.0, -85.4], [-404.8, -67.4], [-407.0, -49.7], [-408.7, -38.0], [-410.7, -25.4], [-413.2, -12.1], [-414.6, -3.0],
    [-414.9, 2.0], [-414.8, 19.0, 1], [-414.0, 20.6, 1], [-412.4, 20.9, 1], [-410.0, 20.8, 1], [-408.2, 19.5, 1.5]],
  // the housing round the tube: the frame's outline down to the ledge 15.5 under the axis
  house: [[-246.7, 19.5, 4], [-246.0, 3.0], [-246.3, -12.0], [-246.6, -15.5, 1.5], [-412.6, -15.5, 1], [-413.2, -12.1], [-414.6, -3.0], [-414.9, 2.0],
    [-414.8, 19.0, 1], [-414.0, 20.6, 1], [-412.4, 20.9, 1], [-410.0, 20.8, 1], [-408.2, 19.5, 1.5]],
  // the A-frame window: top edge under the housing, front edge at the latch, the diagonal strut, the rear column and
  // round the QD boss (9.3 from its centre)
  win: [[-366.5, -23.2, 2.5], [-320.6, -23.4, 3], [-316.9, -28.5], [-317.1, -31.8, 2], [-319.2, -35.1, 3], [-386.3, -85.9, 4.5], [-390.8, -44.0, 3],
    [-389.0, -38.7], [-386.4, -38.7], [-383.9, -38.1], [-381.7, -36.8], [-379.9, -35.0], [-378.7, -32.7, 1.5]],
  // through slots: [ax, ay, bx, by, r]
  holes: [[-398.9, -39.0, -395.6, -66.1, 2.5], [-366.8, -81.6, -343.2, -64.0, 2.0], [-394.2, -102.4, -390.5, -102.4, 2.5]],
  // the frame's back edge (the pad's joint) and the pad's back, by height
  joint: [[19, -414.8], [2, -414.9], [-3, -414.6], [-12.1, -413.2], [-25.4, -410.7], [-38, -408.7], [-49.7, -407.0], [-67.4, -404.8], [-85.4, -403.0], [-101.9, -401.8], [-112.3, -400.9]],
  back: [[11.7, -423.7], [0.9, -423.7], [-6.8, -422.9], [-15.4, -421.4], [-22.9, -419.9], [-35.1, -417.9], [-46.7, -416.0], [-58.6, -414.5], [-72.1, -412.9], [-85.4, -411.6], [-101.9, -410.6], [-106.5, -410.1]],
  pad: [[-416.0, 19.0, 0.8], [-424.0, 19.0, 6], [-423.7, 0.9], [-422.9, -6.8], [-421.4, -15.4], [-419.9, -22.9], [-417.9, -35.1], [-416.0, -46.7], [-414.5, -58.6],
    [-412.9, -72.1], [-411.6, -85.4], [-410.6, -101.9], [-409.6, -111.5, 5], [-402.1, -111.5, 0.8], [-403.0, -101.9], [-404.2, -85.4], [-406.0, -67.4],
    [-408.2, -49.7], [-409.9, -38.0], [-411.9, -25.4], [-414.4, -12.1], [-415.8, -3.0], [-416.1, 2.0]],
  qd: [-387.4, -29.5], qdR: 7.8, qdHalf: 12.6, cupR: 6.0, boreR: 4.85,
  lever: [[-319.6, -16.5, 1.5], [-319.6, -26.6, 1.8], [-329.0, -27.8, 4], [-363.0, -37.6, 1.5], [-366.4, -36.8, 1.5], [-366.7, -30.4, 1.5], [-363.8, -28.4, 1],
    [-351.7, -23.0, 2], [-335.0, -16.5, 2]],
  pin: [-326.7, -20.5],
  latch: [[-305.5, -29.8, 1], [-292.2, -15.9, 1], [-251.2, -15.9, 2.5], [-251.2, -32.1, 2.5], [-274.8, -32.1, 4], [-305.5, -52.0, 1.5]],
  screw: [-254.4, -26.0], pin2: [-305.2, -22.9]
};
// x at height y from a [y, x] table running down
function gsxYTab(T, y) {
  if (y >= T[0][0]) return T[0][1];
  for (var i = 1; i < T.length; i++) if (y >= T[i][0]) { var a = T[i - 1], b = T[i]; return b[1] + (a[1] - b[1]) * (y - b[0]) / (a[0] - b[0]); }
  return T[T.length - 1][1];
}
// closed outline of a slot of radius r between the centres a and b
function gsxStadium(ax, ay, bx, by, r, n) {
  var a0 = Math.atan2(by - ay, bx - ax), out = [], i;
  n = n || 8;
  for (i = 0; i <= n; i++) { var t = a0 - Math.PI / 2 + Math.PI * i / n; out.push([bx + r * Math.cos(t), by + r * Math.sin(t)]); }
  for (i = 0; i <= n; i++) { var u = a0 + Math.PI / 2 + Math.PI * i / n; out.push([ax + r * Math.cos(u), ay + r * Math.sin(u)]); }
  return out;
}
// a rounded slot [x0, x1] x [y0, y1] (corner radius r) cut in from each side down to |z| = zIn (a number or fn(x))
function gsxSideSlot(x0, x1, y0, y1, r, zIn) {
  var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2 - r, hy = (y1 - y0) / 2 - r;
  return { f: function (x, y, z) {
    var qx = Math.abs(x - cx) - hx, qy = Math.abs(y - cy) - hy, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.max(Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r, (typeof zIn === "function" ? zIn(x) : zIn) - Math.abs(z));
  }, b: [x0, y0, -30, x1, y1, 30] };
}
// grooves across a straight edge: from a along the unit direction u, n the edge's outward normal; grooves every p
// (centred on whole multiples of p) for s in [s0, s1], gw wide, dp deep into the face, across |z| < zh
function gsxEdgeGrooves(ax, ay, ux, uy, nx, ny, s0, s1, p, gw, dp, zh) {
  var xs = [], ys = [];
  [s0, s1].forEach(function (s) { [-dp - 0.5, 3].forEach(function (d) { xs.push(ax + ux * s + nx * d); ys.push(ay + uy * s + ny * d); }); });
  return { f: function (x, y, z) {
    var px = x - ax, py = y - ay, s = px * ux + py * uy, dn = px * nx + py * ny, m = s - p * Math.round(s / p);
    return Math.max(Math.abs(m) - gw / 2, -dn - dp, dn - 3, s0 - s, s - s1, Math.abs(z) - zh);
  }, b: [Math.min.apply(null, xs) - gw, Math.min.apply(null, ys) - gw, -zh, Math.max.apply(null, xs) + gw, Math.max.apply(null, ys) + gw, zh] };
}
function gsxCtrStock() {
  var C = GSX_CTR;
  var H = function (x) { return 19.0 + 1.2 * gsxSm((-255 - x) / 140); };
  var PW = function (y) { return 20.6 - 4.6 * gsxSm((-15 - y) / 90); };
  var loops = [GSXS.fillet(C.body), GSXS.fillet(C.win)];
  C.holes.forEach(function (h) { loops.push(gsxStadium(h[0], h[1], h[2], h[3], h[4], 8)); });
  var S = GSXS.shape(loops, 0.35), jx = function (y) { return gsxYTab(C.joint, y); };
  // the frame 11.5 a side with its edges rounded; webs 3 mm in (8.6 a side) wherever a point is over 2.6 from every
  // edge: down the struts, the toe and the rear column (below the window's top, and up to the housing behind the
  // boss), never in the strip round the lever's pin, the latch's pocket or the ridge along the pad
  var frame = GSXS.extrude(S, 11.5, 1.8);
  var web = function (yTop, xEnd) {
    return { f: function (x, y, z) { return Math.max(S.d(x, y) + 2.6, y - yTop, x - xEnd, jx(y) + 5.5 - x, 8.6 - Math.abs(z)); }, b: [-412, -112, -14, xEnd, yTop, 14] };
  };
  frame = GSXS.sub(frame, 1.2, web(-25.5, -313.0), web(-17.5, -392.5));
  // the housing round the tube (19 a side at the front, 20.2 at the back) down to the ledge; its top edges rounded 5
  // (the sloping cheek weld), its lower edges 2.2
  var house = GSXS.extrude(gsxShape(C.house, 0, 0.35), function (x) { return H(x); }, function (x, y) { return 2.2 + 2.8 * gsxSm((y - 6) / 10) + 0.8 * gsxSm((x + 252) / 3); });
  // the ridge along the pad's joint, as wide as the pad; the front wall that frames the latch
  var rp = C.joint.map(function (p) { return [p[1], p[0]]; }).concat(C.joint.slice().reverse().map(function (p) { return [p[1] + 5.5, p[0]]; }));
  var ridge = GSXS.extrude(gsxShape(rp, 0, 0.3), function (x, y) { return PW(y) - 0.2; }, 2.0);
  var body = GSXS.blend(1.0, frame, house, ridge, GSXS.box(-251.8, -248.1, -32.4, -14.0, -13.6, 13.6, 1.2),
    GSXS.cyl("z", -C.qdHalf, C.qdHalf, C.qd[0], C.qd[1], C.qdR, 0.8));
  body = GSXS.sub(body, 0.6,
    GSXS.cyl("x", -404, -240, 0, 0, 15.3, 0),                                      // the tube channel
    GSXS.cyl("z", -30, 30, C.qd[0], C.qd[1], C.cupR, 0),                            // the QD cup's seat
    gsxSideSlot(-391.2, -362.0, -10.2, -4.9, 2.65, 12), gsxSideSlot(-300.8, -271.6, -10.2, -4.9, 2.65, 12),
    gsxSideSlot(-402.3, -398.1, -11.0, -4.6, 1.4, 12));
  var P = gsxPart().sdf("furniture", body, 1.05, { lip: 1.6 });
  // the plain panel between the slots carries Magpul's lettering on the real stock: left plain here (no markings)
  // friction-lock lever: pin at the front, the tail's underside ribbed
  var lev = GSXS.extrude(gsxShape(C.lever, 0, 0.25), 10.5, 1.5);
  lev = GSXS.sub(lev, 0.25, gsxEdgeGrooves(-329.0, -27.8, -0.961, -0.277, 0.277, -0.961, 22, 33.5, 1.9, 0.8, 0.6, 12));
  P.sdf("furniture", lev, 0.5, { lip: 1.2 });
  // release latch: finger ridges along its lower edge
  var lat = GSXS.extrude(gsxShape(C.latch, 0, 0.25), 13.2, 2.0);
  lat = GSXS.sub(lat, 0.3, gsxEdgeGrooves(-305.5, -52.0, 0.839, 0.544, 0.544, -0.839, 1.5, 24, 2.7, 1.1, 0.8, 15));
  P.sdf("furniture", lat, 0.55, { lip: 1.2 });
  // rubber pad: back ribbed (fading at the edges), teeth along the front against the frame's joint
  var pad = GSXS.extrude(gsxShape(C.pad, 0, 0.25), function (x, y) { return PW(y); }, 3.0);
  pad = GSXS.displace(pad, function (x, y, z) {
    if (y > 11 || y < -106) return 0;
    var xb = gsxYTab(C.back, y), k = gsxSm((xb + 2.5 - x) / 1.5) * (1 - gsxSm((Math.abs(z) - (PW(y) - 2.6)) / 1.2)) * gsxSm((11 - y) / 3) * gsxSm((y + 106) / 3);
    return k * 0.3 * Math.cos(y * Math.PI * 2 / 2.6);
  }, 0.35);
  P.sdf("rubber", pad, 0.7, { lip: 1.3 });
  // the pad's teeth in the joint below the housing (2.2 mm pitch, 0.9 high), seen from the sides: a zigzag band
  // following the joint and the pad's width
  var tz = [], tb = [];
  for (var k = 0, yy = -11; yy > -108.9; k++, yy -= 1.1) { var xf = jx(yy) - 1.2; tz.push([xf + (k % 2 ? 0.95 : 0.05), yy]); tb.push([xf - 0.5, yy]); }
  var tg = q(N(tz.concat(tb.reverse())), 0, 1), tp = tg.attributes.position;
  for (var i2 = 0; i2 < tp.count; i2++) tp.setZ(i2, PW(tp.getY(i2)) - 2.6 + tp.getZ(i2) * 1.9);
  tp.needsUpdate = true; tg.computeVertexNormals();
  P.kit("rubber", tg, Ur(tg));
  // steel QD cup through the boss; the lever's pin, the latch's pivot screw (hex socket) and the small pin
  var c = C.cupR, qc = C.qd, s = C.screw;
  P.kit("steel", it(c, C.boreR, -C.qdHalf + 0.3, C.qdHalf - 0.3, 0, 0, 32).rotateY(Math.PI / 2).translate(qc[0], qc[1], 0));
  P.kit("blued", Q(3.3, -11.9, 11.9, C.pin[0], C.pin[1], 24), Q(1.7, 11.7, 12.4, C.pin2[0], C.pin2[1], 16), Q(1.7, -12.4, -11.7, C.pin2[0], C.pin2[1], 16),
    Q(2.3, 12.9, 13.8, s[0], s[1], 20), Q(2.3, -13.8, -12.9, s[0], s[1], 20));
  P.kit("black", Q(1.05, 13.74, 13.86, s[0], s[1], 6), Q(1.05, -13.86, -13.74, s[0], s[1], 6));
  return P.out();
}

// ---------- BCM Gunfighter Mod 0 stock (BCM-GFS-MOD-0; catalog style "mod0"), drawn to BCM's photos of the real stock.
// The side profile is traced from the wolf-grey stock's right side (bravocompanyusa.com, product 1746's second image:
// 4.63 px/mm from its 5 in butt pad, the QD socket's bore reading 9.5 mm for the 9.6 it is) with the camera's turn of
// about 7 degrees taken out (the pad's ribbed back shows as a 4.8 mm band and the socket's far end sits 4.7 mm behind
// its near end). The back sits 6.5 mm ahead of the CTR's (a review gives lengths of pull 0.25 in shorter than the CTR's
// at the same stops), which leaves the nose where the CTR's is; 42 mm across (the review's 1.7 in, BCM's cut-away
// drawing). As BCM moulds it: the housing round the tube with a flat comb, broad chamfers down to the sides and a
// faceted nose; the narrower latch housing under it, stepped in at a ledge, its back corner rounded (the release
// lever's pad on its sloping front, a stippled panel underneath, a screw's hole each side); behind a seam, the butt
// frame (its heel 1.2 mm over the comb): the QD socket's boss on a strut each side with a steel cup through it, the
// sling slot through under the strut, a bar, the recessed triangle and the brace ribbed across its face; the sling tab
// with three windows under the junction; the rubber butt pad, ribbed across its back. No markings. x forward, y up, the
// buffer tube's axis at y = 0, z across.
var GSX_MOD0 = {
  W: 21.0, WL: [12.8, 12.8], ch: 9.0, rel: 0.8, WS: 20.8, WB: 17.8, WC: 19.4,   // half widths; the comb's chamfers leave the sides at y 9
  // the housing and the frame round the tube [x, y, fillet]: heel, comb, nose, the ledge over the latch housing and round
  // its back corner to the junction, under the strut's top, the pad's joint
  up: [[-401.0, 19.2, 1.2], [-398.2, 18.0, 1.5], [-256.5, 18.0, 1.0], [-252.6, 16.4], [-250.9, 15.3], [-249.6, 13.1], [-248.3, 8.8], [-247.5, 4.5],
    [-247.15, 1.0], [-247.4, -3.0], [-248.5, -8.7], [-249.2, -12.8], [-249.8, -17.1], [-250.3, -21.4], [-251.4, -25.8], [-252.4, -29.0, 0.6],
    [-336.0, -31.8, 5.0], [-351.8, -52.6, 1.0], [-353.6, -52.6], [-353.6, -35.0], [-404.1, -35.0], [-404.1, -22.0], [-405.7, -11.9], [-406.3, -6.1],
    [-407.4, -0.2], [-409.8, 8.1], [-411.8, 14.1], [-413.8, 19.2, 0.6]],
  // the nose's silhouette [y, x] running down: the front chamfers follow it
  nose: [[18, -256.5], [16.4, -252.6], [15.3, -250.9], [13.1, -249.6], [8.8, -248.3], [4.5, -247.5], [1, -247.15], [-3, -247.4], [-8.7, -248.5],
    [-12.8, -249.2], [-17.1, -249.8], [-21.4, -250.3], [-25.8, -251.4], [-29.0, -252.4], [-30.1, -252.6], [-32.2, -253.5], [-34.4, -254.6], [-36.5, -257.0],
    [-37.6, -259.1], [-38.7, -261.4], [-40.9, -266.1], [-43.1, -270.9], [-45.2, -276.6]],
  // the latch housing (its top and back run on inside the housing)
  lo: [[-250.5, -26.0], [-252.4, -29.0], [-252.6, -30.1], [-253.5, -32.2], [-254.6, -34.4], [-257.0, -36.5], [-259.1, -37.6], [-261.4, -38.7], [-266.1, -40.9],
    [-270.9, -43.1], [-276.6, -45.2, 2.0], [-351.8, -53.2, 1.2], [-353.0, -52.4], [-338.0, -27.0]],
  // the frame under the housing: strut, junction, brace, toe, rear column; the sling slot through it
  fr: [[-352.4, -34.3, 0.6], [-352.4, -47.6, 0.6], [-356.2, -51.8, 1.2], [-362.7, -57.9, 1.0], [-397.6, -105.3, 2.5], [-399.6, -107.4, 1.2],
    [-402.7, -107.4, 0.5], [-403.3, -95.0], [-404.1, -80.0], [-404.1, -34.3, 0.5]],
  slot: [[-400.0, -47.7, 0.8], [-366.2, -47.95, 1.0], [-363.6, -48.6, 0.5], [-369.8, -49.4, 1.0], [-400.0, -52.4, 0.8]],
  tri: [[-400.2, -61.0, 2.2], [-368.4, -56.7, 2.0], [-400.2, -98.6, 3.0]],           // recessed both sides to a wall 8 thick
  // the seam between the housing and the butt frame: everything in front of it is the housing
  seam: [[-399.0, 25], [-398.3, 19.6], [-397.97, 17.1], [-395.35, 12.1], [-393.6, 8.1], [-391.4, 4.2], [-389.2, 0.2], [-388.0, -1.7, 1.2],
    [-352.8, -1.7, 3.0], [-352.8, -75], [-230, -75], [-230, 25]],
  // the frame's back edge (the pad's joint) and the pad's back, by height [y, x]
  joint: [[19.2, -413.8], [14.1, -411.8], [8.1, -409.8], [-0.2, -407.4], [-6.1, -406.3], [-11.9, -405.7], [-22, -404.1], [-80, -404.1], [-95, -403.3], [-107.4, -402.7]],
  back: [[18.6, -414.5], [17.0, -415.3], [14.5, -416.4], [11.5, -417.2], [8.0, -417.5], [0.0, -417.5], [-19, -416.4], [-52, -415.1], [-73, -413.6],
    [-95, -410.4], [-103.5, -407.8], [-107.4, -405.6]],
  qd: [-379.5, -35.5], qdR: 7.6, qdHalf: 21.4, cupR: 5.6, boreR: 4.8,
  block: [-363.9, -353.0, -47.6, -33.6, 21.1],                                   // the strut's front end, a little proud
  brace: [-362.7, -57.9, -397.6, -105.3],                                         // the brace's face, ribbed across
  tab: [[-349.8, -52.2], [-349.2, -56.6, 2.2], [-353.0, -61.7, 3.5], [-359.2, -60.6, 2.5], [-361.3, -56.0, 1.5], [-359.8, -51.6]],
  win: [-357.6, -352.4, 6.6, 2.1],                                                // the tab's windows: x from, to, z apart, half width
  lever: [-266.15, -40.9, -0.907, -0.420, 6.0, 8.5],                             // the release lever's pad: middle, along, half length, half width
  panel: [-348, -300, 10],                                                        // the stippled panel under the latch housing
  hole: [-326.1, -40.0, 1.5]
};
function gsxMod0Stock() {
  var M = GSX_MOD0, G = GSXS, W = M.W, ab = Math.abs;
  var xN = function (y) { return gsxYTab(M.nose, y); };
  var WLf = function (y) { return M.WL[0] + (M.WL[1] - M.WL[0]) * Math.min(1, Math.max(0, (-30 - y) / 23)); };
  // the housing and frame round the tube: full width; behind the seam the frame's side eases in 0.8 below its corner, so
  // the strut and the socket's boss stand proud of it. The comb's chamfers run from the sides at y 9 to the top 13 a side;
  // the nose's corners are chamfered 4.5 along its silhouette
  var up0 = G.extrude(gsxShape(M.up, 0, 0.3), function (x, y) { return W - M.rel * gsxSm((-6 - y) / 8) * gsxSm((-353.2 - x) / 0.8); }, 1.5);
  var up = { f: function (x, y, z) {
    var d = up0.f(x, y, z), az = ab(z);
    d = G.smax(d, 0.747 * (az - W) + 0.664 * (y - M.ch), 2.0);
    return G.smax(d, 0.7071 * (x - xN(y) + az - W) + 3.2, 1.5);
  }, b: up0.b };
  // the latch housing, 12.8 a side under the ledge, its front corners chamfered
  var lo0 = G.extrude(gsxShape(M.lo, 0, 0.3), function (x, y) { return WLf(y); }, 2.2);
  var lo = { f: function (x, y, z) { return G.smax(lo0.f(x, y, z), 0.7071 * (x - xN(y) + ab(z) - WLf(y)) + 2.2, 1.2); }, b: lo0.b };
  // the frame: the strut 20.8 a side, the bar and brace 17.8, the rear column 19.4
  var fr = G.extrude(G.shape([G.fillet(M.fr), G.fillet(M.slot)], 0.3), function (x, y) {
    var a = gsxSm((y + 48.4) / 1.4), c = gsxSm((-399.2 - x) / 1.2), w = M.WB + (M.WC - M.WB) * c;
    return w + (M.WS - w) * a;
  }, 1.4);
  var q = M.qd, k = M.block;
  var body = G.blend(1.2, up, lo, fr, G.cyl("z", -M.qdHalf, M.qdHalf, q[0], q[1], M.qdR, 1.4), G.box(k[0], k[1], k[2], k[3], -k[4], k[4], 0.9));
  // the release lever's pocket in the sloping front, the screw's hole each side, the tube's channel, the cup's seat
  var L = M.lever, lang = Math.atan2(L[3], L[2]) * 180 / Math.PI, h = M.hole;
  var pocket = G.rotZ(G.box(L[0] - L[4] - 0.5, L[0] + L[4] + 0.5, L[1] - 0.6, L[1] + 3, -L[5] - 0.5, L[5] + 0.5, 0.4), lang, L[0], L[1]);
  body = G.sub(body, 0.6, G.cyl("x", -400.5, -240, 0, 0, 15.3, 0), G.cyl("z", -30, 30, q[0], q[1], M.cupR, 0), pocket,
    G.cyl("z", WLf(h[1]) - 1.6, 20, h[0], h[1], h[2], 0), G.cyl("z", -20, -WLf(h[1]) + 1.6, h[0], h[1], h[2], 0));
  var tri = gsxShape(M.tri, 0, 0.3);
  body = G.sub(body, 1.0, { f: function (x, y, z) { return Math.max(tri.d(x, y), 4.0 - ab(z)); }, b: [tri.b[0] - 1, tri.b[1] - 1, -30, tri.b[2] + 1, tri.b[3] + 1, 30] });
  // the housing and the butt frame are two mouldings: split along the seam with a hairline gap between them
  var F = gsxShape(M.seam, 0, 0.3);
  var front = G.inter(body, { f: function (x, y) { return F.d(x, y) + 0.15; }, b: [F.b[0], F.b[1], -30, F.b[2], F.b[3], 30] }, 0.8);
  var rear = G.inter(body, { f: function (x, y) { return 0.15 - F.d(x, y); }, b: [body.b[0], body.b[1], body.b[2], -351.5, body.b[4], body.b[5]] }, 0.8);
  // the stippled panel under the latch housing
  var pn = M.panel;
  var tex = function (x, y, z, nx, ny) {
    if (ny > -0.75 || x < pn[0] || x > pn[1] || ab(z) > pn[2]) return null;
    return [1, 0, 0.9, gsxSm(Math.min(x - pn[0], pn[1] - x, pn[2] - ab(z)) / 0.5)];
  };
  var P = gsxPart().sdf("furniture", front, 1.0, { lip: 1.6, tex: tex }).sdf("furniture", rear, 1.0, { lip: 1.6 });
  // the release lever's pad standing 0.4 out of its pocket
  P.sdf("furniture", G.rotZ(G.box(L[0] - L[4], L[0] + L[4], L[1] - 0.8, L[1] + 0.4, -L[5], L[5], 0.45), lang, L[0], L[1]), 0.45, { lip: 1.2 });
  // the sling tab under the junction, three windows through its foot
  var wn = M.win, win = function (zc) { return G.box(wn[0], wn[1], -64, -58.2, zc - wn[3], zc + wn[3], 0.6); };
  P.sdf("furniture", G.sub(G.extrude(gsxShape(M.tab, 0, 0.2), 10.5, 1.6), 0.5, win(-wn[2]), win(0), win(wn[2])), 0.5, { lip: 1.2 });
  // rubber butt pad: from the joint (a hairline behind it) to its back, ribbed across the back
  var jx = function (y) { return gsxYTab(M.joint, y); }, bk = function (y) { return gsxYTab(M.back, y); };
  var padPts = M.joint.map(function (p) { return [p[1] - 0.3, p[0]]; });
  padPts.push([-405.6, -107.4, 1.5]);
  M.back.slice().reverse().forEach(function (p, i) { if (i > 0) padPts.push([p[1], p[0]]); });
  var PW = function (y) { return 20.8 - 3.0 * gsxSm((-20 - y) / 85); };
  var pad = G.extrude(gsxShape(padPts, 0, 0.25), function (x, y) { return PW(y); }, 2.6);
  pad = G.displace(pad, function (x, y, z) {
    if (y > 13 || y < -104) return 0;
    var kk = gsxSm((bk(y) + 2.4 - x) / 1.4) * (1 - gsxSm((ab(z) - (PW(y) - 2.8)) / 1.2)) * gsxSm((13 - y) / 3) * gsxSm((y + 104) / 3);
    return kk * 0.3 * Math.cos(y * Math.PI * 2 / 2.2);
  }, 0.35);
  P.sdf("rubber", pad, 0.72, { lip: 1.3 });
  // ribs across the brace's face, 1.9 apart
  var B = M.brace, ux = B[2] - B[0], uy = B[3] - B[1], bl = Math.sqrt(ux * ux + uy * uy), ang = Math.atan2(uy, ux), ribs = [];
  ux /= bl; uy /= bl;
  for (var s = 3.0; s < bl - 2.8; s += 1.9) ribs.push(z(-0.5, 0.5, -0.45, 0.42, -15.6, 15.6, 0.3, 1).rotateZ(ang).translate(B[0] + ux * s, B[1] + uy * s, 0));
  P.kit("furniture", ...ribs);
  // the steel QD cup through the boss; the screw's hole dark at the bottom of each pocket
  P.kit("steel", it(M.cupR, M.boreR, -M.qdHalf + 0.3, M.qdHalf - 0.3, 0, 0, 32).rotateY(Math.PI / 2).translate(q[0], q[1], 0));
  var hz = WLf(h[1]) - 1.55;
  P.kit("black", Q(h[2] - 0.05, hz - 0.1, hz, h[0], h[1], 14), Q(h[2] - 0.05, -hz, -hz + 0.1, h[0], h[1], 14));
  return P.out();
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxMod0Stock = gsxMod0Stock; } catch (e) {}

// ---------- Midwest Industries Combat Rail M-LOK: the default AR-15 handguard (style "mlok", any length)
// Midwest's figures (MI-CRM15 at Midwest Gun Works): 1.5 in outside, 1.3 in inside, seven sides of M-LOK, a continuous
// top rail, two QD sling sockets, a clamp on the barrel nut. Layout read off primaryarms' side photo of the 13.375 in
// rail (MI-CRM13.375_01.jpg, 5.65 px/mm): slots 32 x 7 mm on 40 mm centres in rows that line up, starting 52 mm from
// the rear on the 45-degree faces (a short slot behind the first full one on the sides), a row of round holes through the
// rail's base under every rail slot (about 6 mm on the real rail; 3.8 mm here, where the riser under the rail is lower
// because the rail height and tube size stay the app's), the clamp 42 mm long, standing a little proud of the sides
// with a rounded front edge and a slanted lower front, two black socket-head screws low on the right sitting on its
// face, the QD socket in front of it, the front end square across the sides with a chamfer under
// it. The octagon keeps the base size (39 mm across flats) so lights, grips and covers still sit on its faces. The
// engraved maker's name and logo are left off.
var GSX_MLOK = {
  A: 19.5, Ai: 16.8, rc: 0.8,
  slotHL: 16, slotHW: 3.5, slotR: 1.5, first: 68, sideFirst: 108, pitch: 40, shortC: 76.2, shortHL: 7.8, endGap: 16,
  clampL: 42, clampY0: -28.2, clampZ: 20.7, clampTop: 8.6, clampR: 2.0, screws: [13.1, 27.7], screwY: -21.7, headR: 3.8, qdX: 48.5, qdR: 4.75,
  holeR: 1.9, holeY: 21.75, holeFrom: 55, bandTop: 25.0, railBack: 4.2
};
// exact distance to a regular octagon in the (z, y) plane with flats up, down and to the sides; r is the inradius
function gsxOct(z, y, r) {
  var kx = -0.9238795325, ky = 0.3826834323, kz = 0.4142135623, px = Math.abs(z), py = Math.abs(y);
  var d1 = Math.min(kx * px + ky * py, 0); px -= 2 * d1 * kx; py -= 2 * d1 * ky;
  var d2 = Math.min(-kx * px + ky * py, 0); px += 2 * d2 * kx; py -= 2 * d2 * ky;
  px -= Math.max(-kz * r, Math.min(kz * r, px)); py -= r;
  return Math.sqrt(px * px + py * py) * (py < 0 ? -1 : 1);
}
function gsxRRect(u, v, hu, hv, rr) {
  var qx = Math.abs(u) - hu + rr, qy = Math.abs(v) - hv + rr, ox = Math.max(qx, 0), oy = Math.max(qy, 0);
  return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - rr;
}
// slot centres along a face from the rear end e to the front end r (side faces start one pitch later)
function gsxMlokSlots(e, r, side) {
  var M = GSX_MLOK, out = [];
  for (var c = e + (side ? M.sideFirst : M.first); c + M.slotHL <= r - M.endGap; c += M.pitch) out.push(c);
  return out;
}
function gsxArMlok(len) {
  var M = GSX_MLOK, e = lo.HG_START, r = e + len * 25.4, A = M.A;
  if (!(len > 3)) return null;
  var S45 = gsxMlokSlots(e, r, false), S90 = gsxMlokSlots(e, r, true);
  // the front: square across the sides, leaning back above y 8 and cut back under y -7.5 (13.7 mm at the bottom)
  var front = function (x, y) { return Math.max(x - r, 0.974 * (x - r) + 0.225 * (y - 8), 0.643 * (x - r) - 0.766 * (y + 7.5)); };
  var oct = { f: function (x, y, z) { return Math.max(gsxOct(z, y, A - M.rc) - M.rc, e - x, front(x, y)); }, b: [e - 1, -A - 1, -A - 1, r + 1, A + 1, A + 1] };
  // the clamp: 1.2 mm proud of the sides, edges rounded 2 mm, its lower front slanting from (44, -17.3) to (33, -27)
  // as in the photo; blended into the tube so the step in front of it is a soft shoulder
  var clamp = GSXS.inter(GSXS.box(e, e + M.clampL, M.clampY0, M.clampTop, -M.clampZ, M.clampZ, M.clampR),
    GSXS.plane(0.661, -0.75, 0, 0.661 * (e + 44) + 12.975, [e - 1, M.clampY0 - 1, -M.clampZ - 1, e + M.clampL + 1, M.clampTop + 1, M.clampZ + 1]));
  var inner = { f: function (x, y, z) { return gsxOct(z, y, M.Ai); }, b: [e - 5, -M.Ai - 1, -M.Ai - 1, r + 5, M.Ai + 1, M.Ai + 1] };
  var body = GSXS.sub(GSXS.blend(1.0, oct, clamp), 0, inner);
  // M-LOK slots on the seven faces under the rail: the face nearest the point decides which slots apply
  var slots = { f: function (x, y, z) {
    var k = Math.round(Math.atan2(z, y) / (Math.PI / 4));
    if (k === 0) return 50;
    var f = k * Math.PI / 4, sn = Math.sin(f), cs = Math.cos(f), w = z * sn + y * cs, v = z * cs - y * sn;
    var side = k === 2 || k === -2, L = side ? S90 : S45, d = 50;
    if (L.length) {
      var j = Math.round((x - L[0]) / M.pitch); j = j < 0 ? 0 : j >= L.length ? L.length - 1 : j;
      d = gsxRRect(x - L[j], v, M.slotHL, M.slotHW, M.slotR);
    }
    if (side) d = Math.min(d, gsxRRect(x - (e + M.shortC), v, M.shortHL, M.slotHW, M.slotR));
    return Math.max(d, M.Ai - 1.5 - w, w - A - 1.5);
  }, b: [e + 20, -A - 2, -A - 2, r, A + 2, A + 2] };
  var sx = M.screws;
  // slots and the QD socket keep sharp edges (rounder cuts at this mesh step grow thorns at the slot corners)
  body = GSXS.sub(body, 0, slots, GSXS.cyl("z", -30, 30, e + M.qdX, 0, M.qdR, 0));
  var P = gsxPart().sdf("handguard", body, 0.9, { lip: 1.3 });
  // the rail's base under the Picatinny rail, with a 3 mm hole through it under every rail slot from 55 mm on.
  // Its bottom is a shallow V inside the octagon's top wall so no face inside the wall lies edge-on in a side view.
  var ph = lo.RAIL_PHASE, j0 = Math.ceil((e + M.holeFrom - ph) / 10), j1 = Math.floor((r - 9 - ph) / 10);
  var band = { f: function (x, y, z) {
    var az = Math.abs(z);
    return Math.max(az - 7.8, y - M.bandTop, 16.9 + 0.2 * az - y, e - x, 0.974 * (x - r) + 0.225 * (y - 8));
  }, b: [e - 1, 16.5, -8.5, r + 1, M.bandTop + 0.5, 8.5] };
  var holes = j1 >= j0 ? { f: function (x, y, z) {
    var j = Math.round((x - ph) / 10); j = j < j0 ? j0 : j > j1 ? j1 : j;
    var dx = x - (ph + j * 10), dy = y - M.holeY;
    return Math.sqrt(dx * dx + dy * dy) - M.holeR;
  }, b: [ph + j0 * 10 - 3, M.holeY - 3, -9, ph + j1 * 10 + 3, M.holeY + 3, 9] } : null;
  P.sdf("handguard", holes ? GSXS.sub(band, 0, holes) : band, 0.45, { lip: 1.2 });
  // the Picatinny rail itself (the base's, standing on the band), the anti-rotation tabs and the clamp screws
  P.kit("handguard", Gr(e, r - M.railBack, lo.RAIL_TOP, { phase: ph, neck: 6.0 }), w6e(e));
  // socket-head cap screws, black oxide: heads 7.6 mm across standing on the clamp's face, a chamfer round the top
  // and a hex socket in it
  sx.forEach(function (s) {
    var cz = M.clampZ;
    P.kit("blued", Q(M.headR, cz - 0.3, cz + 1.35, e + s, M.screwY, 28), Q(M.headR - 0.35, cz + 1.35, cz + 1.75, e + s, M.screwY, 28));
    P.kit("black", Oo(1.7, cz + 1.72, cz + 1.8, 6, e + s, M.screwY));
  });
  return P.out();
}
// M-LOK covers on the 45-degree faces, in the Combat Rail's slots (the base put them where its own slots were)
function gsxArMlokCovers(t, e2, len, n) {
  if (t !== "oct") return null;
  var a = lo.HG_START, d = gsxMlokSlots(a, a + len * 25.4, false), o = new U();
  if (!d.length) return null;
  IH(t, e2).forEach(function (s) {
    var l = EH(s.angle);
    if (!s.slots || l % 90 === 0) return;
    var c = (s.t0 + s.t1) / 2, u = Math.min(5.6, (s.t1 - s.t0) / 2 - 0.4), f = [], h, m, y, w;
    if (n === "type1") d.forEach(function (q) { f.push(z(q - 18, q + 18, s.d - 0.4, s.d + 2, c - u, c + u, 0.9)); });
    else if (n === "type2") for (h = 0; h < d.length; h += 2) {
      m = d[h] - 19; y = (d[h + 1] !== undefined ? d[h + 1] : d[h]) + 19;
      f.push(z(m, y, s.d - 0.4, s.d + 2.4, c - u, c + u, 1));
      for (w = m + 5; w < y - 4; w += 6) f.push(X(w, w + 2, s.d + 2.2, s.d + 3.4, c - u + 1.2, c + u - 1.2));
    } else {
      h = d[0] - 20; m = d[d.length - 1] + 20;
      f.push(z(h, m, s.d - 0.4, s.d + 3, c - u - 0.3, c + u + 0.3, 1.4, 3));
      for (y = h + 8; y < m - 6; y += 10) f.push(X(y, y + 4, s.d + 2.6, s.d + 3.6, c - u + 1, c + u - 1));
    }
    o.add(n === "panel" ? "rubber" : "polymer", Ft(bt(f), s.angle));
  });
  return o.build();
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


// ---------- BCM Gunfighter Vertical Grip Mod 3, M-LOK (catalog fg-vert, model "vertical-grip": the featured 5.56
// build's foregrip, also on the Super Duty and MK18 builds). The base drew a round grip turned on a lathe with rings
// round it, leaning forward, on a Picatinny rail section. Drawn now to BCM's product photos (both sides straight on,
// the top, the bottom, a lying view and the grip on a rifle's handguard) and T.REX Arms' photos (about 2.5 in tall):
// 64 mm tall, 40 mm front to back and 22.5 mm across; flat sides with a rounded-rectangle panel of BCM's squiggle
// texture sunk 0.55 mm, fine ribs standing 0.8 mm proud round the front and back (1.42 mm apart) that stop at a
// smooth band near the bottom and wrap the corners up to the panel's border, and a lip that sweeps out in a flattened
// S about 5 mm forward, 6.5 mm back and 2 mm to each side. The body leans back 5 degrees from the handguard (BCM's
// "forward angle"), and the back of it leans out another 2.9 degrees toward the bottom. It is open at the bottom
// (walls 2.6 mm, drawn 12 mm deep); the top is a rim with a spine and V-shaped webs around the two screws, and the two
// M-LOK T-nuts stand on it 16.6 mm apart. It fastens to the slot itself, with no rail section under it (hooks.py).
// No logos or markings.
// Local frame as the base's: x forward, y down from the handguard's face, z across (+z the gun's left here). The
// shape is measured in a frame of the grip's own, from the side photo at 8.17 px/mm: u forward, v up from the bottom,
// w across; the top face (front higher there by 5.14 deg) becomes the level face against the handguard.
var GSX_VG3 = {
  th: 5.14, V0: 63.8,
  // the flares under the lip, traced edge by edge from the side photo [u, v] (they sweep out like a flattened S, no
  // ledge under the lip): the front one from the face up to the lip's front end, the rear one from the lip's rear
  // end down to the rear face (it starts below the top of the ribs)
  ff: [[19.75, 48.0], [19.96, 51.1], [20.2, 52.7], [20.5, 54.21], [20.69, 54.95], [20.91, 55.68], [21.17, 56.42],
    [21.55, 57.15], [22.16, 57.88], [22.91, 58.62], [23.58, 59.35], [24.07, 60.09], [24.42, 60.82], [24.68, 61.56],
    [24.86, 62.29], [24.93, 63.03]],
  rf: [[-25.98, 59.35], [-25.95, 58.62], [-25.8, 57.88], [-25.54, 57.15], [-25.21, 56.42], [-24.72, 55.68],
    [-23.99, 54.95], [-23.0, 54.21], [-22.05, 53.48], [-21.38, 52.74], [-20.78, 52.01], [-20.29, 51.27], [-19.86, 50.54],
    [-19.52, 49.81], [-19.23, 48.9], [-18.71, 48.0], [-18.15, 46.7], [-17.78, 45.3], [-17.63, 43.8], [-17.39, 42.3]],
  uf: 19.75, ur0: -19.5, urk: 0.05,      // the front face, the floor the ribs stand on; the rear's at u = ur0 + urk v
  w0: 11.25, wl: 13.4, rc: 3.8,          // half thickness of the body and of the lip; the section's corner radius
  lip: [-26.1, 24.95, 6.5],              // the lip seen from above: rear and front ends, corner radius
  panel: [-13.6, 15.8, 5.3, 51.6, 3.5, 0.55],
  ribs: { p: 1.42, d: 0.8, f: [4.3, 54.3], r: [4.3, 50.0] },   // raised 0.8 mm, between those heights
  wall: 2.6, cavTop: 12,
  // the top's rim, the spine and the webs round the screws (from above: x along the gun, z across)
  rimIn: [-21.4, 20.6, 9.1, 2.5], pocket: 3.5, xs: 8.3
};
function gsxVg3Half(v) { var A = GSX_VG3; return A.w0 + (A.wl - A.w0) * gsxSm((v - 51.5) / 9); }
// how much of the rib pattern a point of the grip's own frame takes (0..1): the front and back faces and their
// corners up to about 50 degrees round, between the zone's ends, on the outside only
function gsxVg3RibMask(u, v, w) {
  var A = GSX_VG3, R = A.ribs, rc = A.rc, aw = Math.abs(w), out = 0;
  for (var sd = 0; sd < 2; sd++) {
    var z0 = sd ? R.r : R.f, ez = gsxSm((v - z0[0]) / 0.6) * gsxSm((z0[1] - v) / 0.6);
    if (ez <= 0) continue;
    var du = sd ? (A.ur0 + A.urk * v + rc) - u : u - (A.uf - rc);
    if (du <= 0) continue;
    var dw = aw - (gsxVg3Half(v) - rc), ang = 0, rho = du;
    if (dw > 0) { ang = Math.atan2(dw, du); rho = Math.sqrt(du * du + dw * dw); }
    var m = ez * (1 - gsxSm((ang - 0.87) / 0.38)) * gsxSm((rho - (rc - 1.6)) / 0.4);
    if (m > out) out = m;
  }
  return out;
}
function gsxVg3() {
  var A = GSX_VG3, S = GSXS, th = A.th * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), V0 = A.V0;
  var hi = gsxRes(1) === 1, h = 0.355;   // on the high setting the ribs are cut in: four grid steps to a rib
  // ---- the body in the grip's own frame (u, v, w) = (x, y, z) of the toolkit
  var tn = Math.tan(th), side = [[A.ur0, 0, 2.2], [A.uf, 0, 2.2]].concat(A.ff, [[24.9, V0 + 24.9 * tn, 1.5], [-26.0, V0 - 26.0 * tn, 1.4]], A.rf);
  var sideS = S.shape([S.fillet(side)], 0.2);
  var wf = function (u, v) { return gsxVg3Half(v); };
  var rf = function (u, v) { return A.rc - 1.0 * (1 - gsxSm(v / 4.5)) - 1.4 * gsxSm((v - 54) / 5); };
  var L = A.lip, lipS = S.shape([S.fillet([[L[0], -A.wl, L[2]], [L[1], -A.wl, L[2]], [L[1], A.wl, L[2]], [L[0], A.wl, L[2]]])], 0.2);
  var body = S.inter(S.extrude(sideS, wf, rf), S.extrudeY(lipS, -10, 80, 0), 1.2);
  // the textured panels, sunk into both flat sides
  var P = A.panel, panS = S.shape([S.fillet([[P[0], P[2], P[4]], [P[1], P[2], P[4]], [P[1], P[3], P[4]], [P[0], P[3], P[4]]])], 0.2);
  var zc = A.w0 - P[5] + 1.15;
  body = S.sub(body, 0.5, S.extrude(panS, 1.15, 0, zc), S.extrude(panS, 1.15, 0, -zc));
  // open from the bottom: the walls follow the outside 2.6 mm in
  var W = A.wall, urc = function (v) { return A.ur0 + A.urk * v + W; };
  var cavS = S.shape([S.fillet([[urc(-3), -3, 0], [A.uf - W, -3, 0], [A.uf - W, A.cavTop, 2.5], [urc(A.cavTop), A.cavTop, 2.5]])], 0.2);
  var cav = S.extrude(cavS, A.w0 - W, 1.5);
  // ---- into the frame of the gun: the top face level at y = 0, y down
  var toG = function (sh) {
    var b = sh.b, xs = [], ys = [];
    [[b[0], b[1]], [b[3], b[1]], [b[0], b[4]], [b[3], b[4]]].forEach(function (p) { var a = p[1] - V0; xs.push(p[0] * c + a * s); ys.push(p[0] * s - a * c); });
    return { f: function (x, y, z) { return sh.f(x * c + y * s, V0 + x * s - y * c, z); },
      b: [Math.min.apply(null, xs), Math.min.apply(null, ys), b[2], Math.max.apply(null, xs), Math.max.apply(null, ys), b[5]] };
  };
  // the ribs stand on the front and rear faces: on the high setting raised across at y = 0.71, 2.13, 3.55 ... with
  // grooves between them (the mesh's grid steps line up with both); on the lighter ones the faces come out half a
  // rib's height and the ribs are a surface pattern
  var R = A.ribs, D = R.d, p = R.p;
  var G = S.displace(toG(body), function (x, y, z) {
    var u = x * c + y * s, v = V0 + x * s - y * c, m = gsxVg3RibMask(u, v, z);
    if (m <= 0) return 0;
    if (!hi) return 0.5 * D * m;
    var t = Math.abs(y / p - Math.round(y / p)) * p;
    return D * m * gsxSm((t - 0.1) / 0.45);
  }, D);
  // the top: pockets inside the rim, between the spine, the screws' pads and the V webs
  var RI = A.rimIn, xs = A.xs, segs = [];
  [xs, -xs].forEach(function (x0) { [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { segs.push([x0, 0, x0 + sx * 6, sz * RI[2]]); }); }); });
  var segD = function (x, z, q) {
    var ax = q[2] - q[0], az = q[3] - q[1], t = ((x - q[0]) * ax + (z - q[1]) * az) / (ax * ax + az * az);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var dx = x - q[0] - ax * t, dz = z - q[1] - az * t;
    return Math.sqrt(dx * dx + dz * dz);
  };
  // the rim's inside follows the lip, then the flare below it, 2 mm in (a moulded shell): where the outside is at
  // each depth, found on the middle plane
  var G0 = toG(body), XR = [], XF = [], NY = Math.ceil((A.pocket + 1) / 0.25) + 1;
  var edge = function (y, dir) {
    var a = 0, b = dir * 40;
    for (var it = 0; it < 26; it++) { var m = (a + b) / 2; if (G0.f(m, y, 0) < 0) a = m; else b = m; }
    return a;
  };
  for (var iy = 0; iy < NY; iy++) { var yy = Math.max(1, iy * 0.25); XR.push(edge(yy, -1)); XF.push(edge(yy, 1)); }
  var atY = function (T, y) { var t = Math.max(0, Math.min(NY - 1.001, y / 0.25)), i = Math.floor(t); return T[i] + (T[i + 1] - T[i]) * (t - i); };
  var pockets = { f: function (x, y, z) {
    var x0 = Math.max(RI[0], atY(XR, y) + 2), x1 = Math.min(RI[1], atY(XF, y) - 2);
    var inR = gsxRRd(x, z, (x0 + x1) / 2, 0, (x1 - x0) / 2, RI[2], RI[3]);
    var web = Math.abs(z) - 0.9;
    web = Math.min(web, gsxRRd(x, z, xs, 0, 3.6, 4.0, 0.8), gsxRRd(x, z, -xs, 0, 3.6, 4.0, 0.8));
    for (var i = 0; i < segs.length; i++) web = Math.min(web, segD(x, z, segs[i]) - 0.75);
    return Math.max(inR, -web, -3 - y, y - A.pocket);
  }, b: [RI[0] - 1, -3, -RI[2] - 1, RI[1] + 1, A.pocket + 1, RI[2] + 1] };
  var solid = S.sub(G, 0.8, toG(cav), pockets);
  // ---- textures: BCM's squiggles on the panels; on the lighter settings the ribs as a surface pattern instead
  var tex = function (x, y, z, nx, ny, nz) {
    var u = x * c + y * s, v = V0 + x * s - y * c;
    if (Math.abs(z) > A.w0 - 1.3 && Math.abs(nz) > 0.55) {
      var ins = -gsxRRd(u, v, (P[0] + P[1]) / 2, (P[2] + P[3]) / 2, (P[1] - P[0]) / 2, (P[3] - P[2]) / 2, P[4]);
      if (ins > 0.15) return [0, 0, 1.6, gsxSm((ins - 0.15) / 0.6)];
    }
    if (!hi) { var m = gsxVg3RibMask(u, v, z); if (m > 0.02) return [3, 10, A.ribs.p, m]; }
    return null;
  };
  var bb = solid.b, bounds = [bb[0], -4 * h, bb[2], bb[3], bb[4], bb[5]];
  var Pt = gsxPart().sdf("furniture", solid, h, { lip: 1.3, tex: tex, bounds: bounds, iters: 0 });
  // the M-LOK T-nuts on top, turned across the slot as when fastened, and the screws' ends standing out of them
  [xs, -xs].forEach(function (x0) {
    Pt.kit("steel", z(x0 - 2.9, x0 + 2.9, -1.45, 0.25, -4.2, 4.2, 0.6, 2), z(x0 - 3.2, x0 + 3.2, -4.4, -1.4, -7.4, 7.4, 1.1, 3),
      de(1.7, -5.15, -4.3, x0, 0, 16, 2.35));
  });
  return { geo: Pt.out(), span: [-26.2, 25.1] };
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxVg3 = gsxVg3; } catch (e) {}
// a foregrip that fastens straight to an M-LOK slot needs no Picatinny rail section under it
function gsxMlokDirect(part) { var m = gsxPartModel(part); return m === "vertical-grip" || m === "hand-stop"; }
// Firearms drawn to a real gun's proportions (the base's tvt, hookpost in hooks.py) scale the gun's own parts and
// move the others, keeping their shape, as far as the point of their box nearest the middle of the gun would move.
// For a part hanging off a handguard slot that point is not where it fastens, so it came loose: the grip on the Colt
// M4's MOE handguard hung 3 mm below it. A light, foregrip, bipod or laser on a rail section (which is scaled with
// the handguard) or straight on a slot face now moves as its fastening point does.
function gsxFitMountPost(res, asm, fit) {
  if (!res || !res.parts || !asm || !asm.parts || !fit) return null;
  var was = {}, now = {};
  asm.parts.forEach(function (p) { was[p.key] = p; });
  res.parts.forEach(function (p) { now[p.key] = p; });
  res.parts.forEach(function (p, i) {
    var o = was[p.key], r0 = was[p.key + "-rail"], r1 = now[p.key + "-rail"];
    if (!o || o.roll == null || !o.at || !p.at || !p.product || ["light", "foregrip", "bipod", "laser"].indexOf(p.key) < 0) return;
    if (!(r0 && r1) && !gsxMlokDirect(p.product)) return;
    // along the gun it keeps its place on its rail section (a part straight on a slot keeps the base's move)
    var x = r0 && r1 ? o.at[0] + r1.at[0] - r0.at[0] : p.at[0];
    res.parts[i] = Object.assign({}, p, { at: [x, o.at[1] * fit.fy, o.at[2] * fit.fz] });
  });
  return null;
}


// ---------------------------------------------------------------------------------------------------------
// Holosun HS510C red dot (2026-12-21). The base drew a box with a frame on top, a solar strip on the hood and the
// QD lever on the left. Drawn now to Holosun's published size (body 3.3 x 1.68 x 1.78 in, window 0.91 x 1.26 in,
// dot 1.41 in = 35.8 mm above the rail for an absolute co-witness) and its product photos (left, right, front and
// three-quarter views): a hood with a rounded crown, the lens leaning back about 11.5 deg in a thick frame with a
// raised lip, a plain panel under it, the solar window through the body behind the hood, the elevation knob on
// top, the windage knob and the battery tray on the right, the +/- buttons on the left, and the QD base with its
// lever and nut on the right. No logos or markings. Same frame as the base: x along the gun (front +x), y up from
// the rail top, +z the gun's right side. The window glass is centred on the dot height, so the aim view centres
// on 35.8 mm (the base's glass box gave 37.3).
var GSX_510 = {
  X0: 41.9,
  // right-side outline: distance from the rear face, height above the rail top, fillet radius (side photo, 9.7 px/mm)
  side: [[0.4, 4.4, 1.0], [0, 28.7, 2.6], [20.5, 28.7, 0.5], [30.9, 28.9, 0], [32.0, 29.4], [33.0, 29.9], [34.0, 30.4],
    [35.1, 31.0], [36.1, 31.6], [37.1, 32.4], [38.1, 33.2], [39.2, 34.0], [40.2, 34.8], [41.2, 35.9], [42.3, 37.0],
    [43.3, 38.1], [44.3, 39.5], [45.4, 40.9], [46.4, 42.6], [47.4, 44.4], [48.5, 46.8], [49.5, 49.5], [50.5, 53.1],
    [51.5, 54.0, 1.2], [76.6, 54.0, 2.2], [83.5, 20.1, 0.9], [83.8, 7.1, 0.8], [12.4, 7.1, 0.5], [11.9, 4.4, 0.5]],
  // the hood's crown: half width at each height, centre out (front photo, 13.6 px/mm)
  crown: [[0, 54.0], [4, 53.9], [7.75, 53.5], [11.3, 52.7], [13.9, 52.0], [15.7, 51.3], [17.1, 50.5], [18.1, 49.8],
    [18.9, 49.0], [19.5, 48.3], [20.0, 47.6], [20.3, 46.8], [20.95, 44.6], [21.2, 42.4], [21.3, 41.0]],
  dotY: 35.8, win: [32, 23.1]
};
function gsxCatmull(pts, n) {
  var out = [], L = pts.length;
  for (var i = 0; i < L - 1; i++) {
    var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(L - 1, i + 2)];
    for (var k = 0; k < n; k++) {
      var t = k / n, t2 = t * t, t3 = t2 * t, q = [];
      for (var c = 0; c < 2; c++) q.push(0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3));
      out.push(q);
    }
  }
  out.push([pts[L - 1][0], pts[L - 1][1]]);
  return out;
}
// a flat ring (r0 > 0) or disc in the plane x = 0 that only shows from behind (-x): the reticle's dot and
// circle, so they read through the window from the shooter's side and not from the front of the optic
function gsxBackDisc(r0, r1, seg) {
  var P = [], N = [], i, a0, a1;
  function v(r, a) { return [0, r * Math.cos(a), r * Math.sin(a)]; }
  function tri(p, q, r) { P.push.apply(P, p.concat(q, r)); N.push(-1, 0, 0, -1, 0, 0, -1, 0, 0); }
  for (i = 0; i < seg; i++) {
    a0 = 2 * Math.PI * i / seg; a1 = 2 * Math.PI * (i + 1) / seg;
    // (p, q1, q0) turns clockwise seen from +x, so the face looks down -x
    if (r0 > 0) { tri(v(r0, a0), v(r1, a1), v(r1, a0)); tri(v(r0, a0), v(r0, a1), v(r1, a1)); }
    else tri([0, 0, 0], v(r1, a1), v(r1, a0));
  }
  var g = new pt.BufferGeometry();
  g.setAttribute("position", new pt.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new pt.Float32BufferAttribute(N, 3));
  return g;
}
function gsxHs510c() {
  var A = GSX_510, X0 = A.X0, S = GSXS, abs = Math.abs, max = Math.max, sqrt = Math.sqrt;
  var sideS = S.shape([S.fillet(A.side.map(function (p) { return [p[0] - X0, p[1], p.length > 2 ? p[2] : 0]; }))], 0.2);
  // cross-section (z, y): flat sides 42.6 mm apart and the crown on top
  var cr = A.crown, full = [];
  for (var i = cr.length - 1; i > 0; i--) full.push([cr[i][0], cr[i][1]]);
  for (var j = 0; j < cr.length; j++) full.push([-cr[j][0], cr[j][1]]);
  // the sides and crown come from this section and the outline from the side shape, met with rounded edges (about
  // 1 mm): two surfaces never run side by side, so the hood has no crease where the crown turns into the side
  var crossS = S.shape([[[21.3, -12]].concat(gsxCatmull(full, 4), [[-21.3, -12]])], 0.2);
  var crossE = { f: function (x, y, z) { return crossS.d(z, y); }, b: [-43, -13, -22, 43, 56, 22] };
  var body = S.inter(S.extrude(sideS, 30, 0), crossE, 1.2);
  // the lens face: a plane through the hood's front edge, leaning back; glass centred on the dot height 2.5 mm behind it
  var F1 = [76.6 - X0, 54.0], F2 = [83.5 - X0, 20.1], dx = F2[0] - F1[0], dy = F2[1] - F1[1], dl = sqrt(dx * dx + dy * dy);
  var nx = -dy / dl, ny = dx / dl;            // outward normal (forward and up)
  if (nx < 0) { nx = -nx; ny = -ny; }
  var cF = nx * F1[0] + ny * F1[1], th = Math.atan2(ny, nx);
  var Gy = A.dotY, Gx = (cF - 2.5 - ny * Gy) / nx;
  var uG = function (x, y) { return nx * (x - Gx) + ny * (y - Gy); }, vG = function (x, y) { return -ny * (x - Gx) + nx * (y - Gy); };
  var rr2 = function (a, b, ha, hb, r) {
    var qa = abs(a) - ha + r, qb = abs(b) - hb + r, oa = max(qa, 0), ob = max(qb, 0);
    return sqrt(oa * oa + ob * ob) + Math.min(max(qa, qb), 0) - r;
  };
  var cuts = [
    // the solar window: a slot right through the body between the rear block and the hood, under the hood's lip
    S.box(20.5 - X0, 31.4 - X0, 19.5, 40, -30, 30, 0), S.box(30.4 - X0, 37.7 - X0, 19.5, 27.9, -30, 30, 0),
    // inside the hood, from the rear block to the back of the glass; crown and walls 3.4 mm thick
    { f: function (x, y, z) { return max(crossS.d(z, y) + 3.4, 22.5 - y, 20.5 - X0 - x, uG(x, y) + 0.3); },
      b: [20.5 - X0, 22.5, -18, 42, 51, 18] },
    // the plain panel under the window (where the maker's name is moulded on the real one)
    S.box(41.15, 46, 9.6, 18.2, -17.2, 17.2, 0.5),
    // the battery tray's slot on the right, the windage knob's counterbore, the elevation knob's on top
    S.box(-7.4, 27.6, 8.6, 15.8, 20.5, 25, 0.5),
    S.cyl("z", 20.3, 25, 9.5 - X0, 12.2, 4.5, 0), S.cyl("y", 27.7, 32, 6.7 - X0, 8.5, 4.3, 0)
  ];
  // two grooves along each side of the rear block
  [22.8, 25.4].forEach(function (h) { cuts.push(S.box(-44, 20.5 - X0, h - 0.35, h + 0.35, 20.9, 23, 0.15), S.box(-44, 20.5 - X0, h - 0.35, h + 0.35, -23, -20.9, 0.15)); });
  // counterbores for the four through screws
  var thr = [31.0 - X0, 76.5 - X0];
  thr.forEach(function (x) { cuts.push(S.cyl("z", 20.5, 25, x, 10.7, 3.0, 0), S.cyl("z", -25, -20.5, x, 10.7, 3.0, 0)); });
  var housing = S.sub(body, 0.5, ...cuts);
  // the window in the frame, square to the leaning face (31 x 22.1; the glass, 32 x 23.1, sits behind its edges),
  // and the frame's face sunk 0.8 mm inside a 2.3 mm raised lip; cut with rounder edges, since a leaning edge
  // drawn sharp comes out stepped
  housing = S.sub(housing, 1.0,
    { f: function (x, y, z) { var u = uG(x, y); return max(rr2(vG(x, y), z, 11.05, 15.5, 3), -0.32 - u, u - 10); },
      b: [26, 20, -16, 50, 52, 16] });
  housing = S.sub(housing, 0.6,
    { f: function (x, y, z) { return max(crossS.d(z, y) + 2.3, 22.0 - y, -0.8 - (nx * x + ny * y - cF)); },
      b: [30, 21, -19.5, 45, 55, 19.5] });
  // the button plate on the left (chamfered ends) and the battery tray's bar on the right
  var bar = S.capsule(-5.2, 12.2, 20.1, 25.4, 12.2, 20.1, 2.35);
  housing = S.union(housing, bar);
  var P = gsxPart().sdf("black", housing, 0.42, { lip: 1.3 });
  // the button plate on the left, a separate part standing 1 mm proud with chamfered ends, meshed finer
  var plateS = S.shape([S.fillet([[-7.3, 7.6, 0.8], [28.1, 7.6, 0.8], [25.1, 16.6, 0.8], [-4.3, 16.6, 0.8]])], 0.12);
  P.sdf("black", S.extrude(plateS, 0.75, 0.5, -21.55), 0.22, { lip: 1.3 });
  // the QD base: rail clamp jaws as the base drew them, the body 34.2 mm wide, a sloped front and a square back
  var crossM = S.shape([S.fillet([[-17.1, 7.3], [17.1, 7.3], [17.1, 0.2, 0.5], [13.2, -1.2, 0.4], [13.2, -4.6, 0.3], [10.9, -6.2, 0.2],
    [10.9, -3.4, 0.2], [11.4, -0.4, 0.2], [-11.4, -0.4, 0.2], [-10.9, -3.4, 0.2], [-10.9, -6.2, 0.2], [-13.2, -4.6, 0.3],
    [-13.2, -1.2, 0.4], [-17.1, 0.2, 0.5]])], 0.15);
  var sideM = S.shape([S.fillet([[11.9 - X0, 7.3, 0], [80.8 - X0, 7.3, 0.4], [73.4 - X0, -6.3, 0.8], [11.9 - X0, -6.3, 0.6]])], 0.2);
  var mount = S.inter(S.extrude(sideM, 18, 0.6), { f: function (x, y, z) { return crossM.d(z, y); }, b: [-31, -7, -18, 40, 8, 18] }, 0.4);
  P.sdf("black", mount, 0.4, { lip: 1.3 });
  // the QD lever along the right of the base: pivot at the cross bolt, arm reaching back, ribbed thumb end and tab
  var bx = 47.0 - X0, by = -2.2;
  var lever = S.blend(0.6, S.box(8.6 - X0, bx, -5.0, 1.0, 17.2, 19.8, 0.8), S.cyl("z", 17.2, 19.8, bx, by, 4.4, 0.7),
    S.box(8.6 - X0, 11.3 - X0, -4.6, 0.6, 19.0, 21.4, 0.7));
  var rib = function (x, y, z) {
    if (z < 19.3) return 0;
    var s = (x - (12.4 - X0)) / 1.3, k = Math.round(s);
    if (k < 0 || k > 8) return 0;
    return 0.3 * gsxSm((0.36 - abs(s - k) * 1.3) / 0.3) * gsxSm((2.5 - abs(y + 2)) / 0.6);
  };
  P.sdf("black", S.displace(lever, function (x, y, z) { return -rib(x, y, z); }, 0.4), 0.25, { lip: 1.3 });
  // slotted knobs: elevation on top, windage on the right
  var kE = [6.7 - X0, 8.5], kW = [9.5 - X0, 12.2];
  P.sdf("black", S.sub(S.cyl("y", 27.6, 28.45, kE[0], kE[1], 3.6, 0.3), 0.1, S.box(kE[0] - 4, kE[0] + 4, 28.1, 29, kE[1] - 0.45, kE[1] + 0.45, 0)), 0.18, { lip: 1.3 });
  P.sdf("black", S.sub(S.cyl("z", 20.2, 21.05, kW[0], kW[1], 3.8, 0.3), 0.1, S.box(kW[0] - 0.45, kW[0] + 0.45, kW[1] - 4, kW[1] + 4, 20.7, 22, 0)), 0.18, { lip: 1.3 });
  // the lens (leaning with the face) and the reticle just behind it, both centred on the dot height
  var glass = X(-0.35, 0.35, -A.win[1] / 2, A.win[1] / 2, -A.win[0] / 2, A.win[0] / 2);
  glass.rotateZ(th); glass.translate(Gx, Gy, 0);
  // the reticle only shows to the shooter, as the real one does: flat rings facing back, unseen from the front
  var rx = Gx - 0.6 * nx, ry = Gy - 0.6 * ny, dot = gsxBackDisc(0.05, 0.8, 20), ring = gsxBackDisc(4.05, 4.6, 48);
  [dot, ring].forEach(function (g) { g.rotateZ(th); g.translate(rx, ry, 0); });
  P.kit("glass", glass);
  P.kit("red", dot, ring);
  // the solar cell, seen through the slot from both sides and from above
  P.kit("blued", z(21.3 - X0, 37.0 - X0, 19.5, 27.4, -19.6, 19.6, 0.4));
  // screws: four through the body (socket heads in counterbores), two on the battery tray, the cross bolt with its
  // head on the left and its hex nut outside the lever on the right
  var heads = [], socks = [];
  thr.forEach(function (x) {
    heads.push(Q(2.55, 20.55, 21.15, x, 10.7, 20), Q(2.55, -21.15, -20.55, x, 10.7, 20));
    socks.push(Oo(1.0, 21.1, 21.2, 6, x, 10.7), Oo(1.0, -21.2, -21.1, 6, x, 10.7));
  });
  [-3.4, 23.6].forEach(function (x) { heads.push(Q(1.9, 22.2, 22.72, x, 12.2, 18)); socks.push(Oo(0.85, 22.68, 22.78, 6, x, 12.2)); });
  heads.push(Q(2.6, -17.0, 17.0, bx, by, 16), Q(4.4, -18.9, -17.0, bx, by, 28), Oo(4.2, 19.8, 22.6, 6, bx, by));
  socks.push(Oo(1.7, -19.0, -18.8, 6, bx, by));
  P.kit("steel", ...heads);
  P.kit("black", ...socks);
  // the + and - buttons on the plate, rubber domes with the marks cut into them
  [[19.3, 1], [5.0, 0]].forEach(function (b) {
    var cut = [S.box(b[0] - 2.1, b[0] + 2.1, 11.82, 12.38, -24, -22.75, 0)];
    if (b[1]) cut.push(S.box(b[0] - 0.28, b[0] + 0.28, 10.0, 14.2, -24, -22.75, 0));
    P.sdf("rubber", S.sub(S.cyl("z", -23.0, -21.9, b[0], 12.1, 3.7, 0.4), 0.12, ...cut), 0.15, { lip: 1.3 });
  });
  var out = P.out();
  // the window's dichroic coating reflects amber from the front (src/real_render.js reads this flag; scope glass
  // stays green). Set on the finished mesh: the kit keeps only positions and normals.
  out.forEach(function (o) {
    if (o.mat === "glass") o.geo.setAttribute("gsxAmb", new pt.BufferAttribute(new Float32Array(o.geo.attributes.position.count).fill(GSX_PR_AMBF), 1));
  });
  return { geo: out, span: [-32, 32] };
}

// ---------- Magpul MBUS flip-up sights (MAG247 front, MAG248 rear)
// Drawn from Magpul's photos (front, rear, side and three-quarter views, standing and folded) and figures: stowed
// height about 0.51 in, standing length 1.5 in, stowed length 2.6 in, the rear aperture's centre 1.42 in over the
// rail. Both sights stand at the REAR end of their base and fold rearward, away from it, which is why a folded sight
// is longer than a standing one. Each leaf is a deep moulding (about 12 mm front to back) hinged on a pin between the
// base's two ears: the rear carries a dual aperture over a windage screw and a windage drum on its right side, cored
// pockets and four ribs on its back; the front an A2 post on a detent drum between two horns, cored pockets and a
// window over the hinge spring on its front. On the base: a ribbed release button, a raised front block with a cross
// pin, the rail clamp with the cross bolt's round head on the right and its hex nut on the left. No markings: the
// logo, MBUS, UP and arrow mouldings are left off. Sight coordinates in mm: x forward, y up from the rail's top, z to
// the right. The steel MBUS Pro (t "pro") is drawn by gsxMbusPro below; on an error there it keeps the base drawing.
var GSX_MBUS = {
  L: 18.5, W: 13.2,                  // half the base's length (the placement keeps the old span) and half its width
  xr: -18.5, xf: -6.5,               // leaf: back and front faces at the foot (12 deep)
  px: -12.5, py: 6.5, kr: 6.0,       // hinge pin and the leaf's round knuckle on it (bottom 0.5 over the rail)
  ear: 11.1, foot: 10.9,             // the base's ears stand outside |z| 11.1, the leaf's foot inside 10.9
  bolt: 6.0, boltY: -2.2,            // cross bolt, in the rail's slot
  fpin: [11.0, 8.0],                 // the front block's cross pin
  drum: [-13.2, 26.9],               // rear: windage drum centre on the right side
  post: -12.5                        // front: the A2 post's axis
};
// the leaf standing, in its own outline: side profile (x, y) extruded across, met with the front outline (z, y)
function gsxMbusLeaf(rear) {
  var M = GSX_MBUS, S = GSXS, sx = function (p) { return p.concat(p.slice().reverse().map(function (q) { return [-q[0], q[1], q[2]]; })); };
  var side = rear ? [[M.xr, M.py, 0], [M.xr, 40.3, 1.0], [-10.5, 40.3, 1.8], [M.xf, 24.0, 6.0], [M.xf, M.py, 0]]
    : [[M.xr, M.py, 0], [M.xr, 37.9, 1.0], [M.xf, 37.9, 3.0], [M.xf, M.py, 0]];
  var sideS = S.shape([S.fillet(side)], 0.15);
  // front outlines, right half from the foot up; the left is its mirror
  var out = rear
    ? [[M.foot, -2, 0], [M.foot, 12.6, 1.5], [12.4, 17.0, 2.0], [12.4, 23.6, 3.0], [10.8, 30.5, 4.0], [10.1, 40.3, 1.2], [7.2, 40.3, 0.6], [7.0, 26.6, 1.4]]
    : [[M.foot, -2, 0], [M.foot, 12.6, 1.5], [12.6, 17.0, 1.2], [12.6, 20.6, 0.8], [11.0, 23.0, 1.5], [11.0, 30.7, 3.0], [9.4, 37.9, 1.6], [5.1, 37.9, 0.6], [6.9, 32.4, 1.2], [6.9, 30.7, 1.4]];
  var frontS = S.shape([S.fillet(sx(out))], 0.12);
  var body = S.inter(S.union(S.extrude(sideS, 14, 0), S.cyl("z", -14, 14, M.px, M.py, M.kr, 0)),
    { f: function (x, y, z) { return frontS.d(z, y); }, b: [-20, -1, -14, -4, 42, 14] }, 0.5);
  var cuts = [];
  if (rear) {
    // cored pockets in the back either side of a V rib, the front panel left 2.5 mm thick
    var pk = S.shape([S.fillet([[-9.3, 13.6, 0.6], [-1.4, 13.6, 0.5], [-1.4, 16.0, 0.8], [-4.8, 22.0, 0.6], [-9.3, 22.0, 0.6]]),
      S.fillet([[9.3, 13.6, 0.6], [9.3, 22.0, 0.6], [4.8, 22.0, 0.6], [1.4, 16.0, 0.8], [1.4, 13.6, 0.5]])], 0.1);
    cuts.push({ f: function (x, y, z) { return Math.max(pk.d(z, y), x + 9.0, -20 - x); }, b: [-20, 13, -10, -9, 23, 10] });
    // four short ribs between them and the aperture: grooves either side
    [-2.8, -1.4, 0, 1.4, 2.8].forEach(function (c) { cuts.push(S.box(-19.5, -17.9, 22.8, 25.9, c - 0.32, c + 0.32, 0)); });
  } else {
    // cored pockets in the front: two either side of an X of ribs, a channel for the post's threaded stem and a window
    // over the hinge spring
    var fk = S.shape([S.fillet([[-9.8, 15.8, 0.6], [-4.5, 19.8, 0.6], [-7.3, 26.4, 0.6], [-9.8, 25.2, 0.6]]),
      S.fillet([[9.8, 15.8, 0.6], [9.8, 25.2, 0.6], [7.3, 26.4, 0.6], [4.5, 19.8, 0.6]]),
      S.fillet([[0, 17.5, 0.8], [4.6, 15.4, 0.6], [4.6, 7.6, 0], [-4.6, 7.6, 0], [-4.6, 15.4, 0.6]])], 0.1);
    cuts.push({ f: function (x, y, z) { return Math.max(fk.d(z, y), -13.5 - x, x - 0); }, b: [-13.5, 7, -10, 0, 27, 10] });
    cuts.push(S.box(-14.5, 0, 24.2, 32, -2.8, 2.8, 0.4));
    // the post's drum sits in a cup in the notch's floor
    cuts.push(S.cyl("y", 29.4, 33, M.post, 0, 3.9, 0.3));
  }
  return S.sub(body, 0.3, ...cuts);
}
function gsxMbus(t, e, r) {
  if (t === "pro") { try { return gsxMbusPro(e === "rear", !!r); } catch (err) { console.warn("gsxMbusPro", err); return null; } }
  if (t !== "mbus") return null;
  var M = GSX_MBUS, S = GSXS, rear = e === "rear", fold = !!r, P = gsxPart();
  var xf = fold ? function (g) { g.translate(-M.px, -M.py, 0); g.rotateZ(Math.PI / 2); g.translate(M.px, M.py, 0); return g; } : null;
  var kf = function (g) { return fold ? Ut(g, 90, [M.px, M.py, 0]) : g; };
  // ---- base: side profile (ears round over the pin, the button's slope, the raised front block) met with the rail
  // clamp's section, the slot between the ears and the button's pocket cut out
  var baseS = S.shape([S.fillet([[-M.L, -6.5, 0], [-M.L, 7.0, 2.0], [-15.0, 10.6, 2.5], [-9.0, 10.6, 2.5], [-6.1, 8.6, 1.0], [3.6, 10.2, 1.0],
    [5.0, 10.4, 1.0], [7.8, 12.2, 1.5], [13.0, 12.2, 3.5], [M.L, 7.6, 2.5], [M.L, -6.5, 0]])], 0.12);
  var crossS = S.shape([S.fillet([[M.W, 14, 0], [M.W, -4.6, 0.3], [10.9, -6.2, 0.2], [10.9, -3.4, 0.2], [11.4, -0.4, 0.2],
    [-11.4, -0.4, 0.2], [-10.9, -3.4, 0.2], [-10.9, -6.2, 0.2], [-M.W, -4.6, 0.3], [-M.W, 14, 0]])], 0.12);
  var base = S.inter(S.extrude(baseS, M.W + 1, 0), { f: function (x, y, z) { return crossS.d(z, y); }, b: [-20, -7, -14, 20, 14, 14] }, 0.6);
  base = S.sub(base, 0, S.box(-M.L - 1, -6.1, 0.2, 16, -M.ear, M.ear, 0), S.box(-5.6, 4.2, 7.0, 14, -9.0, 9.0, 0.3));
  P.sdf("polymer", base, 0.36, { lip: 1.3 });
  // the release button: a pad in that pocket, flush with the slope, with ten raised ribs across it
  var sl = (10.2 - 8.6) / (3.6 + 6.1), nl = Math.sqrt(1 + sl * sl);
  var pad = S.inter(S.box(-5.2, 3.8, 6.0, 12, -8.6, 8.6, 0.5), S.plane(-sl / nl, 1 / nl, 0, (8.6 + 6.1 * sl) / nl, [-6, 5.5, -9, 4.5, 12, 9]), 0.4);
  var rib = function (x, y, z) {
    var s = (x + 4.3) / 0.85, k = Math.round(s);
    if (k < 0 || k > 9) return 0;
    return 0.42 * gsxSm((0.3 - Math.abs(s - k) * 0.85) / 0.2) * gsxSm((7.8 - Math.abs(z)) / 0.5);
  };
  P.sdf("polymer", S.displace(pad, rib, 0.45), 0.24, { lip: 1.3 });
  // ---- the leaf, and what rides on it
  P.sdf("polymer", gsxMbusLeaf(rear), 0.3, { lip: 1.3 }, xf);
  if (rear) {
    // dual aperture: the small one standing (a raised ring round it at the back), the large one on the forward leg
    var ap = S.blend(0.35, S.box(-17.6, -15.6, 26.8, 40.0, -3.9, 3.9, 0.7), S.cyl("x", -18.1, -17.0, 36.0, 0, 2.0, 0.4),
      S.box(-15.9, -8.4, 27.4, 29.6, -3.4, 3.4, 0.6), S.cyl("y", 29.0, 31.2, -10.6, 0, 2.6, 0.5));
    ap = S.sub(ap, 0.12, S.cyl("x", -20, -14, 36.0, 0, 0.8, 0), S.cyl("y", 26, 33, -10.6, 0, 1.25, 0));
    P.sdf("black", ap, 0.18, { lip: 1.3 }, xf);
    // windage drum on the right: scalloped rim, a hub with an index mark
    var dx = M.drum[0], dy = M.drum[1], sc = [];
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + 0.3; sc.push(S.cyl("z", 11.8, 17, dx + 5.95 * Math.cos(a), dy + 5.95 * Math.sin(a), 1.05, 0)); }
    sc.push(S.cyl("z", 15.5, 17, dx + 1.3, dy + 0.5, 0.55, 0));
    P.sdf("polymer", S.sub(S.blend(0.35, S.cyl("z", 10.4, 15.4, dx, dy, 5.4, 0.7), S.cyl("z", 14.9, 16.0, dx, dy, 2.5, 0.4)), 0.2, ...sc), 0.22, { lip: 1.3 }, xf);
    // the windage screw across the notch, under the aperture
    P.kit("blued", kf(Q(1.1, -7.1, 7.1, -14.0, 27.4, 16)));
  } else {
    // A2 post: detent drum with five notches in its cup, a collar, the square post; the threaded stem in its channel
    var xp = M.post, nt = [];
    for (var j = 0; j < 5; j++) { var b = j * 2 * Math.PI / 5; nt.push(S.box(xp + 3.0 * Math.cos(b) - 0.45, xp + 3.0 * Math.cos(b) + 0.45, 30.3, 31.4, 3.0 * Math.sin(b) - 0.45, 3.0 * Math.sin(b) + 0.45, 0)); }
    P.sdf("blued", S.sub(S.cyl("y", 29.6, 31.0, xp, 0, 3.4, 0.3), 0.1, ...nt), 0.16, { lip: 1.3 }, xf);
    var stem = [de(1.45, 24.4, 29.7, xp, 0, 16), de(1.45, 31.0, 31.6, xp, 0, 16), X(xp - 0.8, xp + 0.8, 31.5, 36.0, -0.8, 0.8)];
    for (var y = 24.9; y < 29.4; y += 0.75) stem.push(de(1.7, y, y + 0.32, xp, 0, 16));
    P.kit("blued", ...stem.map(kf));
    // the hinge's coil spring, seen through the window in the front
    var sp = [];
    for (var c = -3.6; c <= 3.7; c += 1.2) { var tor = new pt.TorusGeometry(3.3, 0.5, 6, 20); tor.translate(M.px, M.py, c); sp.push(tor); }
    P.kit("blued", ...sp.map(kf));
  }
  // ---- hardware: hinge pin, the front block's pin, the cross bolt (round head right, hex nut left)
  var bx = M.bolt, by = M.boltY;
  P.kit("blued", Q(1.15, -M.W - 0.3, M.W + 0.3, M.px, M.py, 16), Q(1.25, -M.W - 0.25, M.W + 0.25, M.fpin[0], M.fpin[1], 16),
    Q(4.0, M.W, M.W + 1.7, bx, by, 28), Q(3.6, M.W + 1.7, M.W + 2.0, bx, by, 28), Oo(4.2, -M.W - 2.6, -M.W, 6, bx, by),
    Q(2.6, -M.W - 3.4, M.W + 1, bx, by, 14));
  P.kit("black", Oo(1.5, M.W + 1.96, M.W + 2.06, 6, bx, by));
  return { geo: P.out(), span: [-M.L, M.L] };
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxMbus = gsxMbus; } catch (e) {}

// ---------- Magpul MBUS Pro flip-up sights (MAG275 front, MAG276 rear): all steel, QPQ salt-bath nitride
// Drawn from Brownells' and Primary Arms' photos of both sights (standing and folded, from the front and back
// quarters, and two shooter's-eye shots taken square from behind that give the leaves' outlines to scale: the front
// 12.8 px/mm from its 1.56 in height, the rear 18.5 px/mm from the aperture's 1.42 in) and Magpul's figures: front
// 1.56 in tall standing, 0.43 in stowed over 1.63 in of rail; rear aperture 1.42 in over the rail, 0.38 in stowed
// over 2.1 in; post 0.06 in; apertures 0.07 and 0.19 in. Unlike the polymer MBUS, the front leaf stands at the FRONT
// end of its base and folds back over it, and the rear stands at the back end and folds back past its short base,
// pivoting on the windage screw it rides along. Front: two ears guard the post, which screws up and down in the leaf
// with the ribbed drum in a window under it; the back face is pocketed either side of the post's spring housing and
// its ears grooved, the front face plain with a visor over the window. Rear: a tapered leaf chamfered at the top, the
// small aperture on a serrated plate on its back over an X truss, the flip tab and the large aperture's bore on its
// front; the knurled windage drum on the right, the screw's slotted cap on the left. Both bases: the rail clamp, the
// cross bolt's knurled, cross-slotted knob on the left and its round nut on the right. No markings: MBUS PRO, UP, R
// and the arrows and the logo are left off. Coordinates in mm: x forward, y up from the rail's top, z to the right,
// the hinge axis at x 0.
var GSX_MBP = {
  W: 12.65,                                    // half the clamp's width (25.3 mm without the knob and nut)
  f: { L0: -34.0, L1: 7.4, hy: 6.5, t: 5.5, kr: 3.2, kz: 5.4, ear: 39.62, post: 36.07, notch: 30.7,
       bolt: [-5.5, -1.5] },
  r: { L0: -4.2, L1: 15.5, hy: 4.2, t: 4.6, kr: 3.6, kz: 4.75, ap: 36.07, top: 41.4, slot: 8.3,
       drum: [5.8, 12.4, 19.3], bolt: [10.0, -1.5] }
};
function gsxMir(p) { return p.concat(p.slice().reverse().map(function (q) { return [-q[0], q[1], q[2]]; })); }
// a face outline (z, y) met with a side profile (x, y), the edges where they meet rounded by r
function gsxMbpLeaf(face, side, r) {
  return {
    f: function (x, y, z) {
      var a = face.d(z, y) + r, b = side.d(x, y) + r, oa = a > 0 ? a : 0, ob = b > 0 ? b : 0;
      return Math.min(Math.max(a, b), 0) + Math.sqrt(oa * oa + ob * ob) - r;
    },
    b: [side.b[0], Math.max(face.b[1], side.b[1]), face.b[0], side.b[2], Math.min(face.b[3], side.b[3]), face.b[2]]
  };
}
// the rail clamp's section (z, y): jaws round the rail's top edges, the corners over the hinge chamfered
function gsxMbpClamp(top) {
  var W = GSX_MBP.W;
  return GSXS.shape([GSXS.fillet(gsxMir([[top[0], 16, 0], [top[0], top[1], 0.8], [W, top[2], 0.8], [W, -4.6, 0.3], [10.9, -6.2, 0.2],
    [10.9, -3.4, 0.2], [11.4, -0.4, 0.2]]))], 0.12);
}
// a knurled cross bolt knob on the left (8 flutes, cross slot) and its round nut with a hex socket on the right
function gsxMbpBolt(P, bx, by) {
  var S = GSXS, W = GSX_MBP.W, fl = [], z0 = -W - 5.25;
  for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + 0.39; fl.push(S.cyl("z", z0 - 1, -W - 0.6, bx + 4.55 * Math.cos(a), by + 4.55 * Math.sin(a), 0.85, 0)); }
  fl.push(S.box(bx - 5, bx + 5, by - 0.45, by + 0.45, z0 - 1, z0 + 0.8, 0), S.box(bx - 0.45, bx + 0.45, by - 5, by + 5, z0 - 1, z0 + 0.8, 0));
  P.sdf("gsxNitride", S.sub(S.cyl("z", z0, -W + 0.3, bx, by, 4.2, 0.55), 0.15, ...fl), 0.16, { lip: 1.3, iters: 0 });
  P.kit("gsxNitride", Q(3.4, W - 0.3, W + 2.25, bx, by, 32), Q(3.0, W + 2.2, W + 2.35, bx, by, 32), Q(2.5, -W - 0.5, W + 0.5, bx, by, 16));
  P.kit("black", Oo(1.35, W + 1.4, W + 2.42, 6, bx, by));
}
function gsxMbusPro(rear, fold) {
  var M = GSX_MBP, S = GSXS, W = M.W, P = gsxPart(), A = rear ? M.r : M.f, hy = A.hy;
  var xf = fold ? function (g) { g.translate(0, -hy, 0); g.rotateZ(Math.PI / 2); g.translate(0, hy, 0); return g; } : null;
  var kf = function (g) { return fold ? Ut(g, 90, [0, hy, 0]) : g; };
  var base, leaf, cuts = [], i;
  if (!rear) {
    // ---- front base: the sloped front block, the hinge ears round the pin, the deck the leaf folds back onto
    var sideB = S.shape([S.fillet([[A.L0, -6.2, 0], [A.L0, 3.2, 0.8], [-5.9, 3.2, 1.0], [-3.4, 8.7, 1.5], [-0.6, 9.7, 1.5],
      [1.8, 9.3, 1.0], [A.L1, 1.4, 1.0], [A.L1, -6.2, 0]])], 0.12);
    base = S.inter(S.extrude(sideB, W + 1, 0), { f: (function (cs) { return function (x, y, z) { return cs.d(z, y); }; })(gsxMbpClamp([9.4, 9.7, 6.4])), b: [A.L0 - 1, -7, -W - 1, A.L1 + 1, 11, W + 1] }, 0.6);
    base = S.sub(base, 0.3,
      S.box(-7.0, 3.4, 2.5, 12, -A.kz - 0.25, A.kz + 0.25, 0.3),          // the slot the leaf's knuckle turns and folds in
      S.box(-26.5, -20.5, 0.9, 5, -2.4, 2.4, 0.3),                         // the window in the deck
      S.cyl("z", W - 0.9, W + 1, 0, hy, 2.0, 0), S.cyl("z", -W - 1, -W + 0.9, 0, hy, 2.0, 0)); // the pin's counterbores
    P.sdf("gsxNitride", base, 0.3, { lip: 1.3, iters: 0 });
    // ---- the leaf: its face outline (two ears either side of the notch) met with its side profile (the back face
    // square, the front leaning back 0.45 mm over the height), the knuckle on the pin at the foot
    var fo = [[A.kz, 3.0, 0], [A.kz, 12.0, 0.6], [9.6, 12.6, 0.6], [9.6, 15.0, 1.5], [9.25, 17.0, 1.5], [9.2, 26.5, 2.0], [8.95, 32.0, 3.0],
      [8.55, 37.0, 1.5], [8.1, 39.2, 0.9], [6.9, A.ear, 0.6], [5.7, 39.25, 0.5], [4.75, 36.5, 1.5], [3.8, A.notch, 0.8]];
    var faceS = S.shape([S.fillet(gsxMir(fo))], 0.1), th = A.t / 2;
    var sideL = S.shape([S.fillet([[-th, 1.0, 0], [th, 1.0, 0], [th - 0.45, 41, 0], [-th, 41, 0]])], 0.1);
    leaf = S.blend(0.4, gsxMbpLeaf(faceS, sideL, 0.32), S.cyl("z", -A.kz, A.kz, 0, hy, A.kr, 0.35),
      S.box(1.9, th + 0.95, 27.4, 28.9, -5.4, 5.4, 0.45));                 // the visor over the drum's window
    // pockets in the back either side of the post's spring housing, tapering in at the bottom
    var pk = S.shape([S.fillet([[2.75, 19.6, 0.5], [7.9, 19.6, 0.6], [7.9, 15.4, 1.0], [5.4, 13.4, 0.6], [2.75, 13.4, 0.5]]),
      S.fillet([[-2.75, 19.6, 0.5], [-2.75, 13.4, 0.5], [-5.4, 13.4, 0.6], [-7.9, 15.4, 1.0], [-7.9, 19.6, 0.6]])], 0.1);
    cuts.push({ f: function (x, y, z) { return Math.max(pk.d(z, y), x + 0.7, -th - 1 - x); }, b: [-th - 1, 13, -8.5, -0.6, 20.2, 8.5] });
    // the housing's channel, the drum's window right through, a sunk panel on the front; at the back the ears stand
    // 0.7 proud of the bridge between them, each with two grooves following its outer edge from the window up
    cuts.push(S.box(-th - 1, -0.3, 12.8, 21, -2.6, 2.6, 0.5), S.box(-4, 4, 20.5, 27.3, -4.4, 4.4, 0.5), S.box(th - 0.7, th + 1, 13.6, 18.6, -6.8, 6.8, 0.4),
      S.box(-th - 1, -th + 0.7, 19.8, 31.6, -5.2, 5.2, 0.35));
    [[[7.95, 24.0], [7.7, 32.0], [7.25, 38.2]], [[6.65, 24.0], [6.4, 32.0], [5.95, 37.6]]].forEach(function (g) {
      [-1, 1].forEach(function (sg) {
        for (var k = 0; k < 2; k++) cuts.push(S.capsule(-th, g[k][1], sg * g[k][0], -th, g[k + 1][1], sg * g[k + 1][0], 0.3));
      });
    });
    leaf = S.union(S.sub(leaf, 0.22, ...cuts), S.cyl("y", 12.7, 20.5, -0.35, 0, 2.0, 0.4));
    P.sdf("gsxNitride", leaf, 0.22, { lip: 1.3, iters: 0 }, xf);
    // the elevation drum: ten round ribs, turning the post that screws up through the bridge over it
    var fl = [];
    for (i = 0; i < 10; i++) { var a = i * Math.PI / 5; fl.push(S.cyl("y", 20.5, 27.5, 3.55 * Math.cos(a), 3.55 * Math.sin(a), 0.62, 0)); }
    P.sdf("gsxNitride", S.sub(S.cyl("y", 20.95, 26.85, 0, 0, 3.25, 0.35), 0.12, ...fl), 0.13, { lip: 1.3, iters: 0 }, xf);
    // the post (0.06 in square) on its collar; the hinge pin, bare where it shows in the slot
    P.kit("gsxNitride", ...[de(1.9, A.notch - 0.12, A.notch + 1.25, 0, 0, 20, 0.95), X(-0.76, 0.76, A.notch + 1, A.post, -0.76, 0.76)].map(kf));
    // (bright only where it shows either side of the knuckle; its ends in the counterbores are as dark as the base)
    P.kit("gsxPivot", Q(1.2, -A.kz - 0.4, A.kz + 0.4, 0, hy, 16));
    P.kit("gsxNitride", Q(1.2, -W + 0.6, -A.kz - 0.4, 0, hy, 16), Q(1.2, A.kz + 0.4, W - 0.6, 0, hy, 16));
    gsxMbpBolt(P, A.bolt[0], A.bolt[1]);
    return { geo: P.out(), span: [A.L0, A.L1] };
  }
  // ---- rear base: ears round the windage screw at the back, a flat top ahead of the leaf, the sloped front block
  var sideR = S.shape([S.fillet([[A.L0, -6.2, 0], [A.L0, 3.6, 2.2], [-2.8, 7.4, 1.6], [0.6, 8.2, 1.5], [3.4, 7.6, 1.0], [9.6, 7.6, 1.6],
    [A.L1, 1.8, 1.0], [A.L1, -6.2, 0]])], 0.12);
  base = S.inter(S.extrude(sideR, W + 1, 0), { f: (function (cs) { return function (x, y, z) { return cs.d(z, y); }; })(gsxMbpClamp([10.4, 8.6, 5.2])), b: [A.L0 - 1, -7, -W - 1, A.L1 + 1, 11, W + 1] }, 0.6);
  base = S.sub(base, 0.3, S.box(A.L0 - 1, 3.9, 0.2, 12, -A.slot, A.slot, 0.3));   // the gap the leaf rides and folds in
  P.sdf("gsxNitride", base, 0.3, { lip: 1.3, iters: 0 });
  // ---- the leaf: tapered, chamfered at the top; a foot bar over the screw, the knuckle threaded on it
  var ro = [[A.kz, 0.6, 0], [A.kz, 7.3, 0.4], [7.9, 7.6, 0.5], [8.1, 9.6, 0.4], [10.0, 10.3, 0.7], [9.9, 11.2, 1.0], [9.4, 14.5, 4], [8.7, 18.5, 6],
    [8.1, 23.0, 8], [7.65, 28.0, 8], [7.3, 33.0, 6], [7.12, 38.4, 0.5], [5.5, A.top, 0.5]];
  var faceR = S.shape([S.fillet(gsxMir(ro))], 0.1), tr = A.t / 2;
  var sideLR = S.shape([S.fillet([[-tr, 0.0, 0], [tr, 0.0, 0], [tr, 42.5, 0], [-tr, 42.5, 0]])], 0.1);
  leaf = S.blend(0.4, gsxMbpLeaf(faceR, sideLR, 0.3), S.cyl("z", -A.kz, A.kz, 0, hy, A.kr, 0.35),
    S.box(-tr - 1.0, -tr + 0.4, 31.2, 38.8, -5.2, 5.2, 0.35),               // the aperture's plate on the back
    S.cyl("x", -tr - 1.8, -tr - 0.6, A.ap, 0, 2.4, 0.45));                  // the raised ring round the aperture
  // the X truss: pockets from the back, leaving a skin 1.2 mm thick on the front
  var arm = function (z, y) {
    var az = Math.abs(z), d = 1e9, sg = [[4.6, 29.4, 0.9, 19.5], [0.9, 19.5, 6.8, 11.9]];
    sg.forEach(function (s) {
      var dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((az - s[0]) * dx + (y - s[1]) * dy) / L));
      var qx = az - s[0] - dx * t, qy = y - s[1] - dy * t; d = Math.min(d, Math.sqrt(qx * qx + qy * qy));
    });
    return d - 0.8;
  };
  cuts.push({ f: function (x, y, z) { return Math.max(faceR.d(z, y) + 1.7, 11.9 - y, y - 29.4, -arm(z, y), x - (tr - 1.2), -tr - 1 - x); }, b: [-tr - 1, 11.5, -9, tr - 1.1, 29.8, 9] });
  // the aperture (0.07 in) through, its bevel at the back; the large aperture's bore and the flip tab's recess on
  // the front; a sunk panel under them; the detent holes in the sides
  cuts.push(S.cyl("x", -tr - 3, tr + 1, A.ap, 0, 0.89, 0), S.cyl("x", -tr - 2.2, -tr - 1.45, A.ap, 0, 1.45, 0.2),
    S.cyl("x", tr - 1.2, tr + 1, A.ap, 0, 2.41, 0.15), S.box(tr - 0.6, tr + 1, 26.0, 33.3, -2.9, 2.9, 0.3), S.box(tr - 0.5, tr + 1, 13.4, 24.6, -5.6, 5.6, 0.5),
    S.cyl("z", 6.6, 9, 0, 27.0, 0.55, 0), S.cyl("z", -9, -6.6, 0, 27.0, 0.55, 0));
  var ser = function (x, y, z, nx, ny, nz) {
    // fine serrations across the aperture's plate
    if (nx < -0.6 && x < -tr - 0.7 && y > 31.4 && y < 38.6 && Math.abs(z) < 5.0 && (y - A.ap) * (y - A.ap) + z * z > 7.3) return [3, 10, 0.5, 1];
    return null;
  };
  P.sdf("gsxNitride", S.sub(leaf, 0.2, ...cuts), 0.2, { lip: 1.3, iters: 0, tex: ser }, xf);
  // the flip tab in its recess, hinged on a pin at its foot, with its own small hole
  P.sdf("gsxNitride", S.sub(S.box(tr - 0.55, tr - 0.05, 26.6, 32.8, -2.5, 2.5, 0.2), 0.1, S.cyl("x", 0, 4, 31.1, 0, 0.75, 0)), 0.14, { lip: 1.3, iters: 0 }, xf);
  P.kit("blued", ...[Q(0.6, -2.9, 2.9, tr - 0.55, 27.2, 12)].map(kf));
  // ---- the windage screw (threads where they show either side of the knuckle), the drum, the cap, the cross bolt
  var th = [Q(2.35, -W, W, 0, hy, 20)];
  for (var z = A.kz + 0.25; z < A.slot - 0.2; z += 0.75) th.push(Q(2.62, z, z + 0.34, 0, hy, 20), Q(2.62, -z - 0.34, -z, 0, hy, 20));
  P.kit("blued", ...th);
  var D = A.drum, dfl = [];
  for (i = 0; i < 12; i++) { var b = i * Math.PI / 6; dfl.push(S.cyl("z", D[1] + 0.9, D[2] + 1, 6.05 * Math.cos(b), hy + 6.05 * Math.sin(b), 1.0, 0)); }
  P.sdf("gsxNitride", S.union(S.sub(S.cyl("z", D[1], D[2], 0, hy, D[0], 0.7), 0.2, ...dfl), S.cyl("z", D[2] - 0.6, D[2] + 0.28, 0, hy, 2.5, 0.25)), 0.16, { lip: 1.3, iters: 0 });
  P.kit("black", Oo(0.75, D[2] - 0.1, D[2] + 0.05, 6, 3.4, hy - 1.9));
  P.sdf("gsxNitride", S.sub(S.cyl("z", -W - 1.5, -W + 0.3, 0, hy, 3.9, 0.45), 0.1, S.box(-5, 5, hy - 0.4, hy + 0.4, -W - 2.5, -W - 0.9, 0)), 0.16, { lip: 1.3, iters: 0 });
  gsxMbpBolt(P, A.bolt[0], A.bolt[1]);
  return { geo: P.out(), span: [A.L0, A.L1] };
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxMbusPro = gsxMbusPro; } catch (e) {}

// ---------- A2 "birdcage" flash hider (catalog style "a2")
// From product photos of two makers' A2s (primaryarms: KAK Industry 5.56, Radical Firearms), measured in the browser,
// and True North Arms' figures: 1.75 in long, 0.865 in across, 3/4 in wrench flats, five slots with the bottom solid.
// The five slots are 45 degrees apart (top, upper sides, sides), so the lower half is solid; each is about 4.6 mm
// wide with parallel walls, cut by a slitting saw, so its ends are curved ramps. Behind the cage: a ring, two deep
// grooves and the rear section with wrench flats on the sides. The front ring is thin (chamber about 16 mm across).
// A crush washer sits between the barrel's shoulder and the hider. Part coordinates in mm: x forward from the
// barrel's shoulder, y up, z to the right (the base's frame).
var GSX_A2 = {
  x0: 1.6,                 // crushed washer: the hider's rear face
  len: 44.45, R: 11.0,     // 1.75 in long, 0.865 in across
  rIn: 8.0,                // the cage's chamber
  flat: 9.525,             // 3/4 in across the flats
  slotW: 4.6, slots: [0, 45, -45, 90, -90],
  slotX: [18.8, 41.2],     // the slots' outer ends, from the rear face
  thru: 9.0                // half the length where a slot breaks into the chamber (the ramps meet the bore at 45 deg)
};
function gsxArA2(t) {
  if (t !== "a2") return null;
  var A = GSX_A2, S = GSXS, P = gsxPart(), x0 = A.x0, R = A.R;
  var prof = [
    [x0, 6.35, 0], [x0, R - 0.6, 0], [x0 + 0.6, R, 0],
    [x0 + 6.25, R, 0.25], [x0 + 6.65, 8.1, 0.4], [x0 + 8.45, 8.1, 0.4], [x0 + 8.85, R, 0.25],
    [x0 + 12.55, R, 0.25], [x0 + 12.95, 8.1, 0.4], [x0 + 15.05, 8.1, 0.4], [x0 + 15.45, R, 0.25],
    [x0 + A.len - 0.7, R, 0], [x0 + A.len, R - 0.7, 0], [x0 + A.len, A.rIn + 0.4, 0], [x0 + A.len - 0.4, A.rIn, 0],
    [x0 + 18.0, A.rIn, 0.6], [x0 + 15.6, 3.6, 0.3], [x0 + 14.4, 3.6, 0], [x0 + 14.4, 6.35, 0]
  ];
  var body = S.revolveX(S.shape([S.fillet(prof)], 0.05));
  var cuts = [
    S.box(x0 - 1, x0 + 6.6, -12, 12, A.flat, 13, 0), S.box(x0 - 1, x0 + 6.6, -12, 12, -13, -A.flat, 0)
  ];
  // the saw: a disc in the slot's plane whose rim leaves the outer ends at slotX and breaks through over 2 * thru
  var lo = (A.slotX[1] - A.slotX[0]) / 2, xm = x0 + (A.slotX[0] + A.slotX[1]) / 2;
  var sc = ((lo * lo - A.thru * A.thru) + (R * R - A.rIn * A.rIn)) / (2 * (R - A.rIn)), rs = Math.sqrt(lo * lo + (sc - R) * (sc - R));
  A.slots.forEach(function (deg) {
    var a = deg * Math.PI / 180, cy = Math.cos(a), sz = Math.sin(a), hw = A.slotW / 2;
    cuts.push({
      f: function (x, y, z) {
        var s = y * cy + z * sz, tt = -y * sz + z * cy, dx = x - xm, ds = s - sc;
        return Math.max(Math.abs(tt) - hw, Math.sqrt(dx * dx + ds * ds) - rs);
      },
      b: [xm - lo - 1, Math.min(0, cy * (sc - rs)) - 12, Math.min(0, sz * (sc - rs)) - 12, xm + lo + 1, 12, 12]
    });
  });
  P.sdf("steel", S.sub(body, 0.22, cuts[0], cuts[1], cuts[2], cuts[3], cuts[4], cuts[5], cuts[6]), 0.28);
  // the crush washer, squeezed flat
  P.kit("steel", fe([[0, 6.45], [0, 9.35], [0.25, 9.6], [x0 - 0.25, 9.9], [x0, 9.9], [x0, 6.45], [0, 6.45]], 0, 0, 48));
  return P.out();
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxArA2 = gsxArA2; } catch (e) {}

// ---------- Magpul MOE grip (MAG415, catalog style "moe")
// Magpul: 4.0 in from the receiver to the bottom, 1.2 in thick at most, a beavertail, ridged straps, anti-slip
// texture. The rest is measured on Primary Arms' photos of the MAG415 (side, back and bottom views, scaled by the
// 4.0 in): a front face that drops straight 30.7 mm from the receiver (the guard's rear lug enters a slot in it; the
// lug on this lower is 30.6 mm deep), a front strap raked 24 deg that kicks forward at the toe, a back strap raked
// 28 deg that sweeps into the beavertail, whose inside follows the arc under the rear of this lower. 23.5 mm across
// at the neck, 30.5 through the hand. Ridges across both straps that wrap a few millimetres round onto the sides:
// 28 on the back strap on 2.09 mm, 27 on the front on 1.98 mm. A panel of Magpul's stone texture on each side, the
// grip cap's latch tab under the bottom. No markings (the MOE logo is left off).
// Outline in mm from the front face (x, forward) and the receiver's underside (y, up); the receiver cuts the top.
var GSX_MOE = {
  at: [-150.8, -52.8],
  out: [[0, 6, 0], [0, -30.5, 1.5], [-6.2, -32.8, 2.5], [-8.6, -37.0, 3], [-14.6, -50, 40], [-23.4, -70, 40],
    [-30.9, -88.5, 4], [-28.9, -94.8, 3], [-30.0, -101.9, 4.5], [-50.0, -96.2, 60], [-82.3, -83.0, 4.5],
    [-60.0, -40.5, 60], [-46.2, -17.5, 14], [-44.4, -10.5, 6], [-47.6, 0.5, 10], [-55.0, 6.5, 8], [-59.4, 12.8, 3.5],
    [-58.0, 18.5, 2], [-32.0, 18.5, 0], [-32.0, 6, 0]],
  panel: [[-48.5, -28.0, 5], [-17.0, -33.0, 5], [-33.5, -92.0, 5], [-72.5, -78.0, 5]],
  // ridges: a point on the strap, the direction down it, the first groove, the pitch, how many
  back: { o: [-46.2, -17.5], d: [-0.492, -0.871], s0: 10.3, p: 2.09, n: 28 },
  front: { o: [-8.6, -37.0], d: [-0.406, -0.914], s0: 1.6, p: 1.98, n: 27 },
  bot: [[-30.0, -101.9], [-82.3, -83.0]],
  tab: [-53, 7.5, 5.5, 1.6, 1.15],             // latch tab: middle (x), half length, half width, below the bottom, bottom below the line
  h: 0.48                                      // mesh step: the grooves (1.1 mm) want two cells or more
};
// along a strap from its point (mm), and how far into the grip from the strap's line
function gsxMoeAlong(R, xp, yp) { return (xp - R.o[0]) * R.d[0] + (yp - R.o[1]) * R.d[1]; }
function gsxMoeIn(R, xp, yp) { return R === GSX_MOE.back ? (xp - R.o[0]) * -R.d[1] + (yp - R.o[1]) * R.d[0] : (xp - R.o[0]) * R.d[1] - (yp - R.o[1]) * R.d[0]; }
// the strap whose ridged run a point lies by, or null
function gsxMoeStrap(xp, yp) {
  var M = GSX_MOE, R = gsxMoeIn(M.back, xp, yp) < 9 ? M.back : gsxMoeIn(M.front, xp, yp) < 9 ? M.front : null;
  if (!R) return null;
  var s = gsxMoeAlong(R, xp, yp);
  return s > R.s0 - R.p && s < R.s0 + (R.n - 0.5) * R.p ? R : null;
}
// 1 at the middle of a groove of a strap, 0 between grooves and beyond the run
function gsxMoeGroove(R, xp, yp) {
  var s = gsxMoeAlong(R, xp, yp), k = Math.round((s - R.s0) / R.p);
  if (k < 0 || k > R.n - 1) return 0;
  var u = Math.abs(s - R.s0 - k * R.p);
  return u < 0.55 ? 0.5 + 0.5 * Math.cos(Math.PI * u / 0.55) : 0;
}
function gsxArGrip(t) {
  if (t !== "moe") return null;
  var G = GSXS, M = GSX_MOE, X0 = M.at[0], Y0 = M.at[1], ss = gsxSs;
  var outR = M.out.map(function (p) { return [p[0] + X0, p[1] + Y0, p[2]]; });
  var S = gsxShape(outR, 0, 0.25), side = gsxShape(M.out, 0, 0.25), pan = gsxShape(M.panel, 0, 0.25);
  var B0 = M.bot[0], B1 = M.bot[1], bl = Math.hypot(B1[0] - B0[0], B1[1] - B0[1]), bnx = -(B1[1] - B0[1]) / bl, bny = (B1[0] - B0[0]) / bl;
  if (bny < 0) { bnx = -bnx; bny = -bny; }
  var above = function (xp, yp) { return (xp - B0[0]) * bnx + (yp - B0[1]) * bny; };          // height over the bottom line
  var behind = function (xp, yp) { return gsxMoeIn(M.back, xp, yp); };                         // in front of the back strap
  // half thickness: 11.75 at the neck, 15.25 through the hand, a little less at the back strap and at the bottom
  var wf = function (x, y) {
    var xp = x - X0, yp = y - Y0;
    return 11.75 + 3.5 * ss(-5, -22, yp) - 0.9 * ss(6, 0, above(xp, yp)) - 1.0 * ss(12, 2, behind(xp, yp)) * ss(-12, -24, yp);
  };
  var rf = function (x, y) { var yp = y - Y0; return Math.min(4.0 + 0.8 * ss(-6, -20, yp), wf(x, y) - 3); };
  var raw = G.extrude(S, wf, rf), low = gsxArLowerShape();
  var lite = gsxRes(1) > 1.5;
  // ridges, cut into the straps and running out a few millimetres onto the sides
  var groove = function (x, y, z) {
    var xp = x - X0, yp = y - Y0, dIn = -side.d(xp, yp);
    if (dIn > 4) return 0;
    var R = gsxMoeStrap(xp, yp);
    return R ? gsxMoeGroove(R, xp, yp) * ss(3.9, 2.4, dIn) : 0;
  };
  // (the grooves do not change across the grip, so they are baked on the outline's grid: one lookup a sample)
  var gB = lite ? null : G.bake2(S, function (x, y) { return groove(x, y, 0); });
  var ridged = lite ? raw : G.displace(raw, function (x, y) { return -0.55 * gB(x, y); }, 0.6);
  // the receiver cuts the top, so the grip seats on the underside and the beavertail fills in under its rear
  var body = {
    f: function (x, y, z) { return G.smax(ridged.f(x, y, z), 0.2 - low.d(x, y), 1.2 + 2.2 * gsxSs(-153.5, -148.5, x)); },
    b: ridged.b
  };
  // the grip cap's latch tab, under the bottom behind the middle
  var T = M.tab, ux = -bny, uy = bnx, tx = T[0], ty = B0[1] + (tx - B0[0]) * (B1[1] - B0[1]) / (B1[0] - B0[0]), th = (T[3] + T[4]) / 2;
  var tab = {
    f: function (x, y, z) {
      var xp = x - X0 - tx, yp = y - Y0 - ty, a = xp * ux + yp * uy, n = xp * bnx + yp * bny;   // along the bottom, and up
      return G.smax(gsxRRd(a, z, 0, 0, T[1], T[2], 2.5), Math.abs(n + th) - th, 0.6);
    },
    b: [X0 + tx - 10, Y0 + ty - 6, -T[2] - 1, X0 + tx + 10, Y0 + ty + 6, T[2] + 1]
  };
  var solid = G.sub(G.blend(0.5, body, tab), 0.25, gsxArBoss(0.3));
  // Magpul's stone texture in a panel on each side; the ridges are textured on the light tier instead of cut
  var tex = function (x, y, z, nx, ny, nz) {
    var xp = x - X0, yp = y - Y0;
    if (Math.abs(nz) > 0.55) { var pd = pan.d(xp, yp); if (pd < 0.3) return [7, 0, 3.4, ss(0.3, -1.0, pd)]; }
    if (lite && Math.abs(nz) < 0.8 && -side.d(xp, yp) < 3.9 && gsxMoeStrap(xp, yp)) return [3, 10, 2.05, ss(3.9, 2.4, -side.d(xp, yp))];
    return null;
  };
  return gsxPart().sdf("furniture", solid, M.h, { tex: tex, lip: 1.6 }).out();
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxArGrip = gsxArGrip; } catch (e) {}

// ---------- SureFire M600DF Scout Light on its M75 thumbscrew mount (catalog model "surefire-m600")
// SureFire's figures: 5.56 in long, 1.125 in across the bezel, M75 thumbscrew mount, Z68 click tailcap in a
// protective shroud. The rest is measured on SureFire's product photos (front and rear three-quarter views, black and
// tan): silhouette widths taken square to the light's axis, corrected for the camera's perspective (the bezel end sat
// about 11 % nearer the lens than the tail; the body tube's two edges meet at the axis's vanishing point), scaled by
// the bezel's 28.6 mm across and the 141.2 mm length. From the tail: the Z68's shroud, a cup 24.9 mm across with a
// hole drilled across it and the rubber button sunk inside; a cone to the tailcap's diamond knurl (20.3 mm across);
// the body's tail end rising to two bands 24.5 mm across, the M75 clamped round the body in the 7 mm gap between them;
// the body tube, 21.4 mm across; an O-ring; the head's bead-blasted band (27.1 then 28.4 mm across); a ring with eight
// flats; the bezel, its front rim cut into eight scallops, a clear window over a TIR optic. The M75: a block that
// cradles the bands, ears round the body in the gap, the rail clamp's jaws, a knurled thumbscrew on the right, two
// socket screws and the cross bolt's end on the left. No markings (the SureFire and Scout Light logos and the shroud's
// lettering are left off). Light coordinates in mm: x forward from the mount's middle, y up from the rail's top, z to
// the light's right; the axis at y = YA. The catalog seat moves 30 mm back with this drawing (hooks.py): the mount
// sits on the M-LOK rail section under it and the bezel ends 4 mm ahead of where the old drawing's did. The window and
// the optic's lens are uncoated (gsxAmb = GSX_PR_CLRF): no scope-glass tint in their reflections.
var GSX_M600 = {
  U0: 40.8,          // the mount's middle (the gap between the bands), from the tail's rim
  YA: 17.5,          // the axis over the rail's top
  F: 141.2,          // the bezel's front (its scallops' peaks), from the tail's rim
  // outlines along the light [from the tail's rim, radius, fillet] (mm)
  cup: [[4.6, 0], [4.6, 11.25, 0.5], [0, 11.25, 0.3], [0, 12.45, 0.45], [7.3, 12.45, 0.5], [11.7, 10.45, 0.5], [13.0, 10.45], [13.0, 0]],
  hole: [3.3, 1.4],                          // the hole drilled across the shroud: from the rim, radius
  btn: [[4.7, 0], [4.7, 8.9], [4.25, 8.9, 0.5], [3.4, 7.6, 1.6], [2.75, 4.5, 2.5], [2.55, 0]],
  knurl: [13.0, 20.6, 10.15, 26, 1.9],       // tailcap knurl: from, to, radius, diamonds round, pitch along
  body: [[20.6, 10.15], [20.6, 10.32, 0.08], [21.15, 10.32, 0.08], [21.15, 9.95], [21.45, 9.95], [21.45, 10.55, 0.1],
    [22.4, 10.65, 0.6], [25.3, 12.27, 0.9], [34.0, 12.3, 0.9], [37.1, 10.72, 0.7], [44.5, 10.72, 0.7], [47.6, 12.3, 0.9],
    [57.2, 12.3, 0.9], [60.4, 10.72, 0.7], [86.9, 10.72, 0.2], [87.05, 10.25], [87.05, 0]],
  oring: [87.3, 10.55, 0.45],
  head: [[87.5, 10.2], [87.5, 10.5], [88.0, 11.35], [88.5, 11.9], [89.0, 12.32], [89.6, 12.72], [90.3, 13.1], [91.0, 13.38],
    [91.8, 13.55], [97.6, 13.6, 0.8], [100.3, 14.22, 0.8], [109.4, 14.22], [109.4, 12.0]],
  ring: [[109.4, 12.0], [109.4, 14.22, 0.1], [112.3, 14.95, 0.6], [119.4, 14.95, 0.6], [121.4, 14.32, 0.1], [121.4, 12.0], [109.4, 12.0]],
  flat: 14.15,                               // the eight flats' distance from the axis
  bezel: [[121.5, 12.75], [121.5, 14.3, 0.15], [141.2, 14.3, 0.7], [141.2, 12.75, 0.35], [121.5, 12.75]],
  scallop: [11.2, 1.5],                      // the rim's scallops: the cutter's radius, depth at the middle
  base: [16, 12.5, 11.0],                    // the M75's block: half length on top, half length at the jaws, top of its walls
  knob: [0, -2.2]                            // the thumbscrew's axis (x, y), square to the light, on the cross bolt
};
function gsxM6Lathe(prof, segs) {
  var M = GSX_M600;
  return fe(GSXS.fillet(prof).map(function (p) { return [p[0] - M.U0, Math.max(p[1], 1e-4)]; }), M.YA, 0, segs);
}
// stretch x by s(y) = 1 - k (top - y): the block's end faces lean in towards the rail; normals follow (J^-T n)
function gsxM6Lean(g, top, k) {
  var P = g.attributes.position.array, N = g.attributes.normal.array;
  for (var i = 0; i < P.length; i += 3) {
    var x = P[i], y = P[i + 1], s = 1 - k * (top - y), ds = k;
    P[i] = x * s;
    var nx = N[i] / s, ny = N[i + 1] - x * ds / s * N[i], nz = N[i + 2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    N[i] = nx / l; N[i + 1] = ny / l; N[i + 2] = nz / l;
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  return g;
}
function gsxArM600() {
  var M = GSX_M600, U0 = M.U0, YA = M.YA, P = gsxPart(), lite = gsxRes(1) > 1.5, sg = lite ? 40 : 64, piv = [0, YA, 0];
  var L = function (prof, n) { return gsxM6Lathe(prof, n || sg); };
  // the shroud with its cross hole, the rubber button (fine diamond texture), the knurled grip
  P.kit("black", Qe(L(M.cup), Q(M.hole[1], -15, 15, M.hole[0] - U0, YA, 20)));
  P.tex("rubber", [2, 10, 0.8], L(M.btn, sg / 2));
  var K = M.knurl;
  P.tex("black", [8, YA, K[3] * 1000 + K[4]], L([[K[0], K[2]], [K[1], K[2]]]));
  // body, bands, tube; the O-ring; the head's bead-blasted band
  P.kit("black", L(M.body));
  var o = M.oring, tor = [];
  for (var i = 0; i <= 16; i++) { var a = i / 16 * 2 * Math.PI; tor.push([o[0] + o[2] * Math.cos(a), o[1] + o[2] * Math.sin(a)]); }
  P.kit("rubber", fe(tor.map(function (p) { return [p[0] - U0, p[1]]; }), YA, 0, sg));
  P.tex("black", [1, 0, 0.35], L(M.head));
  // the ring with eight flats (two passes of four boxes that never touch each other)
  var flats = function (k0) {
    var b = [];
    for (var k = k0; k < 8; k += 2) b.push(Ft(X(108.4 - U0, 122.4 - U0, YA + M.flat, YA + 20, -10, 10), k * 45, piv));
    return bt(b);
  };
  P.kit("black", Qe(L(M.ring), flats(0), flats(1)));
  // the bezel: its rim cut into eight scallops by a cutter square to the axis (again two passes of four)
  var Rs = M.scallop[0], xc = M.F - U0 + Rs - M.scallop[1];
  var scal = function (k0) {
    var b = [];
    for (var k = k0; k < 8; k += 2) b.push(Ft(de(Rs, YA + 10.5, YA + 16.5, xc, 0, sg), 22.5 + k * 45, piv));
    return bt(b);
  };
  P.kit("black", Qe(L(M.bezel), scal(0), scal(1)));
  // inside the bezel: a dark retaining ring, the clear window, the TIR optic (its walls catch the light like a
  // reflector), the optic's centre lens, the LED
  P.kit("rubber", L([[138.85, 12.15], [139.3, 12.15], [139.3, 12.8], [138.85, 12.8], [138.85, 12.15]], 48));
  P.kit("glass", le(12.45, 138.05 - U0, 138.85 - U0, YA, 0, sg));
  P.kit("steelBright", L([[131.2, 3.4], [132.6, 6.0], [134.4, 8.6], [136.3, 10.7], [137.95, 12.3], [137.95, 12.7], [131.0, 3.75], [131.2, 3.4]], 64));
  P.kit("glass", L([[131.25, 0], [131.25, 3.4], [132.3, 3.2, 0.5], [133.3, 2.0, 0.8], [133.7, 0]], 32));
  P.kit("amber", le(1.9, 130.9 - U0, 131.3 - U0, YA, 0, 24));
  // the M75: the block (cross-section of the clamp jaws as the base drew them, walls up the bands' sides), its end
  // faces leaning in towards the rail, the cradle cut by the bands, counterbores for the two socket screws on the left
  var B = M.base, top = B[2];
  var blk = Pe(N([[-12.2, top], [12.2, top], [13.2, top - 1.0], [13.2, -4.6], [10.9, -6.2], [10.9, -3.4], [11.4, -0.4],
    [-11.4, -0.4], [-10.9, -3.4], [-10.9, -6.2], [-13.2, -4.6], [-13.2, top - 1.0]], 0.5), -B[0], B[0], 0.6, 2);
  gsxM6Lean(blk, top, (1 - B[1] / B[0]) / (top + 6.2));
  var sx = [-11.0, 11.0], sy = 3.2;
  P.kit("black", Qe(blk, le(12.45, -B[0] - 2, B[0] + 2, YA, 0, sg), Q(2.9, -15, -12.0, sx[0], sy, 32), Q(2.9, -15, -12.0, sx[1], sy, 32)));
  // ears round the body in the gap between the bands
  P.kit("black", Qe(z(-3.3, 3.3, 4.0, YA + 2.2, -12.6, 12.6, 0.6, 2), le(10.8, -4.5, 4.5, YA, 0, sg)));
  // left: the socket screws (black oxide, a dark six-lobe socket) and the cross bolt's round end
  sx.forEach(function (x) {
    P.kit("blued", Q(2.45, -12.85, -12.0, x, sy, 28));
    P.kit("black", Oo(1.05, -12.92, -12.82, 6, x, sy));
  });
  P.kit("black", Q(3.0, -13.75, -13.0, M.knob[0], M.knob[1], 28));
  // right: the thumbscrew, a knurled knob on the cross bolt (lathed along z: drawn along x, then turned)
  var kn = function (prof, n) {
    var g = fe(GSXS.fillet(prof).map(function (p) { return [p[0], Math.max(p[1], 1e-4)]; }), 0, 0, n || 64);
    g.rotateY(-Math.PI / 2); g.translate(M.knob[0], M.knob[1], 0);
    return g;
  };
  P.kit("black", kn([[13.0, 0], [13.0, 4.3], [14.1, 4.3, 0.2], [14.1, 7.8, 0.25], [14.45, 8.45]]));
  P.tex("black", [9, M.knob[1], 40 * 1000 + 1.3], kn([[14.45, 8.45], [19.35, 8.45]], 80));
  P.kit("black", kn([[19.35, 8.45], [19.95, 7.85, 0.2], [19.95, 6.8, 0.25], [19.35, 6.2, 0.2], [19.35, 3.1, 0.2], [19.75, 2.8, 0.2], [19.75, 0]]));
  P.kit("black", Oo(1.25, 19.6, 19.86, 6, M.knob[0], M.knob[1]));
  // the window and the optic's lens are clear and uncoated (src/real_render.js reads this flag; scope glass is green)
  var out = P.out();
  out.forEach(function (o) {
    if (o.mat === "glass") o.geo.setAttribute("gsxAmb", new pt.BufferAttribute(new Float32Array(o.geo.attributes.position.count).fill(GSX_PR_CLRF), 1));
  });
  return { geo: out, span: [-14, 14], emitters: [{ kind: "light", color: "#fff1d0", at: [M.F - U0 + 0.5, YA, 0] }] };
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxArM600 = gsxArM600; } catch (e) {}

// ---------- SureFire M640DF Scout Light Pro on its Picatinny swivel mount (copy fx-li-m640df: model "surefire-m640df")
// SureFire's figures: 5.56 in long, Z68 click tailcap in a protective shroud, a Low-Profile Mount with Picatinny and
// M-LOK adapters. Measured on SureFire's side-profile photo of the black light (M640DF-BK-PRO profileR, 10.55 px/mm,
// the length scaled to 141.2 mm; the photo gives 27.5 mm across the bezel), its rear and front three-quarter views,
// and Primary Arms' photo of the Picatinny swivel mount (M-1913-S-BK). From the tail: the shroud (25 mm across, two
// holes drilled across it, the rubber button sunk inside), a cone, a smooth ring, a fine diamond knurl (20.2 mm
// across), two rings and a groove; the mount block's rear collar (22.4 mm across), the body (21.3 mm), the block's
// front collar, a band, the tube (21.0 mm); the head's flare and two steps (26.4 then 27.6 mm); a ring with eight
// flats (29.1 mm); the bezel (27.5 mm), its rim cut into six scallops, a clear window over the TIR optic. The mount
// block hangs two ears off its collars; a pivot screw runs through them, along the light, and through the swivel
// mount's eye between them (its rear end a round boss with a socket, its front end a slotted sleeve of bare, warm
// grey metal). The swivel mount is a bar that lies across the rail: the eye at one end, a fixed jaw under it, a
// movable jaw block at the other end pulled in by a slotted screw. As SureFire photographs it (bar square to the
// light), the light sits beside the rail, its axis 4.3 mm over the rail's top and 28 mm off the rail's middle; it
// swivels about the pivot from there. No markings (SureFire's logos, the SCOUT LIGHT and caution lettering are left
// off). Light coordinates in mm: x forward from the mount's middle, y up from the rail's top, z to the light's
// right; the light rides on the light's left of the rail (towards the top of the gun when the rail is on its right
// side). The knurl uses the knurl texture's offset axis (type 100 + z: src/real_render.js).
var GSX_M640 = {
  U0: 41.7,          // the swivel mount's middle, from the tail's rim
  YA: 4.3,           // the light's axis and the pivot over the rail's top
  ZA: -28.1,         // the light's axis across the rail
  ZP: -12.9,         // the pivot across the rail
  F: 141.2,          // the bezel's front (its scallops' peaks)
  // outlines along the light [from the tail's rim, radius, fillet] (mm)
  cup: [[4.6, 0], [4.6, 11.3, 0.5], [0, 11.3, 0.3], [0, 12.5, 0.45], [11.3, 12.5, 0.6], [13.7, 9.95, 0.3], [13.7, 0]],
  holes: [3.0, 1.4, 25],                     // the two holes across the shroud: from the rim, radius, first angle
  btn: [[4.7, 0], [4.7, 8.9], [4.25, 8.9, 0.5], [3.4, 7.6, 1.6], [2.75, 4.5, 2.5], [2.55, 0]],
  rings: [[13.7, 9.55], [15.7, 9.55], [15.7, 10.1]],
  knurl: [15.7, 20.9, 10.1, 40, 1.6],        // tailcap knurl: from, to, radius, diamonds round, pitch along
  body: [[20.9, 10.1], [20.9, 9.55], [22.8, 9.55], [22.8, 9.75], [23.0, 9.95], [25.1, 9.95], [25.3, 9.75], [25.3, 9.1],
    [26.0, 9.1], [26.0, 10.8], [26.4, 11.2, 0.3], [34.3, 11.2, 0.3], [34.7, 10.8], [34.7, 10.45], [35.2, 10.45],
    [35.2, 10.65], [48.5, 10.65], [48.5, 10.9], [48.8, 11.15, 0.2], [52.7, 11.15], [52.7, 10.95], [52.9, 10.95],
    [52.9, 11.05], [57.3, 11.05, 0.3], [57.6, 10.7], [58.0, 10.5], [88.9, 10.5, 0.5], [89.7, 11.0], [90.5, 11.75],
    [91.0, 11.9], [91.0, 11.45], [91.25, 11.45], [91.25, 0]],
  head: [[91.25, 11.45], [91.25, 11.7], [91.5, 12.55], [91.9, 13.05], [92.3, 13.2], [97.6, 13.2, 0.8], [100.3, 13.8, 0.8],
    [108.3, 13.8, 0.15], [108.3, 13.45], [109.4, 13.45], [109.4, 12.0]],
  ring: [[109.4, 12.0], [109.4, 13.6, 0.1], [110.7, 14.55, 0.5], [117.3, 14.55, 0.5], [118.4, 13.9, 0.1], [118.4, 12.0], [109.4, 12.0]],
  flat: 14.15,                               // the eight flats' distance from the axis
  bezel: [[118.5, 11.3], [118.5, 13.75, 0.15], [141.2, 13.75, 1.0], [141.2, 12.4, 0.3], [139.7, 11.3], [118.5, 11.3]],
  scallop: [12.0, 1.6, 6],                   // the rim's scallops: the cutter's radius, depth at the middle, count
  // the swivel mount (z, y outline, extruded along the rail; x within +-half) and the mount block's ears
  half: 7.1, bar: 8.6, seam: [1.45, 1.7], jaw: 13.2,
  ears: [[-15.7, -7.25], [7.25, 11.0]],
  pin: [4.1, 11.0, 15.6], boss: [3.4, -16.35]
};
// a lathe about the light's own axis, x measured from the mount's middle
function gsxM64Lathe(prof, segs) {
  var M = GSX_M640;
  return fe(GSXS.fillet(prof).map(function (p) { return [p[0] - M.U0, Math.max(p[1], 1e-4)]; }), M.YA, M.ZA, segs);
}
function gsxArM640() {
  var M = GSX_M640, U0 = M.U0, YA = M.YA, ZA = M.ZA, ZP = M.ZP, P = gsxPart(), lite = gsxRes(1) > 1.5, sg = lite ? 40 : 64;
  var axis = [0, YA, ZA], L = function (prof, n) { return gsxM64Lathe(prof, n || sg); };
  // the shroud with its two holes drilled across (one pass each: they cross at the axis), the rubber button
  var hx = M.holes[0] - U0, hole = function (a) { return Ft(Q(M.holes[1], ZA - 16, ZA + 16, hx, YA, 20), a, axis); };
  P.kit("black", Qe(Qe(L(M.cup), hole(M.holes[2])), hole(M.holes[2] + 90)));
  P.tex("rubber", [2, 10, 0.8], L(M.btn, sg / 2));
  // tail rings, the knurled grip (knurl about the light's axis: type 100 + its z), the body with the mount block's
  // collars, the tube; the head's flare and steps (smooth anodizing on this light)
  P.kit("black", L(M.rings));
  var K = M.knurl;
  P.tex("black", [100 + ZA, YA, K[3] * 1000 + K[4]], L([[K[0], K[2]], [K[1], K[2]]], lite ? 48 : 80));
  P.kit("black", L(M.body));
  P.kit("rubber", L([[91.0, 11.45], [91.25, 11.45], [91.25, 11.75], [91.0, 11.75], [91.0, 11.45]], sg / 2));
  P.kit("black", L(M.head));
  // the ring with eight flats (two passes of four boxes that never touch each other)
  var flats = function (k0) {
    var b = [];
    for (var k = k0; k < 8; k += 2) b.push(Ft(X(108.4 - U0, 119.4 - U0, YA + M.flat, YA + 20, ZA - 10, ZA + 10), 22.5 + k * 45, axis));
    return bt(b);
  };
  P.kit("black", Qe(L(M.ring), flats(0), flats(1)));
  // the bezel: its rim cut into six scallops by cutters square to the axis (two passes of three)
  var S = M.scallop, xc = M.F - U0 + S[0] - S[1], da = 360 / S[2];
  var scal = function (k0) {
    var b = [];
    for (var k = k0; k < S[2]; k += 2) b.push(Ft(de(S[0], YA + 10.0, YA + 16.0, xc, ZA, sg), da / 2 + k * da, axis));
    return bt(b);
  };
  P.kit("black", Qe(L(M.bezel), scal(0), scal(1)));
  // inside the bezel: the clear window, the TIR optic (its walls catch the light like a reflector), its centre lens,
  // the LED
  P.kit("glass", le(11.35, 139.0 - U0, 139.6 - U0, YA, ZA, sg));
  P.kit("steelBright", L([[132.2, 3.1], [133.5, 5.4], [135.2, 7.8], [137.0, 9.7], [138.9, 11.2], [138.9, 11.5], [132.0, 3.45], [132.2, 3.1]], 64));
  P.kit("glass", L([[132.25, 0], [132.25, 3.1], [133.2, 2.9, 0.5], [134.1, 1.8, 0.8], [134.5, 0]], 32));
  P.kit("amber", le(1.8, 131.8 - U0, 132.2 - U0, YA, ZA, 24));
  // the mount block's ears: from inside the collars out to round ends about the pivot
  var er = 4.3, earS = [[ZA + 5, YA - 6.0], [ZP - 2.0, YA - er]];
  for (var a = -80; a <= 80; a += 20) earS.push([ZP + er * Math.cos(a * Math.PI / 180), YA + er * Math.sin(a * Math.PI / 180)]);
  earS.push([ZP - 2.0, YA + er], [ZA + 5, YA + 6.0]);
  M.ears.forEach(function (e) { P.kit("black", Pe(N(earS, 0.4), e[0], e[1], 0.4, 2)); });
  // the pivot screw: a round boss with a socket at the rear, a slotted sleeve of bare metal at the front
  P.kit("black", le(M.boss[0], M.boss[1], M.ears[0][0] + 0.1, YA, ZP, 32));
  P.kit("blued", ko(1.3, M.boss[1] - 0.05, M.boss[1] + 0.6, 6, YA, ZP));
  var pin = M.pin;
  P.kit("gsxPivot", Qe(le(pin[0], pin[1], pin[2], YA, ZP, 40), X(pin[2] - 1.5, pin[2] + 1, YA - 5, YA + 5, ZP - 0.55, ZP + 0.55)));
  // the swivel mount: the bar from the eye (round about the pivot) across the rail, its top dipping between the eye and
  // the jaw block; the fixed jaw under the eye hooks the rail's edge
  var B = M.bar, h = M.half, sm = M.seam, J = M.jaw, barS = [[sm[0], 0], [sm[0], B], [0.0, B - 0.4], [-3.0, B - 1.1], [-6.5, B - 1.3], [-9.5, B - 0.8]];
  for (var t = 70; t <= 266; t += 14) barS.push([ZP + B / 2 * Math.cos(t * Math.PI / 180), YA + B / 2 * Math.sin(t * Math.PI / 180)]);
  barS.push([-J, -4.6, 0.6], [-9.7, -4.6], [-9.7, -4.3], [-10.9, -3.1], [-11.0, -0.3], [-10.7, 0]);
  P.kit("black", Pe(N(barS, 0.25), -h, h, 0.5, 2));
  // the movable jaw block, the slotted screw that pulls it in (its head on the block's end)
  var jawS = [[sm[1], 0], [sm[1], B, 0.6], [J, B, 1.2], [J, -4.6, 0.6], [9.7, -4.6], [9.7, -4.3], [10.9, -3.1], [11.0, -0.3], [10.7, 0]];
  P.kit("black", Pe(N(jawS, 0.25), -h, h, 0.5, 2));
  P.kit("blued", Qe(Q(2.6, J - 0.1, J + 1.3, 0, YA, 32), Ut(X(-0.38, 0.38, YA - 3, YA + 3, J + 0.55, J + 2), 30, [0, YA, J])));
  // the window and the optic's lens are clear and uncoated (src/real_render.js reads this flag; scope glass is green)
  var out = P.out();
  out.forEach(function (o) {
    if (o.mat === "glass") o.geo.setAttribute("gsxAmb", new pt.BufferAttribute(new Float32Array(o.geo.attributes.position.count).fill(GSX_PR_CLRF), 1));
  });
  return { geo: out, span: [-14, 14], emitters: [{ kind: "light", color: "#fff1d0", at: [M.F - U0 + 0.5, YA, ZA] }] };
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxArM640 = gsxArM640; } catch (e) {}
// which light model a catalog part draws: copies made for the featured builds name the drawing they need here, so the
// copy keeps its base's catalog record (seat, price, specs) and only its look changes
var GSX_PART_MODEL = { "fx-li-m640df": "surefire-m640df" };
function gsxPartModel(part) {
  var p = part && part.p;
  return (p && p.gsxModel) || (part && GSX_PART_MODEL[part.id]) || (p && p.model);
}

// ---------- EOTech G33 magnifier on its STS switch-to-side mount (catalog model "eotech-g33", the featured 5.56
// build's magnifier). Drawn to EOTech's own product photos on eotechinc.com (G33 page): the black G33.STS from the
// left (2049 px; 16.17 px/mm for EOTech's 4.0 in length), the tan one from the right (4.79 px/mm), and the black one
// from behind, folded and flipped open; the details from Primary Arms' four photos of the G33.STS (both front
// quarters, both sides). EOTech: 4 x 2.2 x 3.3 in, 3x, eye relief 2.2 in. Read from the photos:
// - body: an aluminium housing 41.6 mm tall and 42.4 mm wide whose top corners are cut back (top flat about 20 mm
//   wide), a front block that carries both adjusters and, behind a parting groove, a rear section with a long slot
//   pressed into each of its four cut-back corners and a raised panel on each side (EOTech's name is moulded there:
//   left off). The objective housing runs 28 mm ahead of the front block: round on top (30 mm across, the lens set
//   back behind a thin rim and a retaining ring) with flat sides straight down to the housing's floor; a ribbed
//   diopter ring 35 mm across closes the back. The adjusters stand 8.5 mm proud, 21 mm behind the front block's face:
//   elevation on top, windage on the right, each a castellated dial under a cap split in four by a deep cross, a hex
//   socket in its hub. Low on the front block's left side a figure-eight pocket holds a round knob 8 mm across (a
//   notch at its rim) and a socket screw. The lenses are convex and dark teal, as the eyepiece in EOTech's photo.
// - mount: the clamp's flat throw lever lies along the left side of the rail and reaches 21 mm behind the clamp, its
//   cam end ribbed, a latch in a slot along it. The hinge is on the right: one knuckle on the clamp's arm between two
//   on the leaf, on a pin along the bore 19.6 mm right of centre (steel ends). The magnifier flips to the right.
//   Without its 7 mm spacer the G33's axis sits 44.5 mm over the rail (the spacer is in EOTech's black photos), the
//   EXPS3's height in this app (45 mm: real_glb.js), as T.REX says no spacer is needed behind an EXPS3.
// The geometry is cached per axis height: gsxG33Post (hooked on the AR-15, carbine and bullpup assemblies) redraws it
// at the height of the optic in front, so the magnifier always looks through the optic's window (the base drew it
// at 39 mm, 6 mm under the EXPS3's window); the mount's leaf plate takes up the difference.
var GSX_G33 = {
  W: 21.2, T: 20.7, B: -20.9,              // housing half width, top and bottom about the axis
  ct: [11.0, 10.5], cb: [8.4, 8.6],       // the cut-back corners (across, down) on top and, on the rear section, below
  front: -8.8, split: -37.85, rear: -69.6, // front block face, parting groove, rear face (x forward from the clamp's middle)
  tube: [15.0, 19.2],                      // the objective housing's round top (radius) and its front face
  ring: [-71.4, -82.4, 17.5],              // diopter ring
  dial: -21.0,                             // the adjusters' centres along the bore
  slotX: [-41.6, -65.6], slotT: [[10.2, 20.7], [21.2, 10.2], 4.0], slotB: [[21.2, -12.3], [12.8, -20.9], 3.6],
  panel: [-53.6, -1.0, 12.2, 7.0, 3.0],    // the raised side panel: centre x, y, half sizes, corner radius
  stack: [9.0, 7.0, 7.6],                  // clamp top over the rail, the leaf's knuckle zone, the foot plate
  pocket: [[-21.8, -17.0, 4.7, 3.9], [-29.2, -16.4, 3.4, 2.6], -20.3, 2.3], // left pocket: knob and screw (x, y, pocket r, head r), floor, depth
  pinZ: 19.6, knR: 6.4, spacer: 6.2, A0: 45.0
};
function gsxG33Oct(rear) {
  var M = GSX_G33, W = M.W, T = M.T, B = M.B, ct = M.ct, cb = rear ? M.cb : [2.4, 2.4], rb = rear ? 2.0 : 1.0;
  return gsxShape([[W - ct[0], T, 2.0], [W, T - ct[1], 2.5], [W, B + cb[1], rear ? 2.5 : 1.0], [W - cb[0], B, rb],
    [-(W - cb[0]), B, rb], [-W, B + cb[1], rear ? 2.5 : 1.0], [-W, T - ct[1], 2.5], [-(W - ct[0]), T, 2.0]], 0, 0.25);
}
// a cross-section S (z, y - A) carried along x from x0 to x1, the rear edges rounded by r0 and the front ones by r1
function gsxG33Prism(S, A, x0, x1, r0, r1, inset) {
  var mid = (x0 + x1) / 2, ins = inset || 0;
  return {
    f: function (x, y, z) {
      var d2 = S.d(z, y - A) + ins, fr = x > mid, r = fr ? r1 : r0, dx = fr ? x - x1 : x0 - x;
      if (!(r > 0)) return Math.max(d2, dx);
      var qx = d2 + r, qy = dx + r, ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
      return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - r;
    },
    b: [x0, A + S.b[1], S.b[0], x1, A + S.b[3], S.b[2]]
  };
}
// the objective housing's cross-section (z, y - A): round on top, flat sides down to the floor B
function gsxG33Arch(R, B) {
  return {
    d: function (z, y) {
      var dc = Math.sqrt(z * z + y * y) - R;
      var qx = Math.abs(z) - (R - 1.5), qy = Math.abs(y - B / 2) - (-B / 2 - 1.5), ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
      var db = Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - 1.5;
      return Math.min(dc, db);
    },
    b: [-R, B, R, R]
  };
}
// the figure-eight pocket low on the front block's left side (knob and screw circles joined along the floor)
function gsxG33Pocket(A) {
  var M = GSX_G33, K = M.pocket, a = K[0], c = K[1], fl = K[2], dp = K[3];
  return {
    f: function (x, y, z) {
      var yy = y - A, d1 = Math.hypot(x - a[0], yy - a[1]) - a[2], d2 = Math.hypot(x - c[0], yy - c[1]) - c[2];
      var qx = Math.abs(x - (a[0] + c[0]) / 2) - (a[0] - c[0]) / 2, qy = Math.abs(yy - (fl + 2.6)) - 2.6;
      var db = Math.max(qx, qy), k = 1.6, h = Math.max(k - Math.abs(d1 - d2), 0) / k, d = Math.min(d1, d2) - h * h * k * 0.25;
      h = Math.max(k - Math.abs(d - db), 0) / k; d = Math.min(d, db) - h * h * k * 0.25;
      return Math.max(d, M.W - dp + z);
    },
    b: [c[0] - c[2] - 1, A + fl - 1, -M.W - 2, a[0] + a[2] + 1, A + a[1] + a[2] + 1, -M.W + dp + 1]
  };
}
// a long slot pressed into one cut-back corner of the rear section (side +1 right, -1 left), depth d
function gsxG33Slot(A, side, c, d) {
  var M = GSX_G33, p0 = c[0], p1 = c[1], hw = c[2], tz = p1[0] - p0[0], ty = p1[1] - p0[1], L = Math.hypot(tz, ty);
  tz /= L; ty /= L;
  var nz = -ty, ny = tz, mz = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  var x0 = M.slotX[1], x1 = M.slotX[0], cx = (x0 + x1) / 2, hl = (x1 - x0) / 2 - hw;
  var zs = [Math.min(p0[0], p1[0]) - 3, M.W + 3], ys = [Math.min(p0[1], p1[1]) - 3, Math.max(p0[1], p1[1]) + 3];
  return {
    f: function (x, y, z) {
      var zz = side * z - mz, yy = y - A - my, u = zz * tz + yy * ty, w = zz * nz + yy * ny;
      var ex = Math.abs(x - cx) - hl, sd = Math.sqrt((ex > 0 ? ex * ex : 0) + u * u) - hw;
      return Math.max(sd, -(w + d));
    },
    b: [x0, A + ys[0], side > 0 ? zs[0] : -zs[1], x1, A + ys[1], side > 0 ? zs[1] : -zs[0]]
  };
}
// an adjuster standing on a face at height `base` (built upright about x = cx, z = 0), as in Primary Arms' close-up:
// a castellated collar, the dial over it with eight square grips, a cap split into four by a deep cross, a hub with a
// hex socket in the middle
function gsxG33Dial(cx, base, sg) {
  var notch = [], low = [];
  for (var k = 0; k < 8; k++) {
    notch.push(Ku(X(cx + 7.4, cx + 9.6, base + 1.9, base + 6.0, -1.3, 1.3), 22.5 + k * 45, [cx, 0, 0]));
    low.push(Ku(X(cx + 6.6, cx + 8.6, base - 0.9, base + 1.4, -1.0, 1.0), k * 45, [cx, 0, 0]));
  }
  var collar = Qe(de(8.2, base - 0.8, base + 1.9, cx, 0, sg), bt(low));
  var dial = Qe(de(9.0, base + 1.9, base + 6.3, cx, 0, sg), bt(notch));
  var cap = Qe(de(7.9, base + 6.3, base + 8.3, cx, 0, sg, 7.2), X(cx - 8.2, cx + 8.2, base + 6.9, base + 8.6, -1.2, 1.2),
    X(cx - 1.2, cx + 1.2, base + 6.9, base + 8.6, -8.2, 8.2), de(5.6, base + 7.7, base + 8.6, cx, 0, sg));
  var hub = Qe(de(2.5, base + 6.8, base + 8.0, cx, 0, 24, 2.2), de(1.2, base + 7.2, base + 8.2, cx, 0, 6));
  return bt([collar, dial, cap, hub]);
}
var GSX_G33_C = new Map();
function gsxG33At(A) {
  var key = A.toFixed(1) + "/" + gsxRes(1);
  var g = GSX_G33_C.get(key);
  if (!g) { g = gsxG33(A); GSX_G33_C.set(key, g); }
  return g;
}
function gsxG33(A) {
  var M = GSX_G33, W = M.W, T = M.T, B = M.B, P = gsxPart(), lite = gsxRes(1) > 1.5, sg = lite ? 40 : 72, sgD = lite ? 24 : 40;
  // ---- the housing: front block, groove, rear section, the foot under the objective tube; slots and panel grooves
  var F = gsxG33Oct(false), R = gsxG33Oct(true);
  var fb = gsxG33Prism(F, A, M.split + 0.5, M.front, 0.5, 3.0);
  var rs = gsxG33Prism(R, A, M.rear, M.split - 0.5, 2.5, 0.5);
  var core = gsxG33Prism(R, A, M.split - 0.9, M.split + 0.9, 0, 0, 0.8);
  var tr = M.tube[0], tf = M.tube[1];
  var obj = gsxG33Prism(gsxG33Arch(tr, B), A, M.front - 1.0, tf, 0, 0.7);
  var body = GSXS.blend(0.8, GSXS.union(fb, rs, core), obj);
  body = GSXS.sub(body, 0.45, gsxG33Slot(A, 1, M.slotT, 1.1), gsxG33Slot(A, -1, M.slotT, 1.1), gsxG33Slot(A, 1, M.slotB, 1.0),
    gsxG33Slot(A, -1, M.slotB, 1.0), gsxG33Pocket(A));
  // the lens bore: a thin rim, the retaining ring's step 1.2 mm in, then down to the dark cell behind the lens
  body = GSXS.sub(body, 0.35, GSXS.cyl("x", tf - 1.2, tf + 2, A, 0, tr - 1.35, 0), GSXS.cyl("x", 6.0, tf + 2, A, 0, tr - 2.3, 0));
  P.sdf("black", body, 0.6, { lip: 1.0 });
  // ---- the raised panel on each side of the rear section, 0.5 mm proud with a bevelled edge (lit along its top edge
  // in EOTech's photo); drawn as its own piece, as a step this small is under the housing's sampling
  var Pn = M.panel, px0 = Pn[0] - Pn[2], px1 = Pn[0] + Pn[2], py0 = A + Pn[1] - Pn[3], py1 = A + Pn[1] + Pn[3];
  var pad = N([[px0, py0, Pn[4]], [px1, py0, Pn[4]], [px1, py1, Pn[4]], [px0, py1, Pn[4]]], 0.25);
  P.kit("black", q(pad, W - 0.6, W + 0.5, 0.3, 2), q(pad, -W - 0.5, -W + 0.6, 0.3, 2));
  // ---- the diopter ring with 18 pockets round it (the objective's lens: below)
  P.kit("black", le(16.4, M.ring[0] - 0.1, M.rear + 0.6, A, 0, sg));
  var Rg = M.ring, pk = [];
  for (var k = 0; k < 18; k++) pk.push(Ft(X(Rg[1] + 1.5, Rg[0] - 1.5, A + Rg[2] - 1.2, A + Rg[2] + 1.5, -1.25, 1.25), k * 20 + 10, [0, A, 0]));
  P.kit("black", Qe(fe([[Rg[0], 14.6], [Rg[0], Rg[2] - 0.6], [Rg[0] - 0.6, Rg[2]], [Rg[1] + 0.6, Rg[2]], [Rg[1], Rg[2] - 0.6], [Rg[1], 15.5],
    [Rg[1] + 0.8, 14.4], [Rg[1] + 1.6, 14.0], [-74.0, 14.0], [-74.0, 0]], A, 0, sg), bt(pk)));
  P.kit("lensDark", le(tr - 2.2, 6.05, 6.35, A, 0, sg), le(14.0, -74.35, -74.05, A, 0, sg));
  // the objective and the eyepiece are convex (a sphere about 90 mm across), so they mirror the studio small and
  // bent the way a real lens does instead of as one flat bright disc
  var cap = function (x0, rr, dir) {
    var pr = [], R = 90, k;
    for (k = 0; k <= 6; k++) { var r = rr * k / 6; pr.push([x0 - dir * (R - Math.sqrt(R * R - r * r)), r]); }
    pr.push([x0 - dir * (R - Math.sqrt(R * R - rr * rr) + 0.35), rr], [x0 - dir * (R - Math.sqrt(R * R - rr * rr) + 0.35), 0]);
    return fe(dir > 0 ? pr.reverse() : pr, A, 0, sg);   // along x as the lathes above: back to front
  };
  P.kit("glass", cap(tf - 3.0, tr - 2.2, 1), cap(Rg[1] + 1.45, 13.9, -1));
  // ---- the adjusters: elevation on top, windage on the right (the same dial turned down onto the side)
  P.kit("black", gsxG33Dial(M.dial, A + T, sgD), Ft(gsxG33Dial(M.dial, A + W, sgD), 90, [0, A, 0]));
  // ---- in the pocket on the left: the round knob (a notch at its rim, its face a little under the housing's side) and
  // the socket screw
  var K = M.pocket, kn = K[0], sc = K[1], zf = -W + K[3] + 0.05;
  P.kit("black", Qe(Q(kn[3] - 0.3, -W + 0.8, zf, kn[0], A + kn[1], sgD, kn[3]),
    Ut(X(kn[0] - 1.1, kn[0] + 1.1, A + kn[1] + kn[3] - 1.7, A + kn[1] + kn[3] + 0.5, -W, -W + 1.5), -40, [kn[0], A + kn[1], 0])));
  P.kit("blued", Qe(Q(sc[3] - 0.25, -W + 1.1, zf, sc[0], A + sc[1], 24, sc[3]), X(sc[0] - 1.6, sc[0] + 1.6, A + sc[1] - 0.45, A + sc[1] + 0.45, -W, -W + 1.6),
    X(sc[0] - 0.45, sc[0] + 0.45, A + sc[1] - 1.6, A + sc[1] + 1.6, -W, -W + 1.6)));
  // ---- the STS mount. The stack under the housing: clamp, the leaf's knuckle zone, the foot plate (with the spacer when
  // the optic in front stands taller); a lower optic takes the difference out of the foot plate, then the knuckle zone
  var need = A + B, st = M.stack, base = st[0], gap = st[1], plate = st[2], d = base + gap + plate - need, spacer = 0;
  if (d > 0) { var c1 = Math.min(d, 4.6); plate -= c1; d -= c1; var c2 = Math.min(d, 2.5); gap -= c2; d -= c2; base -= Math.min(d, 2.0); }
  else { plate -= d; if (plate > st[2] + 4.0) { spacer = M.spacer; plate -= spacer; } }
  var yG = base + gap, pinY = yG - 0.4, pZ = M.pinZ, kR = Math.min(M.knR, pinY - base + 0.2, need - pinY - 1.2);
  // the foot plate, the spacer under it (drawn a little longer, as in EOTech's photo)
  P.kit("black", z(-19.4, 19.9, yG + spacer, need + 0.8, -10.0, 10.0, 1.0, 2));
  if (spacer) P.kit("black", z(-20.2, 19.9, yG, yG + spacer, -10.4, 10.4, 0.8, 2));
  // the leaf under it, out to its two knuckles on the pin (right side); the clamp's arm and its knuckle between them
  P.kit("black", z(-15.8, 15.9, yG - 2.4, yG + 0.4, -9.4, pZ, 0.8, 2));
  P.kit("black", le(kR, 6.2, 15.9, pinY, pZ, sgD), le(kR, -15.8, -4.0, pinY, pZ, sgD), le(kR, -3.4, 5.6, pinY, pZ, sgD));
  P.kit("black", z(-3.4, 5.6, base - 0.5, pinY, pZ - 6.2, pZ + kR - 0.2, 1.0, 2));
  P.kit("steel", le(3.4, -16.6, -15.7, pinY, pZ, 32), le(3.4, 15.8, 16.7, pinY, pZ, 32));
  // the clamp on the rail, its jaws down the rail's sides
  P.kit("black", z(-16.1, 16.1, 0, base, -24.0, 26.6, 1.0, 2), z(-16.1, 16.1, -6.0, 0.6, -24.0, -10.75, 0.8, 2), z(-16.1, 16.1, -6.0, 0.6, 10.75, 24.6, 0.8, 2));
  // the throw lever along the left side: ribbed cam end, the bar reaching back past the clamp, the latch in its slot
  var lev = q(N([[16.1, -3.2, 1.0], [16.1, 6.0, 1.0], [8.6, 6.0, 0.5], [8.6, 6.9, 0.5], [-36.6, 6.9, 1.2], [-37.4, 6.1, 0.8], [-37.4, -1.4, 0.8],
    [-36.6, -2.2, 1.2], [-16.0, -2.2, 1.0], [-16.0, -3.2, 0.5]]), -28.4, -24.0, 0.5, 2);
  P.kit("black", Qe(lev, z(-5.3, 12.7, -0.6, 3.9, -29.5, -27.4, 1.5, 2)));
  P.kit("black", z(14.2, 15.2, -2.2, 5.2, -28.9, -28.0, 0.3, 1), z(12.0, 13.0, -2.2, 5.2, -28.9, -28.0, 0.3, 1), z(9.8, 10.8, -2.2, 5.2, -28.9, -28.0, 0.3, 1));
  P.kit("steel", z(-2.6, 12.0, -0.1, 3.4, -28.1, -27.2, 1.4, 2));
  // the lenses: the scope's green coating, dark as in EOTech's photo from behind (src/real_render.js GSX_PR_DEEPF)
  var out = P.out(), deep = typeof GSX_PR_DEEPF !== "undefined" ? GSX_PR_DEEPF : 0;
  out.forEach(function (o) {
    if (o.mat === "glass") o.geo.setAttribute("gsxAmb", new pt.BufferAttribute(new Float32Array(o.geo.attributes.position.count).fill(deep), 1));
  });
  return { geo: out, span: [-18, 18] };
}
// the base's G33 (Y4e "g33") drawn at the real mount's height; the HM3X keeps the base drawing
function gsxMagModel(t) {
  if (t !== "g33") return null;
  return gsxG33At(GSX_G33.A0);
}
// after an assembly (AR-15 bpt, carbine W1t, bullpup Qbt): the G33 looks through the optic in front of it
function gsxG33Post(res) {
  if (!res || !res.parts) return null;
  var mag = null, opt = null;
  res.parts.forEach(function (p) { if (p.key === "magnifier") mag = p; else if (p.key === "optic" && !opt) opt = p; });
  if (!mag || !opt || !mag.product || !mag.product.p || mag.product.p.model !== "eotech-g33" || !mag.at || !opt.at) return null;
  var mid = typeof gsxGlbAxisY === "function" ? gsxGlbAxisY(opt) : null;
  if (mid == null && typeof gsxGlassMid === "function") mid = gsxGlassMid(opt);
  if (mid == null || !isFinite(mid)) return null;
  var A = Math.round((opt.at[1] + mid - mag.at[1]) * 2) / 2;
  if (!(A > 32 && A < 70)) return null;
  var g = gsxG33At(A);
  if (g && g.geo) mag.geo = g.geo;
  return null;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) { window.__gsxG33 = gsxG33; window.__gsxG33Post = gsxG33Post; } } catch (e) {}

// ---------- Aimpoint Micro T-2 (2 MOA) on its mounts (12-21)
// Drawn to Aimpoint's product photos (aimpoint.com, "Micro T-2 2 MOA without mount": both sides square on and both
// front three-quarter views; the LRP mount, the 39 mm spacer and the standard mount) and Aimpoint's figures: the
// sight alone 68 x 41 x 36 mm; its optical axis 20 mm over the rail on the standard mount (200170) or on the LRP
// mount, 39 mm on the LRP with the 39 mm spacer (200198, the "AR-15 Ready" kit). The side photos were traced at
// 18.7 and 19.3 px/mm (the sight's 36 mm height); x is measured from the middle of the recoil slot under the sight.
// - housing: 31 mm wide with flat sides and 48 mm long between the rubber covers. Its front part rises gently (13.9
//   mm over the axis at the front, 15.9 at the middle) under a broadly rounded top, then steps up at about 40
//   degrees to the flat-topped rear housing, 20.6 mm over the axis. A slot across the rear housing holds the
//   elevation cap, its top just under the housing's.
// - adjusters: the elevation cap (10 mm, straight knurl, a bright ring at its foot); the windage cap low on the right
//   (13 mm, straight knurl, two pins on its face); the intensity knob ahead of it (28 mm across, reaching 2 mm under
//   the sight's base): a band of diamond knurling by its face (texture 200 and up in src/real_render.js), a plain
//   band behind it, and a long coin slot across the face.
// - covers: rubber sleeves over both ends of the tube. The solid front cap is flipped open over the top, resting back
//   at about 30 degrees as in Aimpoint's photos; the see-through rear cap is closed, as it is used. Its window is
//   glass centred on the axis, so the aim view, the zero card and the G33 behind still read the axis from the glass.
// - lenses: the objective's amber reflection (GSX_PR_AMBF), the eyepiece dark teal (GSX_PR_DEEPF), the rear cap's
//   window clear (GSX_PR_CLRF); the red emitter sits just in front of the eyepiece, as the base drew it.
// - mounts (kind): "ar": the LRP (Picatinny clamp, the tan throw lever along the right with its tension nut) with the
//   39 mm spacer on top, as sold for the AR-15, carbine and bullpup here (the "op-t2@ar15" price); "std": Aimpoint's
//   standard mount (a clamp with the big cross bolt on the right), on every other rail; "plate": none, the
//   Mossberg's receiver plate takes the sight's own base (gsxT2Post picks the kind after each assembly).
// No markings: Aimpoint's name, the model, INTENSITY, the arrows and the knob's numbers are left off.
var GSX_T2 = {
  W: 15.5, FB: -15.35,                    // half width of the housing; its base under the axis
  X0: -24.2, X1: 24.0,                    // the housing's ends, where the covers go on
  // the housing's side outline, front top to rear top: x, height over the axis, corner radius (left side photo)
  top: [[24.0, 13.9, 1.2], [3.2, 15.9], [2.14, 16.2], [1.07, 16.7], [0.53, 17.0], [0, 17.4], [-0.53, 17.8], [-1.07, 18.2],
    [-1.6, 18.6], [-2.14, 19.1], [-2.67, 19.6], [-3.2, 20.05], [-3.74, 20.5, 0.5], [-4.3, 20.6], [-24.2, 20.6, 1.5]],
  slot: [3.1, 1.7],                        // the recoil slot under the base: half length, depth
  cradle: [-18.6, -8.1, 14.2],             // the elevation cap's slot: rear wall, front wall, floor
  elev: [-13.35, 5.0],                     // elevation cap: x, radius
  wind: [-14.1, -2.6, 6.5],                // windage cap: x, height, radius
  knob: [7.9, -3.2, 14.1],                 // intensity knob: x, height, radius
  fs: [23.6, 36.4, 14.6],                  // front cover: from, to, outer radius
  rs: [-23.8, -35.2, 12.3],                // rear cover
  hinge: [31.3, 18.1], rhinge: [-25.4, 15.2], // the caps' hinge pins (x, height over the axis)
  open: 230,                               // the front cap turned back over the top (degrees about its pin)
  lrp: 4.65                                // the LRP's and the standard mount's top over the rail (axis 20 - 15.35)
};
// a straight-knurled outline (n ribs between radii ri and ro) about (cx, cy), for an extruded knurled cap
function gsxT2Star(n, ro, ri, cx, cy) {
  var pts = [], P = 2 * Math.PI / n, ht = P * 0.2, hb = P * 0.34;
  for (var k = 0; k < n; k++) {
    var a = k * P;
    [[ri, a - hb], [ro, a - ht], [ro, a + ht], [ri, a + hb]].forEach(function (q) { pts.push([cx + q[0] * Math.cos(q[1]), cy + q[0] * Math.sin(q[1])]); });
  }
  return N(pts);
}
function gsxT2Circle(cx, cy, r, n) {
  var pts = [];
  for (var k = 0; k < n; k++) { var a = 2 * Math.PI * k / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return N(pts);
}
// the Picatinny clamp's section (z, y) with its top at h, as the base's clamp ($i)
function gsxT2Clamp(h) {
  return N([[-13.2, h], [13.2, h], [13.2, -4.6], [10.9, -6.2], [10.9, -3.4], [11.4, -0.4], [-11.4, -0.4], [-10.9, -3.4], [-10.9, -6.2], [-13.2, -4.6]]);
}
// the sight at axis height A (its base at A + FB), with its covers and caps
function gsxT2Sight(P, A, lite) {
  var M = GSX_T2, S = GSXS, FB = M.FB, W = M.W, sg = lite ? 40 : 72, sgK = lite ? 56 : 112;
  // ---- the housing: the side outline carried across, its long edges rounded (broad on the front part's top, tighter
  // on the rear housing and along the base); the elevation cap's slot across the top
  var sl = M.slot, pts = [[M.X1, FB, 0.8]].concat(M.top, [[M.X0, FB, 0.8], [-sl[0], FB, 0.3], [-sl[0], FB + sl[1], 0.3], [sl[0], FB + sl[1], 0.3], [sl[0], FB, 0.3]]);
  var prof = gsxShape(pts.map(function (p) { return [p[0], A + p[1], p.length > 2 ? p[2] : 0]; }), 0, 0.2);
  var rr = function (x, y) {
    var yy = y - A, rt = x > 4 ? 5.2 : x < -4.5 ? 2.2 : 2.2 + (x + 4.5) / 8.5 * 3.0;
    return yy > 6 ? rt : yy < -6 ? 1.2 : 1.2 + (yy + 6) / 12 * (rt - 1.2);
  };
  var body = S.extrude(prof, W, rr, 0);
  var C = M.cradle;
  // the turret cradle, and the bore you look through (the aim view needs the tube open from eyepiece to objective)
  body = S.sub(body, 0.6, S.box(C[0], C[1], A + C[2], A + 30, -W - 4, W + 4, 0), S.cyl("x", M.X0 - 2, M.X1 + 2, A, 0, 8.8, 0));
  P.sdf("black", body, lite ? 0.85 : 0.5, { lip: 1.2 });
  // ---- the tube's ends under the covers, closed behind the lenses (objective in front, eyepiece behind)
  P.kit("black", fe([[M.X1 - 0.5, 8.8], [M.X1 - 0.5, 13.6], [33.6, 13.6], [33.6, 11.7], [33.2, 10.95], [32.4, 10.95], [32.4, 8.8]], A, 0, sg));
  P.kit("black", fe([[M.X0 + 0.5, 8.8], [M.X0 + 0.5, 11.3], [-33.4, 11.3], [-33.4, 10.3], [-33.0, 9.75], [-32.2, 9.75], [-32.2, 8.8]], A, 0, sg));
  P.kit("glass", le(10.8, 32.55, 33.25, A, 0, sg), le(9.6, -33.0, -32.4, A, 0, sg));
  // the dot as seen from behind, just inside the eyepiece: a disc that faces the eye only, so (as on the real sight) it
  // does not show from the front
  var dot = new pt.CircleGeometry(1.0, 16); dot.rotateY(-Math.PI / 2); dot.translate(-32.3, A, 0);
  P.kit("red", dot);
  // ---- the elevation cap in its slot: bright ring at its foot, a dark neck, the knurled cap with a chamfered top
  var ex = M.elev[0], er = M.elev[1];
  P.kit("steelBright", de(er, A + C[2] - 0.2, A + C[2] + 0.8, ex, 0, sg));
  P.kit("black", de(er - 0.4, A + C[2] + 0.8, A + C[2] + 1.4, ex, 0, sg),
    Ft(q(gsxT2Star(40, er, er - 0.38, ex, 0), A + C[2] + 1.4, A + 19.6), -90, [0, 0, 0]),
    de(er - 0.4, A + 19.6, A + 20.05, ex, 0, sg, er - 0.9));
  // ---- the windage cap low on the right: a knurled ring and a plain face with two pins
  var wx = M.wind[0], wy = A + M.wind[1], wr = M.wind[2];
  P.kit("black", q(gsxT2Star(36, wr, wr - 0.42, wx, wy), W - 0.2, W + 3.4), Q(wr - 0.9, W + 3.4, W + 4.0, wx, wy, sg, wr - 1.3));
  P.kit("black", Q(0.75, W + 3.9, W + 4.45, wx + 0.72, wy + 2.2, 12), Q(0.75, W + 3.9, W + 4.45, wx - 0.72, wy - 2.2, 12));
  // ---- the intensity knob: plain band by the housing, diamond-knurled band by the face, the face with its coin slot
  var kx = M.knob[0], ky = A + M.knob[1], kr = M.knob[2];
  P.kit("black", Q(kr - 0.4, W - 0.2, W + 3.7, kx, ky, sgK));
  P.tex("black", [200 + kx, ky, 80 * 1000 + 1.1], Q(kr, W + 3.7, W + 7.8, kx, ky, sgK));
  P.kit("black", Q(kr, W + 7.8, W + 8.1, kx, ky, sgK, kr - 0.5),
    q(je(gsxT2Circle(kx, ky, kr - 0.5, lite ? 48 : 96), Ar(kx + 0.47, ky - 0.98, 16.6, 2.0, -46)), W + 8.0, W + 8.6, 0.25),
    Q(kr - 1.2, W + 7.9, W + 8.05, kx, ky, sgK));
  // ---- the rubber covers (smooth moulded rubber: drawn in the polymer finish, not the grip rubber's pebble): front, with
  // a groove near its back edge and a rounded lip, and rear
  var F = M.fs, R = M.rs;
  P.kit("polymer", fe([[F[0], 13.6], [F[0], 14.3], [F[0] + 0.3, F[2]], [26.0, F[2]], [26.2, 14.2], [26.8, 14.2], [27.0, F[2]], [33.6, F[2]],
    [34.8, 14.4], [35.7, 13.8], [36.2, 13.0], [F[1], 12.3], [36.2, 11.9], [35.6, 11.8], [34.4, 12.5], [33.9, 13.6], [F[0], 13.6]], A, 0, sg));
  P.kit("polymer", fe([[R[0], 11.3], [R[0], 12.0], [R[0] - 0.3, R[2]], [-33.0, R[2]], [-34.2, 12.0], [R[1], 11.2], [-34.9, 10.5], [-33.6, 11.3], [R[0], 11.3]], A, 0, sg));
  // the front cap's hinge on top of the front cover: the cover's lug between the cap's two knuckles, a steel pin
  var hx = M.hinge[0], hy = A + M.hinge[1];
  P.kit("polymer", z(hx - 3.6, hx + 2.4, A + 12.8, hy, -4.6, 4.6, 0.8), Q(3.0, -4.6, 4.6, hx, hy, 24));
  // ---- the front cap, drawn shut over the cover's lip, then turned up and back about its pin
  var cap = [], capIn = [];
  cap.push(fe([[33.6, 15.0], [33.6, 15.8], [34.2, 16.2], [38.0, 16.2], [38.6, 15.6], [38.6, 0], [37.2, 0], [37.2, 15.0], [33.6, 15.0]], A, 0, sg));
  cap.push(z(35.0, 38.4, A - 18.4, A - 15.4, -3.5, 3.5, 0.8));                              // the thumb tab
  cap.push(z(hx - 1.0, 36.6, hy - 2.2, A + 16.6, -9.0, -5.0, 0.8), z(hx - 1.0, 36.6, hy - 2.2, A + 16.6, 5.0, 9.0, 0.8)); // its arms
  cap.push(Q(3.0, -9.0, -4.9, hx, hy, 24), Q(3.0, 4.9, 9.0, hx, hy, 24));                  // and knuckles
  capIn.push(le(11.6, 36.9, 37.25, A, 0, sg));                                              // the grey insert inside
  var turn = function (g) { return Ut(g, M.open, [hx, hy, 0]); };
  P.kit("polymer", cap.map(turn));
  P.kit("polymer", capIn.map(turn));
  P.kit("steel", Q(0.9, -9.4, 9.4, hx, hy, 12));
  // ---- the see-through rear cap, shut: its skirt over the cover's lip, a frame round the window, a strap forward to
  // its hinge on top of the rear cover
  var rx = M.rhinge[0], ry = A + M.rhinge[1];
  P.kit("polymer", fe([[-34.0, 12.4], [-34.0, 13.0], [-34.5, 13.5], [-37.9, 13.5], [-38.6, 12.8], [-38.6, 10.6], [-37.6, 10.6], [-37.6, 12.4], [-34.0, 12.4]], A, 0, sg));
  P.kit("polymer", z(-36.0, rx, A + 12.4, A + 14.3, -4.8, 4.8, 0.7), Q(2.6, -4.8, 4.8, rx, ry, 24), z(rx - 1.2, rx + 3.2, A + 10.0, ry, -3.6, 3.6, 0.8));
  P.kit("steel", Q(0.8, -5.2, 5.2, rx, ry, 12));
  P.kit("glass", le(10.7, -38.2, -37.7, A, 0, sg));
}
// the mount under the sight: "ar" LRP with the 39 mm spacer, "std" the standard mount, "plate" none
function gsxT2Mount(P, kind, A, lite) {
  var M = GSX_T2, h = M.lrp, base = A + M.FB, sg = lite ? 24 : 40;
  if (kind === "plate") return;
  if (kind === "std") {
    // the clamp with the recoil lug on its top (in the sight's slot)
    P.kit("black", Pe(gsxT2Clamp(h), -18, 18, 0.5), X(-2.95, 2.95, h - 0.1, h + 1.6, -8, 8));
    // the clamp's moving jaw on the right and its big round cross bolt (socket head, Torx), the bolt's end on the left
    P.kit("black", z(-8.5, 8.5, -6.2, h, 12.4, 15.0, 0.6), Q(4.6, 14.9, 17.4, 0, -0.9, sg, 4.2));
    P.kit("blued", Oo(1.8, 17.3, 17.45, 6, 0, -0.9));
    P.kit("steel", Q(2.4, -14.0, -13.1, 0, -0.9, 16));
    return;
  }
  // LRP: the plate and its clamp, the moving jaw on the right
  P.kit("black", Pe(gsxT2Clamp(h), -22, 22, 0.5), z(-10, 12, -6.2, 2.8, 12.4, 14.6, 0.5));
  // the throw lever along the right: its cam on the cross bolt at the front, the bar reaching back past the plate,
  // a ridged tail turned out a little; the tension nut on the bolt outside the cam
  var bx = 8.5, by = -1.6, tail = [];
  for (var k = 0; k < 4; k++) tail.push(z(-28.0 + k * 1.25, -27.4 + k * 1.25, 3.0, 3.9, 14.9, 16.9, 0.2));
  P.kit("gsxTanAnod", Q(4.4, 14.6, 16.8, bx, by, sg), z(-22.5, bx, -0.6, 3.5, 14.6, 16.6, 0.8),
    Ku(bt([z(-28.6, -21.6, -0.6, 3.4, 14.7, 16.7, 0.8)].concat(tail)), 8, [-22, 0, 15.7]));
  P.kit("steel", Q(4.6, 16.8, 17.3, bx, by, 24), Oo(3.9, 17.3, 19.9, 6, bx, by), Q(2.4, -14.0, -13.1, bx, by, 16));
  // the 39 mm spacer: a block with its long side panels sunk between a lip along the top and bottom and the end posts,
  // the recoil lug on its top
  var y0 = h, y1 = base;
  if (y1 - y0 < 4) return;
  P.kit("black", z(-19.4, 19.4, y0, y1, -11.6, 11.6, 0.4),
    z(-19.4, 19.4, y0, y0 + 1.8, -12.4, 12.4, 0.5), z(-19.4, 19.4, y1 - 1.8, y1, -12.4, 12.4, 0.5),
    z(-19.4, -17.0, y0, y1, -12.4, 12.4, 0.5), z(17.0, 19.4, y0, y1, -12.4, 12.4, 0.5), X(-2.95, 2.95, y1 - 0.1, y1 + 1.6, -8, 8));
}
var GSX_T2_KIND = { ar: 39, std: 20, plate: -GSX_T2.FB };
var GSX_T2_C = new Map();
function gsxT2At(kind) {
  var key = kind + "/" + gsxRes(1);
  var g = GSX_T2_C.get(key);
  if (!g) { g = gsxT2(kind); GSX_T2_C.set(key, g); }
  return g;
}
function gsxT2(kind) {
  var A = GSX_T2_KIND[kind] || 39, lite = gsxRes(1) > 1.5, P = gsxPart();
  gsxT2Sight(P, A, lite);
  gsxT2Mount(P, kind, A, lite);
  var out = P.out(), amb = typeof GSX_PR_AMBF !== "undefined" ? GSX_PR_AMBF : 0, deep = typeof GSX_PR_DEEPF !== "undefined" ? GSX_PR_DEEPF : 0,
    clr = typeof GSX_PR_CLRF !== "undefined" ? GSX_PR_CLRF : 0;
  // the lenses' coatings by where each glass sits along the bore: the objective in front, the eyepiece, the cap's window
  out.forEach(function (o) {
    if (o.mat !== "glass") return;
    var pos = o.geo.attributes.position, F = new Float32Array(pos.count);
    for (var i = 0; i < pos.count; i++) { var x = pos.getX(i); F[i] = x > 20 ? amb : x > -35 ? deep : clr; }
    o.geo.setAttribute("gsxAmb", new pt.BufferAttribute(F, 1));
  });
  return { geo: out, span: kind === "std" ? [-18, 18] : [-22, 22] };
}
// the base's T-2 (j4e "t2"): drawn on the LRP with the 39 mm spacer; the HS403B keeps the base drawing
function gsxT2Model(t) { return t === "t2" ? gsxT2At("ar") : null; }
// after each assembly (rse): the T-2 on a rail other than an AR-15-type flat-top's goes on its standard mount, and on
// the Mossberg's receiver plate on none
function gsxT2Post(res, def, build) {
  if (!res || !res.parts || !def) return null;
  var kind = def.id === "ar15" || def.id === "pcc" || def.id === "bullpup" ? "ar" : "std";
  // FN's PS90 (real_bullpup_ps90.js): Aimpoint's standard mount on FN's rail, and no mount at all on HB Industries'
  // low mount, which is cut for the Micro footprint itself
  if (def.id === "bullpup" && typeof gsxPs90Res === "function" && gsxPs90Res(res)) kind = gsxPs90Top(build) === "hbi" ? "plate" : "std";
  if (kind === "ar") return null;
  if (def.id === "shotgun") res.parts.forEach(function (p) { if (p.slot === "opticMount" && p.product && p.product.p && p.product.p.kind === "plate") kind = "plate"; });
  var hit = false;
  res.parts.forEach(function (p) {
    if (p.slot !== "optic" || !p.product || !p.product.p || p.product.p.model !== "aimpoint-t2") return;
    var g = gsxT2At(kind);
    if (g && g.geo) { p.geo = g.geo; hit = true; }
  });
  if (hit) gsxExPrep(res);
  return null;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) { window.__gsxT2 = gsxT2; window.__gsxT2At = gsxT2At; window.__gsxT2Post = gsxT2Post; } } catch (e) {}
