// ---- 1911 grip panels, screws, magazine, magazine funnels and the double-stack frame (see real_m1911.js)
// Panel thickness at the middle, per style. With the 19.2 mm frame the pistol is about 33 mm across the grips.
var GSX_MG = { T: { diamond: 6.9, g10: 6.4, smooth: 6.9, scales: 6.6, coarse: 6.7, pebble: 7.2, ribbed: 6, flat: 5.5, pearl: 6.8, wrap: 6.2 } };
// the panel's outline in grip coordinates [e, t, corner radius], measured on the photo: a straight front edge,
// a rear edge that bows out towards the bottom, and the top rear corner clipped for the thumb safety
function gsxM1911PanelPts(gEnd) {
  var k = (gEnd + 6.6 - 12.5) / 82.1, tt = function (v) { return 12.5 + (v - 12.5) * k; }, tb = function (e) { return gEnd + 0.164 * e - 0.5; };
  return [[10.6, -9.1, 1.2], [37.3, -0.85, 1.5], [40, 12.5, 6], [41.9, tt(35), 30], [43.7, tt(55), 30], [45.2, tt(72), 30], [45.6, tt(80), 20], [45, tt(87), 14],
    [43.4, tb(43.4), 2.5], [7.6, tb(7.6), 1.5]];
}
function gsxM1911Screws(gEnd) { return [[24.4, 5.3], [27.5, gEnd - 6.2]]; }
// height of the panel's face above the frame's side at (e, t): domed across the width, a little lower at the ends
function gsxM1911PanelH(style, e, t, gEnd) {
  var T = GSX_MG.T[style] || 6.6, u = Math.min(Math.abs((e - 26.5) / 18.5), 1);
  if (style === "flat") return T;
  return T - (T - 3.6) * 0.8 * Math.pow(u, 2.4) - 0.5 * gsxSs(gEnd - 14, gEnd + 4, t) - 0.4 * gsxSs(8, -8, t);
}
function gsxM1911PanelSolid(style, gEnd, side) {
  var G = GSXS, S = G.shape([G.fillet(gsxM1911PanelPts(gEnd))], 0.3);
  var H = function (e, t) { return gsxM1911PanelH(style, e, t, gEnd) - 0.25; }, thin = function () { return 0.25; };
  var slab = gsxSlab(S, side > 0 ? H : thin, side > 0 ? thin : H, function () { return style === "flat" ? 0.9 : 2.2; });
  return { S: S, sdf: G.move(gsxM1911InGrip(slab), 0, 0, side * (GSX_M.fw + 0.25)) };
}
function gsxM1911ScrewCuts(style, gEnd, side) {
  return gsxM1911Screws(gEnd).map(function (s) {
    var p = ti(s[1], s[0]), z0 = GSX_M.fw + gsxM1911PanelH(style, s[0], s[1], gEnd) - 1.5;
    return side > 0 ? GSXS.cyl("z", z0, z0 + 5, p[0], p[1], 3.8, 0) : GSXS.cyl("z", -z0 - 5, -z0, p[0], p[1], 3.8, 0);
  });
}
// t style, e "left" or "right", r where the grip ends, n material
function gsxM1911Grip(t, e, r, n) {
  r = r ?? gn.GRIP_END; n = n ?? "grips";
  if (t === "wrap") return gsxM1911Wrap(r);
  var side = e === "left" ? -1 : 1, G = GSXS, P = gsxM1911PanelSolid(t, r, side), sc = gsxM1911Screws(r), a = -gn.RAKE * Math.PI / 180;
  var spec = { diamond: [2, a, 1.7], g10: [2, a, 3.1], scales: [5, a, 4.4], coarse: [2, a, 2.5], pebble: [1, 0, 1.4], ribbed: [3, a, 2.6] }[t] || null;
  var tex = spec ? function (x, y, z, nx, ny, nz) {
    if (nz * side < 0.5) return null;
    var ee = gsxM1911GE(x, y), tv = gsxM1911GT(x, y);
    if (P.S.d(ee, tv) > -1.7) return null;                                     // a plain border
    for (var i = 0; i < sc.length; i++) {
      var de = ee - sc[i][0], dt = tv - sc[i][1];
      if (t === "diamond" ? Math.abs(dt) / 10.5 + Math.abs(de) / 7.2 < 1 : de * de + dt * dt < 30) return null;   // smooth round each screw
    }
    return spec;
  } : null;
  return gsxPart().sdf(n, G.sub.apply(null, [P.sdf, 0.25].concat(gsxM1911ScrewCuts(t, r, side))), 0.5, tex ? { tex: tex } : null).out();
}
// the one-piece rubber grip: two panels joined round the front strap, with finger swells
function gsxM1911Wrap(gEnd) {
  var G = GSXS, L = gsxM1911PanelSolid("wrap", gEnd, -1), R = gsxM1911PanelSolid("wrap", gEnd, 1), sc = gsxM1911Screws(gEnd);
  var t0 = 30, t1 = gEnd - 0.6, pts = [[12, t0]], n = 30, k;
  for (k = 0; k <= n; k++) { var tv = t0 + (t1 - t0) * k / n; pts.push([-2.7 - 1.15 * Math.cos(6.2832 * (tv - t0) / 19.5) * gsxSs(t0, t0 + 4, tv), tv]); }
  pts.push([12, t1 + 1.9]);
  var front = gsxM1911InGrip(G.extrude(G.shape([pts], 0.3), GSX_M.fw + 2.5, 6.4));
  var s = G.sub.apply(null, [G.blend(1.6, front, L.sdf, R.sdf), 0.25].concat(gsxM1911ScrewCuts("wrap", gEnd, -1), gsxM1911ScrewCuts("wrap", gEnd, 1)));
  var tex = function (x, y) {
    var ee = gsxM1911GE(x, y), tv = gsxM1911GT(x, y);
    for (var i = 0; i < sc.length; i++) { var de = ee - sc[i][0], dt = tv - sc[i][1]; if (de * de + dt * dt < 34) return null; }
    return tv > 2 && tv < gEnd - 3 ? [1, 0, 1.5] : null;
  };
  return gsxPart().sdf("grips", s, 0.55, { tex: tex }).out();
}
// slotted screws, each seated in a counterbore of the panel
function gsxM1911GripScrews(t, e, r) {
  r = r ?? gn.GRIP_END;
  var side = e === "left" ? -1 : 1, n = new U();
  gsxM1911Screws(r).forEach(function (s, i) {
    var p = ti(s[1], s[0]), zf = GSX_M.fw + gsxM1911PanelH(t, s[0], s[1], r) - 1.5;
    var head = Qe(gsxTurnZ([[zf - 0.2, 0], [zf - 0.2, 3.45], [zf + 0.95, 3.45], [zf + 1.35, 2.9], [zf + 1.5, 0]], 0, 0, 24), X(-3.7, 3.7, -0.42, 0.42, zf + 0.75, zf + 1.8));
    Ut(head, i ? 62 : 24); Rt(head, p[0], p[1], 0);
    var shank = Q(1.7, GSX_M.fw - 0.4, zf, p[0], p[1], 10);
    n.add("steel", side < 0 ? Ur(head) : head, side < 0 ? Ur(shank) : shank);
  });
  return n.build();
}
// ---- magazine: t = { end, body, base, wide, holes }. The tube stands in the well; its floorplate lies under
// the butt with a toe ahead of the front strap, or it carries a polymer pad
function gsxM1911Mag(t) {
  var end = t.end, n = new U(), eF = 3.1, eB = 36.7, yT = -15.4, te = function (e) { return end + 0.164 * e; };
  var tube = function (y, zh, bev) {
    return q(N([ti(PT(y - 5.5, eF), eF), ti(te(eF) + 0.3, eF), ti(te(eB) + 0.3, eB), ti(PT(y, eB), eB), ti(PT(y - 0.4, 20), 20)], 0.8), -zh, zh, bev, 3);
  };
  n.add(t.body, tube(yT, 6.85, 1.9));
  if (t.wide) n.add(t.body, tube(-40, 10.4, 2.4));
  var zs = t.wide ? 10.4 : 6.85, l, p;
  if (t.holes) for (l = 14; l < end - 6; l += 9) { p = ti(l, eB - 4); n.add("black", Q(1, zs - 0.05, zs + 0.12, p[0], p[1], 10), Q(1, -zs - 0.12, -zs + 0.05, p[0], p[1], 10)); }
  var a = t.wide ? 11.2 : 7.7;
  if (t.base === "plate") n.add(t.body, q(N([ti(te(-3.4) + 0.2, -3.4), ti(te(-3.2) + 1.9, -3.2), ti(te(38) + 1.9, 38), ti(te(38) + 0.3, 38), ti(te(0) + 0.3, 0)], 0.5), -a, a, 0.4));
  else {
    var h = t.base === "bigpad" ? 9 : 7.5;
    n.add("polymer", q(N([Os(te(0.2) + 0.2, 0.2, 1), Os(te(-1.6) + h - 1.6, -1.6, 2), Os(te(1) + h, 1, 2), Os(te(38.6) + h, 38.6, 2.4), Os(te(38.6) + 0.2, 38.6, 1)]), -(a + 0.6), a + 0.6, 2.2, 3));
  }
  // the top round under the feed lips
  var i = ti(PT(yT, eB), eB)[0] + 1.4, yc = yT + 2.7;
  var lip = Pe(N([[4.2, yT + 1.2], [6.85, yT - 1.5], [6.85, yT + 1.5], [5.5, yT + 3.7], [3.9, yT + 3.7]], 0.5), i - 2.2, i + 15, 0.3);
  n.add(t.body, lip, Ur(lip));
  n.add("brass", fe([[i, 0], [i, 5.75], [i + 1.2, 6], [i + 22.6, 5.98], [i + 22.6, 0]], yc, 0, 20));
  n.add("copper", fe([[i + 22.4, 0], [i + 22.4, 5.72], [i + 25.4, 5.5], [i + 29, 4.2], [i + 31.2, 2.2], [i + 32, 0]], yc, 0, 20));
  return n.build();
}
// ---- add-on magazine funnels
function gsxM1911Magwell(t, e, r) {
  e = e ?? gn.GRIP_END;
  var o = { sa: { drop: 11.6, flare: 3.2, zB: 15.2, lip: 3, mat: "black" }, ice: { drop: 15.6, flare: 5, zB: 17.4, lip: 3.2, mat: "aluminum" }, hardcore: { drop: 13.2, flare: 4.2, zB: 16.2, lip: 3.1, mat: "metal" } }[t];
  if (!o) return null;
  var p = ti(e + 2.5, 46);
  return new U().add(r ?? o.mat, gsxM1911Funnel(e, { lap: 1.6, eF: -1.4, eB: 52.2, zT: 11.4, drop: o.drop, flare: o.flare, zB: o.zB, lip: o.lip }))
    .add("steel", Q(1.8, -11.6, 11.6, p[0], p[1], 12)).build();
}
