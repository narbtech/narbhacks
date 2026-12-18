// Gunsemble realism pass (2026-12-06), striker pistol: one moulded polymer frame traced against a Glock 17
// side view (short beavertail, concave web, squared trigger guard, grip bottom cut level with the bore the way
// the real frames are), with the open magwell, the front-strap cut-out and the magazine-catch dish. The grip
// still follows the app's own grip functions (length, finger humps, competition flare, slimline width), so
// every option keeps working. Magazines, base pads and magwells are sheared to sit on the new level bottom.
var GSX_GK = 0.31; // grip bottom: t_b(e) = E + GSX_GK * (e - 25), about 2 degrees nose-down from level
function gsxTb(E, e) { return E + GSX_GK * (e - 25); }
function gsxGT(x, y) { return -(x - dT[0]) * _5 - (y - dT[1]) * D5; }
function gsxGE(x, y) { return -(x - dT[0]) * D5 + (y - dT[1]) * _5; }
// grip-space ellipsoid (t along the grip, e front to back, z across)
function gsxGripEll(tc, ec, zc, rt, re, rz) {
  var p = Mr(tc, ec), R = Math.max(rt, re);
  return {
    f: function (x, y, z) {
      var a = (gsxGT(x, y) - tc) / rt, b = (gsxGE(x, y) - ec) / re, c = (z - zc) / rz;
      var k0 = Math.sqrt(a * a + b * b + c * c), a1 = a / rt, b1 = b / re, c1 = c / rz, k1 = Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1) || 1e-9;
      return k0 * (k0 - 1) / k1;
    },
    b: [p[0] - R, p[1] - R, zc - rz, p[0] + R, p[1] + R, zc + rz]
  };
}
function gsxPistolFrame(t) {
  t = t || {};
  var E = t.end ?? ff, dL = t.dL ?? 0, rail = t.rail ?? "full", slim = !!t.slim, fingers = !!t.fingers, comp = !!t.comp;
  var o = slim ? 13.25 * GH : 13.25, c = OMe, l = 168 + dL, ext = comp ? 6 : 0;
  var EF = gsxTb(E, 0), EB = gsxTb(E, 50);
  var cfgF = { E: EF, slim: slim, fingers: false, comp: comp }, cfgB = { E: EB, slim: slim, fingers: false, comp: comp };
  var hump = function (tt) {
    var r = 0;
    if (fingers) [35, 54].forEach(function (n) { if (n < EF - 10) r -= 3.2 * Math.exp(-(((tt - n) / 4.6) * ((tt - n) / 4.6))); });
    return r;
  };
  var front = function (tt) { return Ene(cfgF, tt) + hump(tt); };
  var back = function (tt) { return Ine(cfgB, tt); };
  var xt = comp ? -10.5 : -5.2;
  // ---- side profile, world coordinates
  var pts = [], P = function (q, r) { pts.push(r ? [q[0], q[1], r] : [q[0], q[1]]); };
  P([l, c + 0.38], 0.9);
  P([0.6, c + 0.38], 0.4);
  P([-0.4, c]);
  P([xt + 1.6, c - 0.9], 2.6);
  P([xt, c - 4.2], 2.4);
  var A = [xt + 3.6, c - 6.6], B = Mr(13, back(13));
  P(A);
  var a1 = [A[0] + 6.5, A[1] - 1.4], b1 = [B[0] + 7.5 * _5, B[1] + 7.5 * D5];
  for (var k = 1; k < 12; k++) {
    var s = k / 12, u = 1 - s;
    P([u * u * u * A[0] + 3 * u * u * s * a1[0] + 3 * u * s * s * b1[0] + s * s * s * B[0], u * u * u * A[1] + 3 * u * u * s * a1[1] + 3 * u * s * s * b1[1] + s * s * s * B[1]]);
  }
  var tB = gsxTb(E, back(EB)) + ext, tF = gsxTb(E, front(EF)) + ext;
  for (var tt = 13; tt < tB - 3; tt += 2) P(Mr(tt, back(tt)));
  P(Mr(tB, back(tB)), comp ? 3 : 5);
  P(Mr(tF, front(tF)), comp ? 2 : 2.6);
  for (var t2 = tF - 2; t2 > 0; t2 -= 1.5) P(Mr(t2, front(t2)));
  P(Mr(0, front(0)));
  P([67.8, -31.4], 2.2);
  P([113, -30.5], 2);
  P([118.5, -22.6], 1.6);
  P([l, -22.6], 1.8);
  var S = gsxShape(pts, 0, 0.3);
  // ---- width and edge rounding
  var cfgW = { E: E, slim: slim, fingers: false, comp: comp };
  var frac = function (tt, ee) { var f0 = front(tt), b0 = back(Math.max(tt, 13)); return Math.min(1, Math.max(0, (ee - f0) / Math.max(1, b0 - f0))); };
  var wf = function (x, y) {
    var tt = gsxGT(x, y), ee = gsxGE(x, y), g = gsxSm((tt + 2) / 12);
    var wTop = o;
    if (x < 4) wTop = o - (slim ? 1.1 : 1.7) * gsxSm((4 - x) / (4 - xt));
    if (g <= 0) return wTop;
    var tc = Math.max(-9, tt);
    cfgW.E = gsxTb(E, ee);
    var wg = Rpt(cfgW, tc) * Ept(cfgW, frac(tc, ee));
    return wTop + (wg - wTop) * g;
  };
  var rf = function (x, y) {
    var tt = gsxGT(x, y), ee = gsxGE(x, y), g = gsxSm((tt - 3) / 10);
    var rTop = y > c - 2.2 ? 0.7 : 2.3;
    if (x < 8) rTop = Math.max(rTop, 3.4 * gsxSm((8 - x) / 6));
    if (g <= 0) return rTop;
    var rg = 5.6 + 3.6 * gsxSm(frac(tt, ee));
    if (tt > gsxTb(E, ee) + ext - 6) rg = Math.min(rg, 4.2);
    return rTop + (rg - rTop) * g;
  };
  var body = GSXS.extrude(S, wf, rf);
  // ---- squared trigger guard, moulded in
  var gw = slim ? 5.7 : 6.4;
  var outer = GSXS.fillet([[106, -24, 0], [110.6, -28.6, 1.5], [110.6, -58.4, 2.6], [103, -61.3, 0], [76, -61.4, 0], [66.4, -60.2, 3], [60.6, -56.2, 0], [58.1, -50, 0], [58.4, -43.5, 0], [64, -35, 0], [80, -27.5, 0]]);
  var inner = GSXS.fillet([[104.6, -29.4, 0], [104.6, -53.6, 3.8], [101.2, -56.3, 0], [76, -56.4, 0], [69.4, -55.6, 3], [65.4, -52.6, 0], [63.6, -47.5, 0], [64.2, -40, 0], [70, -29.4, 0]]);
  var guard = GSXS.extrude(GSXS.shape([outer, inner], 0.3), gw, 2.5);
  var frame = GSXS.blend(1.6, body, guard);
  // ---- cuts: magwell, front-strap cut-out, magazine-catch dish, open top
  var hzM = slim ? 8.3 : 11.7;
  var cav = {
    f: function (x, y, z) {
      var tt = gsxGT(x, y), ee = gsxGE(x, y), ts = tt - GSX_GK * (ee - 25) - ext;
      var fl = gsxSm((ts - (E - 5)) / 5), flc = comp ? gsxSm((ts - E + 1) / 6) : 0;
      var e0 = 8.6 - 1.6 * fl - 5 * flc, e1 = 41.4 + 1.6 * fl + 5 * flc, hz = hzM + 1.3 * fl + 2.6 * flc;
      var dt = Math.max((E - 16) - ts, ts - (E + ext + 20)), de = Math.max(e0 - ee, ee - e1), dz = Math.abs(z) - hz;
      var ox = Math.max(dt, 0), oy = Math.max(de, 0), oz = Math.max(dz, 0);
      return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(dt, de, dz), 0);
    },
    b: (function () {
      var q = [Mr(E - 40, 4), Mr(E - 40, 46), Mr(E + 30, 4), Mr(E + 30, 46)], xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; });
      return [Math.min.apply(null, xs), Math.min.apply(null, ys), -hzM - 5, Math.max.apply(null, xs), Math.max.apply(null, ys), hzM + 5];
    })()
  };
  var cuts = [cav];
  if (!fingers && !comp && !slim) cuts.push(gsxGripEll(tF + 1.2, front(tF) + 1.5, 0, 5.2, 8.5, 6.6));
  var mc = Mr(Tne, BMe), wz = wf(mc[0], mc[1]);
  cuts.push(GSXS.ellipsoid(mc[0], mc[1], -(wz + 5.2 - 1.3), 9.5, 9.5, 5.2));
  // textured grip panel (sides, front and back strap): a smooth band below the beavertail and above the bottom
  var panel = function (x, y, z) {
    var tt = gsxGT(x, y), ee = gsxGE(x, y);
    return Math.max(16 + (50 - ee) * 0.2 - tt, tt - (gsxTb(E, ee) + ext - 3.2), (front(tt) - 2.5) - ee);
  };
  var base = frame, raised = {
    f: function (x, y, z) { var d = base.f(x, y, z); if (d > 1.5 || d < -1.5) return d; return d - 0.16 * gsxSm(-panel(x, y, z) / 1.4 + 0.5); },
    b: base.b
  };
  frame = GSXS.sub(raised, 0.7, ...cuts);
  var part = gsxPart().split("frameTex", "frame", frame, 0.75, { lip: 1.3 }, panel);
  part.kit("frame", I2(z(121, 143, -21.4, -16.8, o - 0.35, o + 0.55, 0.5)));
  var w = Cne(dL, rail);
  if (w) part.kit("frame", _pt(w[0], w[1], rail === "short" ? 2 : 5));
  return part.out();
}
// ---- magazines, base pads and magwells: shear everything below the grip so it sits on the level bottom
function gsxGripShear(list, lift) {
  if (!Array.isArray(list)) return null;
  var T0 = 38, T1 = 56;
  return list.map(function (it) {
    var lf = lift && lift[it.mat];
    var g = it.geo.clone(), P = g.attributes.position, Nn = g.attributes.normal, n = P.count;
    for (var i = 0; i < n; i++) {
      var x = P.getX(i), y = P.getY(i), tt = gsxGT(x, y), ee = gsxGE(x, y);
      var q = (tt - T0) / (T1 - T0);
      if (q <= 0) continue;
      var sv = q >= 1 ? 1 : q * q * (3 - 2 * q), ds = q >= 1 ? 0 : 6 * q * (1 - q) / (T1 - T0);
      var up = lf ? lf.up * (1 - Math.min(1, Math.max(0, (tt - lf.t0) / (lf.t1 - lf.t0)))) : 0;
      var sh = GSX_GK * (ee - 25), t2 = tt + sh * sv - up, p = Mr(t2, ee);
      P.setXY(i, p[0], p[1]);
      if (Nn) {
        var nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i);
        var nt = -_5 * nx - D5 * ny, ne = -D5 * nx + _5 * ny, det = 1 + sh * ds;
        var mt = nt / det, me = (-GSX_GK * sv * nt + det * ne) / det;
        var wx = -_5 * mt - D5 * me, wy = -D5 * mt + _5 * me, L = Math.sqrt(wx * wx + wy * wy + nz * nz) || 1;
        Nn.setXYZ(i, wx / L, wy / L, nz / L);
      }
    }
    P.needsUpdate = true; if (Nn) Nn.needsUpdate = true;
    if (!g.index) bht(g);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}
// the +2 sleeve on a long magazine closes up to the frame instead of hanging 1.6 mm below it
function gsxPistolMag(o, t) {
  var e = t.end, r = t.grip ?? ff, m = e - r <= 20 ? e - 0.6 : r + 16;
  return gsxGripShear(o, { frame: { up: 1.1, t0: r + 0.6, t1: m } });
}
function gsxPistolBottom(o) { return gsxGripShear(o); }
