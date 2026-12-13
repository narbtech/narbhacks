// Gunsemble realism pass: AR-15 furniture and receivers rebuilt as smooth, filleted solids.
// Each builder keeps the original part's outline, anchor points and size, so fit, explode and x-ray behave the same.

// AR pistol grips (all styles share the original side profiles): an oval cross-section that is fully rounded at the
// front and back straps, a palm swell, raised textured side panels and the steel grip screw underneath.
function gsxArGrip(t, e, r, n, a, i) {
  var xs = t.map(function (m) { return m[0]; }), ys = t.map(function (m) { return m[1]; });
  var l = Math.max.apply(null, xs), c = Math.min.apply(null, xs), u = Math.min.apply(null, ys);
  var S = gsxShape(t.map(function (p) { return p[1] > 4 && p[0] < -12 ? [p[0], p[1], Math.max(e, 7)] : p; }), e, 0.3);
  var wf = function (x, y) {
    var back = gsxSm((l - x) / (l - c));
    var w = r * (0.7 + 0.3 * back) * (1 - 0.07 * gsxSm((-40 - y) / Math.max(1, -40 - u)));
    var swell = Math.exp(-((y + 50) * (y + 50)) / 900) * gsxSm((l - x) / (l - c) * 1.6 - 0.3);
    return w * (1 + 0.05 * swell);
  };
  var rf = function (x, y) { return Math.min(wf(x, y) * 0.86, 10.5); };
  var body = GSXS.extrude(S, wf, rf);
  var xf = function (g) { return Rt(Ut(g, -n), -140, -58.5, 0); };
  var P = gsxPart().sdf(a, body, 0.8, null, xf);
  if (i) {
    var m = (u + 14) / -82;
    var pp = [[12.5, -12], [14, -40], [12.5, -82], [-15.5, -84], [-18.5, -48], [-17, -14]].map(function (p) { return [p[0], p[1] < -12 ? -12 + (p[1] + 12) * m : p[1]]; });
    var PS = gsxShape(pp, 4, 0.3);
    var pb = PS.b, wmax = r * 1.08;
    var pad = function (side) {
      return {
        f: function (x, y, z) {
          var zz = z * side, w = wf(x, y);
          var d = body.f(x, y, zz) - 0.45, p = PS.d(x, y), fl = (w - 3.6) - zz;
          return GSXS.smax(GSXS.smax(d, p, 0.35), fl, 0.2);
        },
        b: side > 0 ? [pb[0], pb[1], r * 0.45, pb[2], pb[3], wmax + 1] : [pb[0], pb[1], -wmax - 1, pb[2], pb[3], -r * 0.45]
      };
    };
    P.sdf(i, pad(1), 0.55, null, xf).sdf(i, pad(-1), 0.55, null, xf);
  }
  P.kit("steel", Rt(Ut(de(4, u - 1, u + 3, -2, 0, 10), -n), -140, -58.5, 0));
  return P.out();
}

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

// ---------- AR magazines: rounded polymer body along the original curve, PMAG-style texture pads on the lower
// sides and ribs on the front and back spines (no more belts round the body), a flared floor plate with a front lip.
function gsxArMag(t, e, r) {
  if (t === "drum") return null;
  r = r || "clear";
  var n = a6e[e] ?? a6e[30], a = GSX_AR.magX, i = -22, o = 64, s = 300, l = 31.2;
  var c = function (m, y) { if (m <= o) return [a + y, i - m]; var w = (m - o) / s, b = a + s * (1 - Math.cos(w)), S = i - o - s * Math.sin(w); return [b + y * Math.cos(w), S + y * Math.sin(w)]; };
  var u = function (m, y, w, b, S) { var x = []; for (var v = 0; v <= S; v++) x.push(c(m + (y - m) * v / S, w)); for (var v2 = S; v2 >= 0; v2--) x.push(c(m + (y - m) * v2 / S, b)); return x; };
  var d = new U(), f = t === "usgi" ? "black" : "furniture";
  var top = function (mat) {
    d.add(mat, Tr(je(ar(a - l, a + l, -11, 11, 1.5), ar(a - l + 2.2, a + l - 2.5, -8.6, 8.6, 1)), i - 9.5, i, 0.5),
      z(a - l + 4, a + l - 10, i - 1.6, i + 0.6, 6.2, 9.6, 0.6), z(a - l + 4, a + l - 10, i - 1.6, i + 0.6, -9.6, -6.2, 0.6));
    d.add("polymer", z(a - l + 3, a + l - 4, i - 8.4, i - 5.6, -8.2, 8.2, 0.8), z(a - l + 3, a + l - 4, i - 6, i - 4.7, 0.6, 8.2, 0.5));
  };
  var poly = t !== "usgi";
  var bodyBevel = poly ? 2.4 : 1.1, plate = function (mat) {
    // floor plate: wider than the body, a lip that juts forward, rounded all round
    d.add(mat, q(N(u(n - 1.2, n + 5.6, l + (poly ? 3.8 : 2.4), -l - (poly ? 2 : 2.4), 3), poly ? 2.2 : 1.2), poly ? -12.5 : -12.6, poly ? 12.5 : 12.6, poly ? 1.8 : 1.2, 3));
  };
  if (t === "lancer") {
    var m2 = r === "clear" ? "glass" : "blued";
    top("steel");
    d.add(m2, q(N(u(9, n, l, -l, 22), 2), -11, 11, 2, 3));
    d.add("polymer", q(N(u(n - 1, n + 5.5, l + 2.4, -l - 2.4, 2), 1.6), -12.6, 12.6, 1.6, 3));
    if (r === "clear") for (var y = 14, w = 0; y < n - 10 && w < e; y += 5.6, w++) {
      var b = c(y + 3, -2), S2 = y > o ? (y - o) / s * (180 / Math.PI) : 0, x2 = w % 2 ? 4.2 : -4.2;
      d.add("brass", Ut(le(4.6, b[0] - 27, b[0] + 19, b[1], x2, 10), S2, [b[0], b[1], 0]));
    }
    if (r === "smoke-gen2") for (var y2 = 96; y2 < n - 14; y2 += 11) d.add("blued", q(N(u(y2, y2 + 4.5, l - 2, -l + 2, 1), 1), -11.4, 11.4, 0.4));
  } else {
    top(f);
    d.add(f, q(N(u(9, n, l, -l, 24), 2.2), -11, 11, bodyBevel, 3));
    plate(t === "usgi" ? "steel" : "furniture");
  }
  if (t === "window") for (var k of [[10.8, 11.3], [-11.3, -10.8]]) d.add("brass", q(N(u(26, n - 26, 4, -4, 12), 1.5), k[0], k[1])), d.add("glass", q(N(u(25, n - 25, 5, -5, 12), 2), k[0] + (k[0] > 0 ? 0.4 : -0.3), k[1] + (k[0] > 0 ? 0.3 : -0.4)));
  if (t === "hex") {
    var hx = function (cx, cy) { return Array.from({ length: 6 }, function (_, x) { var v = Math.PI / 3 * x + Math.PI / 6; return [cx + Math.cos(v) * 4.2, cy + Math.sin(v) * 4.2]; }); }, hs = [];
    for (var hm = 26, hb = 0; hm < n - 16; hm += 7.6, hb++) for (var hS of hb % 2 ? [-18, -4, 10] : [-11, 3, 17]) { var hp = c(hm, hS), kk = N(hx(hp[0], hp[1]), 0.6); hs.push(q(kk, 10.6, 11.6, 0.3, 1), q(kk, -11.6, -10.6, 0.3, 1)); }
    d.add("furniture", bt(hs));
  }
  if (t === "pmag" || t === "window") {
    // lower-side texture: a raised lattice framing recessed panels (a wide and a narrow column), as on the Gen M3
    var m0 = Math.max(34, n * 0.46), m1 = n - 7, rows = Math.max(1, Math.round((m1 - m0) / 21)), rh = (m1 - m0) / rows, pads = [];
    var tA = -l + 2.2, tB = l - 2.2, tS = tA + (tB - tA) * 0.58, rw = 1.25;
    var bar = function (mA, mB, t0, t1) { var sh = N(u(mA, mB, t1, t0, 3), 0.5); pads.push(q(sh, 10.5, 11.7, 0.35, 1), q(sh, -11.7, -10.5, 0.35, 1)); };
    for (var ri = 0; ri <= rows; ri++) { var mm = m0 + ri * rh; bar(mm - rw, mm + rw, tA - rw, tB + rw); }
    if (t !== "window") bar(m0, m1, tS - rw, tS + rw);
    bar(m0, m1, tA - rw, tA + rw); bar(m0, m1, tB - rw, tB + rw);
    // ribs across the front and back spines
    for (var rm = m0 - 6; rm < m1; rm += 3.4) {
      pads.push(q(N(u(rm, rm + 1.5, l + 0.55, l - 1, 1), 0.4), -7, 7, 0.3, 1));
      pads.push(q(N(u(rm, rm + 1.5, -l + 1, -l - 0.55, 1), 0.4), -7, 7, 0.3, 1));
    }
    d.add(f, bt(pads));
  } else if (t === "usgi") {
    for (var kq of [[9, 12.2], [-12.2, -9]]) d.add(f, q(N(u(72, n - 8, kq[0] > 0 ? 13 : -9, kq[0] > 0 ? 9 : -13, 16), 1.5), -11.7, 11.7, 0.6, 2));
  }
  var cx = a + 28;
  d.add("brass", fe([[cx - 53, 0], [cx - 53, 4.8], [cx - 19, 4.55], [cx - 14.5, 3.25], [cx - 9, 3.2], [cx - 9, 0]], -20.6, 2.6, 18));
  d.add("copper", fe([[cx - 9.2, 0], [cx - 9.2, 2.85], [cx - 4, 2.7], [cx - 0.5, 1.7], [cx + 1.6, 0.5], [cx + 1.9, 0]], -20.6, 2.6, 18));
  return d.build();
}

// ---------- shared kit helpers for machined/forged parts
// rounded rectangle ring in the xz plane at height y (for lofts); nc points per corner
function gsxRRing(x0, x1, z0, z1, r, y, nc) {
  var pts = [], cs = [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 90], [x0 + r, z0 + r, 180], [x1 - r, z0 + r, 270]];
  for (var k = 0; k < 4; k++) for (var j = 0; j <= nc; j++) {
    var a = (cs[k][2] + 90 * j / nc) * Math.PI / 180;
    pts.push([cs[k][0] + r * Math.cos(a), y, cs[k][1] + r * Math.sin(a)]);
  }
  return pts;
}
// profile point list -> rounded-corner shape with optional circular holes [[x,y,r],...]
function gsxProf(pts, r, holes) { var s = N(pts, r); (holes || []).forEach(function (h) { s.holes.push(jt(h[0], h[1], h[2])); }); return s; }

// ---------- AR-15 lower receiver: forged look. One solid fire-control section with a machined pocket, a magwell
// that stands proud of it and flares at the bottom, a raised fence round the magazine catch, a bolt-catch boss,
// trigger-guard ears with pin holes and the receiver-extension tower; pin positions are unchanged.
function gsxArLower() {
  var body = q(gsxProf([[-60, -19.5, 0], [-60, -46, 1], [-124, -46, 2], [-131, -62, 2], [-152, -55, 2.5], [-160, -40, 3], [-196, -36, 8], [-214, -22, 4], [-214, -14.8, 0], [-198.2, -14.8, 0], [-198.2, -19.5, 0]], 0,
    [[-181, -26, 3.3], [-141, -32, 4.9], [-100, -36, 2.1], [-79, -31, 2.1]]), -11.2, 11.2, 1.1, 3);
  // fire-control pocket, trigger slot and the rear takedown-lug pocket
  body = Qe(body, bt([X(-152, -66, -43.5, -15, -8.3, 8.3), X(-113, -86, -52, -40, -3.7, 3.7), X(-193, -171, -31, -15, -6.6, 6.6)]));
  // magwell: two side walls (pivot-pin hole through the front lugs), a front wall and a rear wall
  var wallP = [[-62.5, -19.5, 0], [2, -19.5, 1], [6, -23, 2], [6, -32, 2], [4.6, -84, 1.5], [-62.5, -73.4, 1.5]];
  var well = [q(gsxProf(wallP, 0, [[-14, -26, 3.3]]), 11.3, 13.9, 1.2, 3), q(gsxProf(wallP, 0, [[-14, -26, 3.3]]), -13.9, -11.3, 1.2, 3),
    q(N([[2.5, -19.94], [6, -23], [6, -32], [4.6, -84], [2.5, -83.7]], 1), -11.8, 11.8),
    q(N([[-62.5, -19.5], [-58.5, -19.5], [-58.5, -74.05], [-62.5, -73.4]]), -11.8, 11.8)];
  // flared mouth: a loft from the wall line out to a rounded lip, following the slope of the magwell floor
  var R = function (x0, x1, z0, z1, r, y) { return gsxRRing(x0, x1, z0, z1, r, y, 4); };
  var lipRings = [
    R(-62.6, 4.9, -13.9, 13.9, 1.6, 9.5), R(-63.3, 5.9, -14.7, 14.7, 2.2, 3.2), R(-63.6, 6.4, -15.15, 15.15, 2.5, 1.1),
    R(-63.2, 6.0, -14.8, 14.8, 2.2, -0.15), R(-58.2, 2.3, -11.0, 11.0, 1.2, -0.15), R(-58.5, 2.6, -11.3, 11.3, 1.2, 0.9), R(-58.5, 2.6, -11.3, 11.3, 1.2, 9.5)
  ];
  var lip = fa(lipRings, { closed: true, caps: false });
  var slope = Math.atan2(-10.5, 66.5) * 180 / Math.PI;
  lip = Ut(Rt(lip, 0, -73.4, 0), slope, [-62, -73.4, 0]);
  // raised fence round the magazine catch (right side) and the bolt-catch boss (left side)
  var fence = q(gsxProf([[-73, -50.5], [-52.5, -50.5], [-52.5, -29.5], [-73, -29.5]], 4.2, null), 11.5, 15.1, 0.9, 2);
  fence = Qe(fence, X(-69.2, -56.3, -46.8, -33.2, 10, 16));
  var boss = bt([de(3.6, -41, -20.5, -66.5, -12.4, 20), z(-75, -60, -40, -20.5, -13.8, -10.6, 1.4)]);
  // trigger-guard ears: rounded lugs with pin holes, a pair at the magwell and a pair at the grip
  var ear = function (xc, yTop, yPin, side) {
    var p = gsxProf([[xc - 5, yTop], [xc + 5, yTop], [xc + 4.4, yPin - 1], [xc + 2.6, yPin - 3.6], [xc - 2.6, yPin - 3.6], [xc - 4.4, yPin - 1]], 1.4, [[xc, yPin, 1.55]]);
    return side > 0 ? q(p, 5.8, 9.6, 0.6, 2) : q(p, -9.6, -5.8, 0.6, 2);
  };
  var ears = [ear(-62, -69, -73.2, 1), ear(-62, -69, -73.2, -1), ear(-125, -60, -67, 1), ear(-125, -60, -67, -1)];
  var tower = it(17.2, 14.6, -214, -198.2, 0, 0, 48);
  var towerFlange = q(gsxProf([[-214, -14.8], [-198.2, -14.8], [-198.2, -22], [-206, -26], [-214, -22]], 1.5, null), -15.2, 15.2, 1.2, 2);
  return new U().add("receiver", body, ...well, lip, fence, boss, ...ears, tower, towerFlange)
    .add("steelBright", Q(1.4, -11.85, -11.2, -113, -32, 12), q(N([[-143.6, -21.6], [-138.4, -21.6], [-141, -25.6]]), -11.85, -11.2))
    .build();
}

// ---------- Magpul AFG-2 style angled fore grip: a sculpted palm ramp, fully rounded edges, wider where the palm
// sits, finger ridges moulded across the ramp and the rail clamp with its two cross bolts.
function gsxAfg() {
  var prof = [[68, -6, 1.5], [70, 2, 3], [66.5, 11, 4], [56, 13.4, 5], [45, 10.6, 8], [20, 20.4, 12], [-25, 38, 12], [-46, 45.6, 9], [-58, 43.4, 9], [-66, 30, 8], [-69, 6, 3], [-68, -6, 1.5]];
  var S = gsxShape(prof, 5, 0.3);
  var wf = function (x, y) { return 12.5 + 4.6 * gsxSm((y - 2) / 34) + 0.6 * gsxSm((-x - 20) / 40); };
  var rf = function (x, y) { return Math.min(wf(x, y) * 0.8, 3 + 8 * gsxSm((y - 6) / 26)); };
  var body = GSXS.extrude(S, wf, rf);
  // ridges across the ramp: shallow grooves along the line from (45,10.6) to (-25,38)
  var ux = -70, uy = 27.4, L = Math.sqrt(ux * ux + uy * uy); ux /= L; uy /= L;
  var g = function (x, y, z) {
    var d = body.f(x, y, z);
    if (d > 2) return d;
    var t = ((x - 45) * ux + (y - 10.6) * uy) / L, off = (x - 45) * uy - (y - 10.6) * ux;
    if (t < 0.1 || t > 0.95 || off < -4) return d;
    var k = Math.cos((t - 0.14) / 0.095 * Math.PI * 2);
    return d + 0.45 * gsxSm((k - 0.55) / 0.45) * gsxSm((off + 4) / 3);
  };
  var P = gsxPart().sdf("furniture", { f: g, b: body.b }, 0.75, { lip: 1.3 });
  P.kit("furniture", z(-64, 64, -6.6, -3.6, -17.6, 17.6, 1.2, 2));
  P.kit("steel", Q(2.5, -18.2, 18.2, 52, 3.4, 10), Q(2.5, -18.2, 18.2, -52, 6, 10));
  return { geo: P.out(), span: [-68, 68] };
}

// ---------- AR-15 upper receiver: one seamless shell (no joins along its length), the magwell opening and the
// ejection port machined out of it, the forward-assist housing with a web, brass deflector, hinge bosses and lugs.
function gsxArUpper() {
  var t = mn(0, 0, 16.5, -30, 38, 10), e = mn(0, 0, 16.5, 142, 210, 10), r = [[10.6, 15], [10.6, 21], [-10.6, 21], [-10.6, 15]];
  var n = N([[-13.5, -19.5, 0.8], [13.5, -19.5, 0.8], [13.5, -10], ...t, ...r, ...e, [-13.5, -10]]);
  var a = N([[8.8, 9.6], [8.8, 18.5], [-8.8, 18.5], [-8.8, 9.6], ...mn(0, 0, 13, 132.6, 407.4, 28)]);
  var h = lo.UPPER_LEN;
  var shell = Pe(je(n, a), -h, 0, 0.6, 2);
  shell = Qe(shell, bt([X(-150, -24, -26, -7, -9, 9), q(N([[-126, -9.5], [-54, -9.5], [-54, 5.5], [-126, 5.5]], 1.2), 8, 22)]));
  var fa0 = Rt(Ku(le(7.4, -22, 12, 0, 0, 32), 20), -160, 1.5, 17.5);
  var web = q(N([[-178, -5.5], [-148, -5.5], [-153, -13], [-173, -13]], 2.2), 10.5, 16.8, 1.2, 3);
  var faWeb = q(N([[-180, 9], [-150, 6], [-150, -5], [-180, -5]], 3), 10.5, 15.5, 1.2, 3);
  var defl = Tr(N([[-128, 15], [-128, 24.5], [-134, 25.2], [-148, 15]], 2), -8, 9, 2, 3);
  return new U().add("receiver", shell, Gr(-194, -2, lo.RAIL_TOP, { phase: lo.RAIL_PHASE, neck: 9.2 }), fa0, web, faWeb, defl,
    it(2.9, 1.5, -131, -126.5, -10.4, 17, 16), it(2.9, 1.5, -53.5, -49, -10.4, 17, 16),
    z(-21, -7, -27.5, -18, -5.5, 5.5, 2.5, 3), z(-188, -174, -27.5, -18, -5.5, 5.5, 2.5, 3), it(15.9, 13, -1, 16, 0, 0, 48)).build();
}
