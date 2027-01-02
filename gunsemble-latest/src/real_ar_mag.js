// Gunsemble photoreal pass: AR-15 magazines.
// Measured on the reference photo (see real_ar_rcv.js): a 30-round polymer magazine stands about 175 mm tall with
// its top 6 mm above the lower's deck. The part inside the well is straight; below it the body curves forward
// (about 16 degrees at the base) and, on polymer magazines, is deeper at the back (the stop that keeps it from
// going in too far) and a little wider, along a line that follows the well's sloping mouth. Each body is one
// moulded solid, drawn straight (t across, front positive; v along, 0 at the top, negative downwards) and bent
// along that curve.
function gsxArMagAxis() {
  var a = GSX_AR.magX, i = -13, o = 74, s = 351, cx = a + s, yT = i - o;
  return {
    a: a, i: i, o: o, s: s,
    out: function (t, v) {
      var m = -v; if (m <= o) return [a + t, i - m];
      var w = (m - o) / s, cw = Math.cos(w), sw = Math.sin(w); return [a + s * (1 - cw) + t * cw, yT - s * sw + t * sw];
    },
    inv: function (x, y) {
      if (y >= yT) return [x - a, y - i];
      var dx = cx - x, dy = yT - y; return [s - Math.sqrt(dx * dx + dy * dy), -(o + s * Math.atan2(dy, dx))];
    },
    ang: function (v) { return -v <= o ? 0 : (-v - o) / s; },
    // a solid drawn in (t, v, z), bent into place
    bend: function (L) {
      var b = L.b, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (var k = 0; k <= 32; k++) for (var e = 0; e < 2; e++) {
        var p = this.out(e ? b[3] : b[0], b[1] + (b[4] - b[1]) * k / 32);
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      var f = L.f;
      return {
        f: function (x, y, z) {
          if (y >= yT) return f(x - a, y - i, z);
          var dx = cx - x, dy = yT - y;
          return f(s - Math.sqrt(dx * dx + dy * dy), -(o + s * Math.atan2(dy, dx)), z);
        },
        b: [x0 - 0.6, y0 - 0.6, b[2], x1 + 0.6, y1 + 0.6, b[5]]
      };
    },
    // a strip between two offsets from the centre line, from depth m0 to m1: an outline for the kit's extrusions
    band: function (m0, m1, tA, tB, n) {
      var p = [], k;
      for (k = 0; k <= n; k++) p.push(this.out(tA, -(m0 + (m1 - m0) * k / n)));
      for (k = n; k >= 0; k--) p.push(this.out(tB, -(m0 + (m1 - m0) * k / n)));
      return p;
    },
    // a kit piece drawn about the origin, with x across the magazine, put at (t, v, z)
    put: function (g, t, v, z) {
      var p = this.out(t, v), w = this.ang(v);
      if (w) Ut(g, w * 180 / Math.PI, [0, 0, 0]);
      return Rt(g, p[0], p[1], z || 0);
    }
  };
}
// a 5.56 cartridge about the origin, pointing along +x: [case, bullet]
function gsxCart556(segs) {
  segs = segs || 14;
  return [fe([[-28.7, 0], [-28.7, 4.3], [-28.3, 4.78], [-27.6, 4.78], [-27.4, 4.2], [-26.6, 4.2], [-26, 4.78], [7.8, 4.5], [11.6, 3.22], [16, 3.22], [16, 0]], 0, 0, segs),
    fe([[15.8, 0], [15.8, 2.85], [19.5, 2.82], [23.5, 2.3], [26.6, 1.3], [28.2, 0.55], [28.7, 0]], 0, 0, segs)];
}
// t = style (pmag, window, usgi, lancer, hex; the drum stays as it was), e = rounds, r = the Lancer's tint
function gsxArMag(t, e, r) {
  if (t === "drum") return null;
  r = r || "clear";
  var G = GSXS, M = GSX_AR.mouth, ax = gsxArMagAxis(), a = ax.a, i = ax.i;
  // 2026-12-28: the PMAG 30 Gen M3 (pmag, window) measured on Magpul's own near-side photo (5.69 px/mm from its
  // 66 mm width; Magpul gives 7.5 in overall) and on Springfield's straight side photo of the Hellion with one in it
  // (2.837 px/mm): from the widening under the well to the floor plate's seam it is 103.4 mm, 8.4 mm longer than drawn
  // before, and the plate is about 7.3 mm deep. Its side is a grid of nine shallow pockets (three rows of a narrow
  // front, a wide middle and a narrow back one) above the dotted marking panel; the moulded ribs are on the two
  // spines only. The other styles and capacities keep their measurements.
  var pm3 = (t === "pmag" || t === "window") && (!e || e === 30);
  var n = pm3 ? 177.4 : ({ 10: 91.5, 20: 119, 30: 169, 40: 219 })[e] || 169;
  var usgi = t === "usgi", poly = !usgi, lancer = t === "lancer", hex = t === "hex";
  var hw0 = 11.05, hw1 = poly ? 12 : hw0, tF = 31.3, tR0 = -31.3, tR1 = poly ? -34.7 : tR0;
  // height above the well's mouth, which slopes (the front is higher); negative below it
  var dM = function (tt, v) { return -(a + tt - M[0]) * 0.1562 + (i + v - M[1]) * 0.9877; };
  var S = gsxShape(poly ? [[tR0, 0, 1.2], [tF, 0, 1.2], [tF, -n, 0.8], [tR1, -n, 0.8], [tR1, -75.6, 1.5], [tR0, -72.8, 2.5]]
    : [[tR0, 0, 0.8], [tF, 0, 0.8], [tF, -n, 0.5], [tR0, -n, 0.5]], 0, 0.3);
  // a panel of small dimples near the base for marking the magazine (the long polymer ones)
  var pnl = pm3 ? [-5.3, -(n - 12.4), 22.6, 7.4] : (t === "pmag" || t === "window") && n > 130 ? [-2, -(n - 21), 12.5, 8.5] : null;
  // the Gen M3's side pockets: t from, to; depth below the top from, to (v = -depth)
  var pk = pm3 && t === "pmag" ? [[23, 28], [-12.5, 18.7], [-30.9, -18.2]].reduce(function (o, c) {
    [[82.8, 103.4], [108.3, 128.8], [133.6, 154.1]].forEach(function (r) { o.push([(c[0] + c[1]) / 2, -(r[0] + r[1]) / 2, (c[1] - c[0]) / 2, (r[1] - r[0]) / 2]); });
    return o;
  }, []) : null;
  var win = t === "window" && n > 150 ? [-22.6, -17.4, 86, n - 30] : null;                    // the window: t0, t1, depth from, to
  var cap = function (tt, v, tg, vA, vB) { return Math.hypot(tt - tg, Math.max(0, v - vA, vB - v)) - 1.6; };
  var wf = function (tt, v) {
    var w = hw0 + (hw1 - hw0) * gsxSs(0.2, -1.6, dM(tt, v));
    if (pnl) {
      w -= 0.35 * gsxSs(0.5, -0.5, gsxRRd(tt, v, pnl[0], pnl[1], pnl[2], pnl[3], 1.6));
      if (pk) { var pd = 0; pk.forEach(function (c) { pd = Math.max(pd, gsxSs(0.6, -0.6, gsxRRd(tt, v, c[0], c[1], c[2], c[3], 2))); }); w -= 0.6 * pd; }
      else w -= 0.3 * gsxSs(0.7, -0.7, gsxRRd(tt, v, win ? 2.5 : -1.5, -(n + 58) / 2, win ? 14.5 : 16.5, (n - 126) / 2, 4));   // a long shallow panel above it
    }
    // sheet-metal body: two long stiffening grooves pressed into each side
    if (usgi) w -= 0.7 * gsxSs(0.55, -0.55, Math.min(cap(tt, v, 13, -15, -(n - 9)), cap(tt, v, -9.5, -32, -(n - 9))));
    return w;
  };
  var body = G.extrude(S, wf, poly ? 2.5 : 1.3);
  // the open top with its feed lips, and the notch the catch holds the magazine by
  var cuts = [G.box(tR0 + 2.3, tF - 2.6, -10.5, 3, -(hw0 - 2.2), hw0 - 2.2, 0.9), G.box(-29.5, -19.5, -30.4, -24.8, -(hw0 + 2), -(hw0 - 0.9), 0.3)];
  if (win) cuts.push(G.box(win[0], win[1], -win[3], -win[2], hw1 - 1.5, hw1 + 2, 1.1), G.box(win[0], win[1], -win[3], -win[2], -hw1 - 2, -hw1 + 1.5, 1.1));
  var core = G.blend(0.6, G.sub.apply(null, [body, 0.4].concat(cuts)),
    G.box(tR0 + 3.6, 17, -2.4, 0, hw0 - 5.4, hw0 - 1, 0.8), G.box(tR0 + 3.6, 17, -2.4, 0, -(hw0 - 1), -(hw0 - 5.4), 0.8));
  // moulded ribs across the front and the back, running a little way round onto the sides
  var ribP = lancer ? 3.9 : hex ? 5.4 : 4.6, ribW = ribP * 0.24;
  var fz = tF - (pk ? 2 : hex ? 6.5 : lancer ? 8 : 11), rz = tR1 + (pk ? 2 : hex ? 5.5 : 8), cb = core.b;
  var ribTop = hex || lancer ? [6, 6] : [13, 19];                                             // how far below the mouth the ribs start, front and back
  var loc = poly ? {
    f: function (tt, v, z) {
      var d = core.f(tt, v, z);
      if (d > 2.5 || d < -3) return d;
      var q = ((v % ribP) + ribP) % ribP - ribP / 2;
      // full height round the spines, each rib ending on the side in a clean rounded end (they used to fade out over
      // a few millimetres, a wedge too thin for the mesh: the ends came out as ragged teeth)
      var endF = Math.min(fz + 1.5 - tt, tt - (rz - 1));
      if (endF > 2.5) return d;
      var zone = Math.max(dM(tt, v) + (tt > 0 ? ribTop[0] : ribTop[1]), -(n - 5.5) - v);
      return G.smin(d, Math.max(d - 0.8, G.smax(G.smax(Math.abs(q) - ribW, endF, 0.8), zone, 0.9)), 0.45);
    },
    b: [cb[0] - 1, cb[1], cb[2] - 1, cb[3] + 1, cb[4], cb[5] + 1]
  } : core;
  // textures on the sides: the marking panel's dimples, honeycomb pockets, checkered panels
  var wMid = ax.ang(-(n + 76) / 2);
  var tex = poly ? function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.75) return null;
    var q = ax.inv(x, y), tt = q[0], v = q[1];
    if (pnl) return gsxRRd(tt, v, pnl[0], pnl[1], pnl[2], pnl[3], 1.6) < -1 ? [4, ax.ang(pnl[1]), 2.6] : null;
    if (hex) return dM(tt, v) < -6 && v > -(n - 6) && tt > rz + 2 && tt < fz - 2 ? [5, wMid, 8.2] : null;
    if (lancer) return dM(tt, v) < -24 && v > -(n - 8) && tt > rz + 2.5 && tt < fz - 2.5 && Math.abs(tt + 1.5) > 2 ? [2, wMid, 2.1] : null;
    return null;
  } : null;
  var P = gsxPart(), W = ax.bend(loc), opt = { tex: tex, lip: 1.15 };
  // the Lancer has a steel top on a clear or smoke-tinted body
  if (lancer) P.split("steel", r === "clear" ? "glass" : "smokePolymer", W, 0.62, opt, function (x, y) { return i - 31 - y; });
  else P.sdf(usgi ? "black" : "furniture", W, 0.62, opt);
  // floor plate: a little larger than the body all round, with a toe at the front on the polymer ones
  var fpF = pm3 ? 7 : 5.5, fpR = pm3 ? 7.4 : 5.5;
  var pl = poly ? gsxShape([[tR1 - 1.3, -n + 0.9, 1.2], [tF + 1.5, -n + 0.9, 0.9], [tF + 4.4, -n - 1.7, 1.3], [tF + 3, -n - fpF, 2], [tR1 - 1.6, -n - fpR, 2.2]], 0, 0.25)
    : gsxShape([[tR0 - 0.95, -n + 3.4, 0.5], [tF + 0.95, -n + 3.4, 0.5], [tF + 0.95, -n - 1.5, 0.9], [tR0 - 0.95, -n - 1.5, 0.9]], 0, 0.25);
  P.sdf(lancer ? "polymer" : usgi ? "steel" : "furniture", ax.bend(G.extrude(pl, poly ? hw1 + 0.9 : hw0 + 0.95, poly ? 1.7 : 0.8)), 0.62, { lip: 1.15 });
  // cartridges: the top one under the feed lips, the whole stack where the body is clear, then the follower
  var rounds = lancer ? Math.min(e || 30, Math.floor((n - 14) / 5.15)) : 1, br = [], cu = [];
  for (var k = 0; k < rounds; k++) {
    var c = gsxCart556(k ? 10 : 16), zz = (k % 2 ? -1 : 1) * (k ? 3.7 : 2.6);
    br.push(ax.put(c[0], -1.4, -(1.6 + k * 5.15), zz)); cu.push(ax.put(c[1], -1.4, -(1.6 + k * 5.15), zz));
  }
  var mf = 1.6 + (rounds - 1) * 5.15 + 6.5;
  P.kit("brass", bt(br)).kit("copper", bt(cu))
    .kit("polymer", ax.put(z(tR0 + 3.4, tF - 3.6, -1.5, 1.5, -8.5, 8.5, 0.8), 0, -mf, 0), ax.put(z(tR0 + 3.4, tF - 3.6, 1.1, 2.5, 0.6, 8.5, 0.5), 0, -mf, 0));
  if (win) {
    // through the window: the sides of the cartridges, behind a clear strip set into the slot
    var wb = [], gl = N(ax.band(win[2] - 0.4, win[3] + 0.4, win[0] - 0.4, win[1] + 0.4, 12), 1.2);
    for (var m3 = win[2] + 3; m3 < win[3] - 2; m3 += 5.15) for (var sd = -1; sd <= 1; sd += 2) wb.push(ax.put(le(4.7, -3.4, 3.4, 0, 0, 10), (win[0] + win[1]) / 2, -m3, sd * (hw1 - 5.75)));
    P.kit("brass", bt(wb)).kit("glass", q(gl, hw1 - 0.75, hw1 - 0.45), q(gl, -hw1 + 0.45, -hw1 + 0.75));
  }
  return P.out();
}
