// Gunsemble photoreal pass, striker pistol: the frame, moulded in one piece and laid out to a real pistol (layout
// table GSX_PS and the reference in real_pistol_slide.js). Its side outline is traced from the photograph: short
// beavertail over a deep web, the swell low on the back strap, a straight front strap raked 21 degrees with the
// lip of the magazine well flaring at its foot, the big squared trigger guard with its undercut, and the dust
// cover with the accessory rail moulded into it. The grip's bottom is cut level with the bore, as on the real
// frames. Grip length, finger humps, competition flare, slimline width and the rail options work as before.
// Magazines, base pads and magwells are sheared to sit on the level bottom.
function gsxGk() { return _5 / D5; }   // a level line in grip coordinates: t rises by this much per mm of e
function gsxGT(x, y) { return -(x - dT[0]) * _5 - (y - dT[1]) * D5; }
function gsxGE(x, y) { return -(x - dT[0]) * D5 + (y - dT[1]) * _5; }
function gsxPistolFrame(t) {
  t = t || {};
  // S&W's own frame on an M&P M2.0 (real_pistol_mp.js); the platform's if it fails
  if (/^mp/.test(t.gk || "") && typeof gsxMpFrame === "function") { var mpf = gsxMpTry("frame", function () { return gsxMpFrame(t); }); if (mpf) return mpf; }
  // S&W's own frame on a Shield Plus (real_pistol_shield.js)
  if (/^sp/.test(t.gk || "") && typeof gsxSpFrame === "function") { var spf = gsxSpTry("frame", function () { return gsxSpFrame(t); }); if (spf) return spf; }
  // S&W's own frame on a Shield EZ (real_pistol_ez_frame.js)
  if (/^ez/.test(t.gk || "") && typeof gsxEzFrame === "function") { var ezf = gsxEzTry("frame", function () { return gsxEzFrame(t); }); if (ezf) return ezf; }
  // S&W's own frame on an SD VE (real_pistol_sd_frame.js)
  if (/^sd/.test(t.gk || "") && typeof gsxSdFrame === "function") { var sdf = gsxSdTry("frame", function () { return gsxSdFrame(t); }); if (sdf) return sdf; }
  // S&W's own frame on a Bodyguard 2.0 (real_pistol_bg_frame.js)
  if (/^bg/.test(t.gk || "") && typeof gsxBgFrame === "function") { var bgf = gsxBgTry("frame", function () { return gsxBgFrame(t); }); if (bgf) return bgf; }
  // S&W's own frame on a Bodyguard 380 (real_pistol_bo_frame.js)
  if (/^bo/.test(t.gk || "") && typeof gsxBoFrame === "function") { var bof = gsxBgTry("bo frame", function () { return gsxBoFrame(t); }); if (bof) return bof; }
  // S&W's own frame on a CSX (real_pistol_csx_frame.js)
  if (/^csx/.test(t.gk || "") && typeof gsxCsxFrame === "function") { var csf = gsxBgTry("csx frame", function () { return gsxCsxFrame(t); }); if (csf) return csf; }
  var P = GSX_PS, E = t.end ?? ff, dL = t.dL ?? 0, rail = t.rail ?? "full", slim = !!t.slim, fingers = !!t.fingers, comp = !!t.comp;
  var L = Ds.SLIDE_LEN + dL, F = L + P.fFront, c = P.fTop, K = gsxGk(), ext = comp ? 6 : 0;
  // a GLOCK's own frame (real_pistol_glock.js): t.gk "gk3/", "gk4/" or "gk5/" from the catalog gun's generation
  var gk = /^gk/.test(t.gk || "") ? parseInt(String(t.gk).slice(2), 10) || 0 : 0, GK = typeof GSX_GK !== "undefined" ? GSX_GK : null;
  if (!GK) gk = 0;
  var sx = slim ? GH : 1, sg = slim ? 0.84 : 1;
  var hwD = P.fwD * sx, hwB = P.fwB * sx, db = rail === "none" ? -23.8 : P.dcBot;
  var tb = function (e) { return E + K * (e - 25) + ext; };          // the bottom, level with the bore
  var yBot = Mr(tb(25), 25)[1];
  // ---- the straps, in grip coordinates (t down the grip, e back from the front strap)
  var tHB = tb(51) - 7.1, t0 = Math.max(24, tHB - 58);
  var hump = gsxTab([[0, 0], [0.15, 0.17], [0.22, 0.37], [0.385, 0.65], [0.52, 0.87], [0.68, 1], [0.8, 1], [0.93, 0.72], [1, 0.42]]);
  var web = gsxTab([[11, 51.5], [14, 50.5], [18, 49.85], [22, 49.4], [26, 49.2]]);
  var back = function (tt) {
    var e = web(tt);
    if (tt > t0) e += 4.75 * hump((tt - t0) / (tHB - t0));
    if (comp && tt > tHB - 9) e += 4.6 * gsxSm((tt - tHB + 9) / 9);
    return e;
  };
  var tF = tb(-2), fEnd = tF - 15.2;
  var front = function (tt) {
    var e = 0.2;
    // finger grooves: GLOCK's Gen3 and Gen4 humps where the G19 (Gen3) photograph has them
    var fp = gk ? GK.fingers : [33, 53], fw = gk ? GK.fingerW : 4.4, fh = gk ? GK.fingerH : 3.0;
    if (fingers) fp.forEach(function (n) { if (n < fEnd - 6) e -= fh * Math.exp(-(((tt - n) / fw) * ((tt - n) / fw))); });
    if (tt > fEnd) e -= (comp ? 5.6 : 2.9) * gsxSm((tt - fEnd) / 12.5);
    return e;
  };
  // ---- side outline, traced from the photograph (world mm)
  var o = [], W = function (x, y, f) { o.push(f ? [x, y, f] : [x, y]); }, G = function (tt, ee, f) { var q = Mr(tt, ee); W(q[0], q[1], f); };
  var xt = comp ? 5 : 0, tg = function (x) { return x < 3 ? x - xt * gsxSm((3 - x) / 6) : x; };
  W(F, c, "cs");
  [[0.6, -11.7], [-0.5, -12.1], [-2.1, -13.2], [-3.0, -16.1], [-3.0, -17.4], [-2.7, -18.3], [-1.7, -19.3], [2.5, -19.6], [4.9, -20.3], [8.0, -22.0], [10.3, -24.0], [12.2, -26.4], [13.5, -29.0], [14.4, -33.5], [14.2, -36.6]]
    .forEach(function (q) { W(tg(q[0]), q[1]); });
  var tt;
  for (tt = 18; tt < tHB - 3; tt += 4) G(tt, back(tt));
  G(tHB, back(tHB));
  // heel, level bottom, toe
  G(tb(48.5) - 5.0, 48.5 + (comp ? 4.2 : 0)); G(tb(43.8) - 2.2, 43.8 + (comp ? 3 : 0)); G(tb(40.4), 40.4 + (comp ? 2 : 0), "s");
  var fl = comp ? 2.7 : 0;
  G(tb(-1.6 - fl), -1.6 - fl); G(tb(-2.4 - fl) - 0.5, -2.4 - fl); G(tb(-2.7 - fl) - 2.0, -2.7 - fl);
  if (fingers || comp) { for (tt = tF - 6; tt > 21; tt -= 2.5) G(tt, front(tt)); }
  else { G(tb(-0.6) - 9.4, -0.6); G(fEnd, 0.2, "s"); }
  G(20.4, 0.2);
  // undercut behind the trigger guard, the rear and top of the guard's opening, dust cover
  W(59.4, -59.7); W(61.2, -56.2); W(63.1, -54.4); W(66.0, -53.1); W(69.0, -51.2); W(70.5, -48.7); W(69.7, -45.8);
  W(68.8, -43.1); W(68.6, -40.7); W(69.0, -38.3); W(69.8, -36.3);
  // a GLOCK's side walls come down behind the trigger to the trigger safety's rear arm and round the shoe's back
  // (Glock's photos show no light there); the slot below lets the trigger and the arm move behind them
  if (gk) { W(70.8, -36.7, "s"); W(76.6, -38.65); W(77.85, -38.4, "c"); W(77.85, -35.4, "s"); W(77.6, -32.7, "s"); }
  else W(70.7, -35.8, "s");
  W(85.6, -29.1); W(95.5, -28.0); W(101.0, -27.5, "s");
  W(121.7, -27.5); W(123.5, -27.1);
  if (rail === "none") { W(127, -25.3); W(131, -24.1); W(135, db, "s"); W(F - 3.0, db); W(F - 1.2, db + 1.6); W(F - 0.4, db + 3.6); }
  else { W(128.5, db, "s"); W(F - 3.6, db); W(F - 3.1, db + 0.8); W(F - 2.4, db + 3.0); W(F - 1.3, db + 4.0); W(F - 0.5, db + 6.0); }
  W(F, -15, "s");
  var S = GSXS.shape(gsxCurve(o, true, 0.5), 0.3);
  // ---- width and edge rounding
  var frac = function (tt, ee) { var f0 = front(tt), b0 = back(Math.max(tt, 11)); return Math.min(1, Math.max(0, (ee - f0) / Math.max(1, b0 - f0))); };
  var gW = function (f) { return (f < 0.58 ? 12.9 + 2.1 * Math.sin(Math.PI / 2 * f / 0.58) : 13.5 + 1.5 * Math.cos(Math.PI / 2 * (f - 0.58) / 0.42)) * sg; };
  var wf = function (x, y) {
    var wU = hwB - (hwB - hwD) * gsxSs(-0.7, 0.7, x - 129.2 - Math.max(0, y + 15) * 1.333);     // the dust cover is a step narrower
    if (x < 6) wU -= (slim ? 1.2 : 1.9) * gsxSm((6 - x) / 9);
    var tt = gsxGT(x, y), g = gsxSm((tt - 1) / 13);
    if (g <= 0) return wU;
    var ee = gsxGE(x, y), wg = gW(frac(tt, ee));
    if (comp) wg += 3.0 * gsxSm((tt - (tb(ee) - 9)) / 9);
    return wU + (wg - wU) * g;
  };
  var rf = function (x, y) {
    var rLow = 4.2 + ((rail === "none" ? 3.2 : 0.9) - 4.2) * gsxSs(121, 128, x);
    var rU = 0.7 + (rLow - 0.7) * gsxSs(c - 2.5, c - 7, y);
    if (x < 8) rU = Math.max(rU, 3.2 * gsxSm((8 - x) / 7));
    var tt = gsxGT(x, y), g = gsxSm((tt - 3) / 11);
    if (g <= 0) return rU;
    var ee = gsxGE(x, y), rg = 6.3 + 2.7 * gsxSm(frac(tt, ee)), dB = tb(ee) - tt;
    if (dB < 7) rg = Math.min(rg, 1.3 + (rg - 1.3) * gsxSm((dB - 1) / 6));
    return rU + (rg - rU) * g;
  };
  var body = GSXS.extrude(S, wf, rf);
  // ---- trigger guard: a ring between the traced outer and inner lines, joined to the frame with fillets
  var gO = gsxCurve([[62.6, -52.2], [66.0, -53.1], [69.3, -53.3], [73.3, -55.5], [75.9, -56.4], [78.6, -57.0, "s"], [117.1, -55.9], [118.0, -55.0], [118.0, -53.5],
    [116.9, -50.7], [116.0, -46.0, "s"], [115.8, -35.4], [117.1, -31.3], [118.7, -29.3], [121.7, -27.5], [123.5, -27.1], [125.5, -24.8, "cs"], [64, -24.8, "cs"], [60.5, -48, "cs"]], true, 0.5);
  var gI = gsxCurve([[109.9, -42.9], [109.6, -34.8], [108.3, -32.1], [105.9, -29.5], [103.4, -28.0], [101.0, -27.5], [97.5, -26.3], [92, -25.4, "s"], [80, -25.4], [72, -28.5], [66.6, -35],
    [66.4, -40], [67.0, -43], [68.3, -44.6], [69.8, -45.9], [71.5, -48.2], [72.8, -49.5], [75.7, -51.3], [78.6, -52.2, "s"], [101.0, -51.8], [103.7, -51.5], [106.3, -50.0], [107.7, -48.5], [109.2, -46.0]], true, 0.5);
  var guard = GSXS.extrude(GSXS.shape([gO, gI], 0.3), slim ? 6.4 : 7.4, 2.2);
  var frame = GSXS.blend(1.2, body, guard);
  // ---- cuts
  var cuts = [];
  // magazine well, open from the level bottom up into the slide's channel
  var hzM = slim ? 8.0 : 11.4;
  cuts.push({
    f: function (x, y, z) {
      var tt = gsxGT(x, y), ee = gsxGE(x, y), ts = tt - K * (ee - 25) - ext;
      var fw = gsxSm((ts - (E - 5)) / 5), fc = comp ? gsxSm((ts - E + 1) / 6) : 0;
      var e0 = 3.1 - 1.0 * fw - 5 * fc, e1 = 35.9 + 1.2 * fw + 5 * fc, hz = hzM + 0.8 * fw + 2.6 * fc, r = 3.2;
      var de = Math.max(e0 - ee, ee - e1) + r, dz = Math.abs(z) - hz + r, oe = Math.max(de, 0), oz = Math.max(dz, 0);
      var d2 = Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de, dz), 0) - r;
      return Math.max(d2, -22 - tt, ts - (E + ext + 20));
    },
    b: (function () {
      var q = [Mr(-24, -4), Mr(-24, 43), Mr(E + ext + 34, -4), Mr(E + ext + 34, 43)], xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; });
      return [Math.min.apply(null, xs), Math.min.apply(null, ys), -hzM - 5, Math.max.apply(null, xs), Math.max.apply(null, ys), hzM + 5];
    })()
  });
  // the channel the slide's underside runs in, and the slot the trigger hangs through
  var hc = slim ? 7.0 : 8.2;
  cuts.push(GSXS.box(1.6, 127, -21.4, c + 6, -hc, hc, 0.7));
  cuts.push(GSXS.box(120, F + 6, -20.6, c + 6, -hc, hc, 0.7));
  cuts.push(gk ? GSXS.box(70.2, 87.4, -40.5, -17.6, -4.7, 4.7, 0.6) : GSXS.box(75.8, 87.4, -37, -17.6, -4.7, 4.7, 0.6));
  // the hollow behind the magazine well, open at the bottom
  cuts.push({
    f: function (x, y, z) {
      var tt = gsxGT(x, y), ee = gsxGE(x, y), ts = tt - K * (ee - 25) - ext, r = 3;
      var de = Math.max(38.9 - ee, ee - 46.9) + r, dz = Math.abs(z) - (slim ? 5.6 : 7.6) + r, oe = Math.max(de, 0), oz = Math.max(dz, 0);
      return Math.max(Math.sqrt(oe * oe + oz * oz) + Math.min(Math.max(de, dz), 0) - r, (E - 20) - ts, ts - (E + ext + 20));
    },
    b: (function () {
      var q = [Mr(E - 34, 36), Mr(E - 34, 50), Mr(E + ext + 34, 36), Mr(E + ext + 34, 50)], xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; });
      return [Math.min.apply(null, xs), Math.min.apply(null, ys), -9, Math.max.apply(null, xs), Math.max.apply(null, ys), 9];
    })()
  });
  // slide lock recesses, thumb rests, the dish round the magazine catch, pin holes
  var rec = gsxShape([[103.6, -12.9, 1.2], [88.6, -12.9, 2.6], [85.6, -17, 3], [86.2, -22.6, 3.4], [90, -26.2, 3], [97.6, -26.4, 3.4], [102.4, -22.4, 3.2]], 0, 0.3);
  cuts.push(GSXS.extrude(rec, 3, 0.9, hwB + 3 - 1.0), GSXS.extrude(rec, 3, 0.9, -(hwB + 3 - 1.0)));
  var ws = wf(36, -36.5);
  cuts.push(GSXS.ellipsoid(36, -36.5, ws + 4.2, 20.3, 6.45, 5), GSXS.ellipsoid(36, -36.5, -(ws + 4.2), 20.3, 6.45, 5));
  var wc = wf(P.catchC[0], P.catchC[1]);
  cuts.push(GSXS.ellipsoid(P.catchC[0] + 0.6, P.catchC[1] - 0.4, -(wc + 4.6), 11.5, 9.5, 5.6));
  // GLOCK's Gen5 frames have no locking block pin
  [[P.pinT, 2.15], [P.pinL, 1.6], [P.pinH, 2.15]].forEach(function (q) { if (gk >= 5 && q[0] === P.pinL) return; cuts.push(GSXS.cyl("z", -20, 20, q[0][0], q[0][1], q[1])); });
  // accessory rail moulded into the dust cover: a groove along each side with the rail's lip below it, one cross slot
  var w = Cne(dL, rail);
  if (w) {
    var lipW = slim ? 9.6 : 10.6, flo = lipW - 1.0;
    var RS = gsxShape([[flo, -18.6], [flo, -20.3], [lipW, -21.3], [lipW, -24.5], [lipW - 2.0, db], [lipW - 2.0, db - 4], [hwD + 6, db - 4], [hwD + 6, -18.6]], 0, 0.2);
    var x0 = w[0];
    cuts.push({ f: function (x, y, z) { var d = RS.d(Math.abs(z), y), q = x0 - x; return q > 0 ? (d > 0 ? Math.sqrt(d * d + q * q) : Math.max(d, q)) : d; }, b: [x0, db - 4, -hwD - 6, F + 6, -18.6, hwD + 6] });
    cuts.push(GSXS.box(F - 26.4, F - 22.9, db - 3, db + 1.9, -hwD - 3, hwD + 3, 0.3));
  }
  frame = GSXS.sub(frame, 0.45, ...cuts);
  // ---- moulded grip texture: square studs on the sides and the front strap, staggered columns round the back strap,
  // and the channel that runs down beside the back strap. Each vertex takes the stud whose cell it stands in, so a
  // zone ends between studs. Coordinates: along the grip, and across it measured on the surface.
  var PT = 2.2, zOut = (hzM + 12.9 * sg) / 2, tS0 = 19.5, tS1 = fEnd + 0.7, tB0 = 22.5, tB1 = tHB - 8;
  var eF = function (tt) { return 11.9 - 0.052 * (tt - 9) + (fingers ? 1.2 : 0); };
  var dG = function (tt) { return 5.5 + 2.8 * gsxSm((tt - 14) / 16); };
  var wrap = function (x, y, z) {
    // distance from the strap's centre line, measured round the surface
    var ww = wf(x, y), rr = Math.min(rf(x, y), ww), qx = S.d(x, y) + rr, qy = Math.abs(z) - ww + rr, s;
    if (qx <= 0) s = ww - rr + rr * Math.PI / 2 - qx;
    else if (qy <= 0) s = Math.abs(z);
    else s = ww - rr + rr * (Math.PI / 2 - Math.atan2(qx, qy));
    return z < 0 ? -s : s;
  };
  var tex0 = function (x, y, z, nx, ny, nz) {
    if (y > -31) return null;
    var tt = gsxGT(x, y), ee = gsxGE(x, y);
    if (tt < 13 || tt > tb(ee) - 4) return null;
    var ne = -D5 * nx + _5 * ny, bk = back(tt), dep = bk - ee, s, i, vc;
    if (dep < 9.2 && ne > -0.2 && nz * z >= -0.02) {
      // back strap: columns 2.2 mm apart, every other column half a pitch down
      s = wrap(x, y, z); i = Math.round(s / PT);
      if (Math.abs(i) <= 6) {
        var od = Math.abs(i) % 2 ? 0.5 : 0;
        vc = (Math.round(tt / PT - od) + od) * PT;
        return vc > tB0 && vc < tB1 ? [1007, s, tt] : null;
      }
      var u8 = dep - dG(tt);
      if (Math.abs(u8) < 1.15 && tt > 15 && Math.abs(s) > 15.6) return [1008, u8, tt, Math.min(1, (tt - 15) / 4, (tb(ee) - 9 - tt) / 5)];
      return null;
    }
    if (ee < front(tt) + 7 && ne < 0.2 && nz * z >= -0.02) {
      // front strap: four columns each side of the centre line
      s = wrap(x, y, z);
      if (Math.abs(s) < 4 * PT) { vc = (Math.floor(tt / PT) + 0.5) * PT; return vc > tS0 && vc < tS1 ? [1006, s, tt] : null; }
      return null;
    }
    if (Math.abs(nz) > 0.9 && nz * z > 0 && Math.abs(z) > zOut) {
      var uc = (Math.floor(ee / PT) + 0.5) * PT, pc;
      vc = (Math.floor(tt / PT) + 0.5) * PT; pc = Mr(vc, uc);
      if (pc[1] < -46.2 && pc[1] > yBot + 15.2 && uc > eF(vc) + 0.7 && uc < back(vc) - 11.8) return [1006, ee, tt];
      var u9 = dep - dG(tt);
      if (Math.abs(u9) < 1.15 && tt > 15) return [1008, u9, tt, Math.min(1, (tt - 15) / 4, (tb(ee) - 9 - tt) / 5)];
    }
    return null;
  };
  // GLOCK's Gen3 grip: the same zones, stippled on the sides and chequered on the straps, no channel by the back strap
  // (the zones' edges follow the outline here instead of the stud cells, as a stipple has no cells)
  var tex = gk !== 3 ? tex0 : function (x, y, z, nx, ny, nz) {
    if (y > -31) return null;
    var tt = gsxGT(x, y), ee = gsxGE(x, y);
    if (tt < 13 || tt > tb(ee) - 4) return null;
    var ne = -D5 * nx + _5 * ny, dep = back(tt) - ee;
    if (dep < 9.2 && ne > -0.2 && nz * z >= -0.02) return tt > tB0 && tt < tB1 && Math.abs(wrap(x, y, z)) < 12 ? [2, 0, 1.5, 0.9] : null;
    if (ee < front(tt) + 7 && ne < 0.2 && nz * z >= -0.02) return tt > tS0 && tt < tS1 && Math.abs(wrap(x, y, z)) < 8.8 ? [2, 0, 1.5, 0.9] : null;
    if (Math.abs(nz) > 0.9 && nz * z > 0 && Math.abs(z) > zOut) {
      var pc = Mr(tt, ee);
      if (pc[1] < -46.2 && pc[1] > yBot + 15.2 && ee > eF(tt) + 0.7 && ee < back(tt) - 11.8) return [1, 0, 0.45, 0.6];
    }
    return null;
  };
  return gsxPart().sdf("frame", frame, gk ? 0.6 : 0.75, { lip: 1.3, tex: tex }).out();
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
      var sh = gsxGk() * (ee - 25), t2 = tt + sh * sv - up, p = Mr(t2, ee);
      P.setXY(i, p[0], p[1]);
      if (Nn) {
        var nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i);
        var nt = -_5 * nx - D5 * ny, ne = -D5 * nx + _5 * ny, det = 1 + sh * ds;
        var mt = nt / det, me = (-gsxGk() * sv * nt + det * ne) / det;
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
