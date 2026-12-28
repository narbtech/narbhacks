// ---------- Springfield Armory Hellion (HL916556B) drawn after Springfield's photos (2026-12-28) ----------
// Shape and proportions only, no markings: never the "HELLION" plate's lettering or its emblem, the line of
// Springfield text under it, Springfield's crossed-cannon emblem on the upper's rear block, the selector's safe and
// fire icons, or the handguard's M-LOK mark; the recessed plates are drawn plain. Springfield's straight right-side
// product photo (2100 x 873) measures 2.837 px a mm from the rail's slots (10.0 mm apart); its left side and a 3/4
// view agree. x runs from the bolt face as on the bullpup platform (the 16-inch barrel measured from there ends at the
// flash hider's shoulder), y from the bore: x = (px - 840.4) / 2.837, y = (309.5 - py) / 2.837. The platform draws a
// Tavor-like one-piece body; the Hellion (HS Produkt's VHS-2 design) is a polymer lower that holds the magazine, the
// fire control and the trigger guard; an aluminium upper with the full-length rail on a narrow bridge over a window
// that is open right through, the non-reciprocating charging handle riding in that window where either hand reaches
// it; a polymer M-LOK handguard open at the front round the barrel and the gas regulator; a BCM Mod 3 grip; and a
// five-position stock with a cheek riser. Widths are estimates (no top photo); the 3/4 view shows the handguard
// wider than the upper and the riser about as wide as the stock. Drawn only while the forend slot holds the Hellion's
// own handguard (the body and the handguard belong together); grip, trigger, charging handle, sights, barrel and
// muzzle each only while that slot holds the Hellion's part (or the platform's factory trigger), other picks are moved
// onto it. The grip, trigger, guard, lower, magazine seat and flash hider were then measured row by row on the photo
// (photo pixels darker than 238 on its white ground) and corrected to about 1 mm.
var GSX_HEL = {
  id: "springfield-armory-hellion",
  railTop: 72.6, railPhase: -1.1, rail: [-32, 300],
  wLow: 26, wSt: 26, wRis: 24, wUp: 22, wBr: 11, wHg: 28,
  // the stock (fillet mm): top, the step under the riser, its front face, the lever's edge, the toe, the rear face
  butt: [[-283, 49, 4], [-240, 49, 1], [-238, 20, 2], [-197, 20, 0], [-197, -12, 1], [-205, -20, 4], [-212, -24, 1],
    [-229, -46, 3], [-251, -76, 4], [-269, -79, 5], [-279, -68, 6], [-287, -2, 0], [-287, 42, 5]],
  padX: -280,
  // the cheek riser on the stock and the back of the lower: flat top with a lip at the front
  riser: [[-240, 9, 5], [-235, 2.5, 3], [-124, 2.5, 6], [-115, 11, 5], [-115, 50, 3], [-119, 54.2, 2], [-127, 54.2, 2],
    [-133, 50.4, 3], [-234, 50, 3], [-240, 45, 3]],
  // the lower: the hump in front of the riser, the step under the upper, its top under the upper's wall, the front
  // face, the bottom ahead of the grip, the magazine well's skirt, the bottom under the stock
  lower: [[-197, 2.5, 0], [-118, 2.5, 2], [-115, 6, 2], [-114, 41, 4], [-108, 43, 3], [-84, 43, 1], [-82, 25, 0],
    [-2, 25, 1], [2, 10, 1], [187, 10, 0], [187, -32.6, 1.5], [141.5, -32.6, 0.6], [129.5, -35.8, 1], [113, -36, 2],
    [62, -28, 2], [55, -26.2, 2], [12, -26.8, 4], [3, -30.5, 3], [-2, -37, 2], [-15, -40.5, 1], [-15, -67.5, 2],
    [-88, -73.8, 2], [-89, -41, 1], [-114, -46.5, 3], [-197, -48, 3]],
  guard: [[113, -30, 0], [184.5, -30, 0], [181.5, -33.6, 2.5], [179.8, -39, 5], [178.2, -48, 6], [176.4, -55, 5],
    [172.8, -59.6, 4], [167.5, -62.4, 3], [139, -62.4, 4], [131, -65, 4], [127.5, -68.2, 3], [122, -70.6, 3],
    [116, -73.5, 2], [113.5, -60, 2], [113, -45, 2]],
  guardIn: [[121.6, -25, 0], [174.4, -25, 0], [174.4, -36, 1], [174.0, -44.2, 4], [172.5, -51, 4], [169.5, -56.7, 4],
    [126.5, -56.7, 4], [121.4, -52.5, 3], [121.2, -40, 1], [122.3, -36.3, 0]],
  port: [-102, -8, -2, 14], frame: [-108, -3, -22, 17], rod: [-104, -20, -15.5], spring: [-58, -45, -6.5],
  well: [-88, -16, -80, 3, 13.5],
  plate: [-166, -123, -41, -17], inset: [-196, -172, -48, -6],
  // QD sockets: stock, lower (rear, ahead of the magazine, front) and handguard
  qd: [[-265, 11, "st"], [-185, -32, "in"], [-7, -34, "low"], [175, -17.5, "low"], [343, -17, "hg"]],
  pins: [[137, -19], [167, -28]],
  sel: [97, -13], selTip: [81, -23],
  // the upper: rear block (sloped back), the long wall under the window, the front block; the window open through
  upRear: [[-82, 25, 0], [-82, 50, 1], [-74, 63, 3], [66, 63, 0], [66, 25, 0]],
  upWall: [[-2, 25, 0], [2, 10, 1], [331, 10, 0], [331, 33, 0], [-2, 33, 0]],
  upFront: [[290, 30, 0], [333, 30, 2], [348, 31, 2], [348, 58, 3], [343, 63, 3], [290, 63, 0]],
  win: [[63, 33, 3], [63, 55, 3], [207, 55, 2], [217, 58.2, 2], [296, 58.2, 5], [302, 52, 0], [301.2, 45, 0],
    [298, 39.5, 0], [292.5, 35.3, 0], [284, 33, 0]],
  screws: [[-62, 51.8], [7.7, 51.8], [52.8, 51.8], [315.3, 51.9], [335, 52.8]],
  button: [-60.6, 39.3], knob: [-31.7, 39.3], emb: [13.9, 45, 27.8, 48.9], fknob: [325, 39.4], bump: [174, 195, 14, 24],
  // the handguard: top under the upper's wall, the nose under the front block, the slanted front, the bottom
  hg: [[187, 10, 0], [331, 10, 0], [333, 28.4, 2], [349, 28.4, 4], [351, 25, 5], [360, -4, 8], [354, -32, 4], [187, -32, 3]],
  mlok: [221, 261, 301], mlokY: 3.4, mlokB: [209.5, 244.5, 280, 315.5], tabs: [[222.8, 231.3], [258.5, 267], [293.5, 302]],
  gas: [343, 366, 20, 9, 7],
  // the BCM Mod 3 grip: back strap, bottom, front, the top inside the lower
  grip: [[58, -26, 0], [118, -26, 0], [118, -62, 3], [116.5, -70, 8], [113.4, -76, 15], [111.5, -86, 25], [109.1, -100, 25],
    [107, -110, 25], [105.3, -120, 15], [103.8, -128.5, 4], [106.3, -136.5, 3], [105.2, -141.8, 3], [99, -144.2, 3],
    [84, -143.6, 8], [72, -141.6, 6], [61.5, -138.5, 6], [56, -131.5, 8], [57, -120, 25], [59.1, -110, 25], [61.5, -100, 25],
    [64.4, -90, 20], [68.2, -80, 15], [71.8, -70, 8], [73.6, -60, 6], [72.6, -50, 6], [70, -41.5, 6], [66.5, -36, 4],
    [62.3, -32.6, 3], [59, -29.4, 1]],
  trig: [[128.5, -26, 0], [141.2, -26, 0], [141.5, -36, 3], [142.4, -41, 5], [143.3, -46, 5], [144.9, -50.5, 3], [146.6, -53.3, 1.5],
    [147.4, -54.6, 0.8], [145.4, -55.3, 0.8], [143.4, -53.4, 2], [138.4, -50, 5], [134.6, -44.5, 5], [131, -40, 4], [129.2, -36, 2],
    [128.5, -32, 1]],
  ch: [193, 247.5, 34, 50],
  sights: [-53, 305]
};
function gsxHelOn(t) { return !!t && t.firearmId === GSX_HEL.id && gsxHelFac(t, "forend"); }
// the bullpup platform's own pick lookup: true while the slot holds the copy made for the Hellion
function gsxHelFac(t, slot) { var c = t && t.picks && typeof zs === "function" ? zs(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_HEL.id); }
function gsxHelSh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
function gsxHelTry(name, fn) { return gsxPs90Try("hel-" + name, fn); }
// small pieces each meshed on their own: a union of pieces far apart (two long pins, the screws) gave the mesher
// vertices with no position
function gsxHelEach(pt, mat, list, h, opt) { list.forEach(function (s) { pt.sdf(mat, s, h, opt); }); return pt; }
// the drawing is the photo at Springfield's size, so the generic size fit is not applied (hooks.py: Q2t)
function gsxHelFitPost(res, t, e) {
  if (t && t.id === "bullpup" && e === GSX_HEL.id) return { applied: false, fit: null, reason: "Drawn after Springfield's photo at Springfield's size" };
  return null;
}
// both sides of a body of half-width w: fn(z0, z1, sg) gives the piece on side sg (z0 inside, z1 outside)
function gsxHelBoth(w, a, b, fn) { return [fn(w - a, w + b, 1), fn(-w - b, -w + a, -1)]; }
function gsxHelCup(x, y, w) { var S = GSXS; return gsxHelBoth(w, 6, 5, function (z0, z1) { return S.cyl("z", z0, z1, x, y, 6.5, 0); }); }
// a cross-head screw standing on a side face at z = w (sg 1) or -w (sg -1)
function gsxHelScrew(x, y, w, sg) {
  var S = GSXS, z0 = sg > 0 ? w - 0.6 : -w - 1.0, z1 = sg > 0 ? w + 1.0 : -w + 0.6;
  var hd = S.cyl("z", z0, z1, x, y, 3.0, 0.7);
  var zc = sg > 0 ? [w + 0.2, w + 3] : [-w - 3, -w - 0.2];
  return S.sub(hd, 0.15, S.box(x - 2.1, x + 2.1, y - 0.42, y + 0.42, zc[0], zc[1], 0), S.box(x - 0.42, x + 0.42, y - 2.1, y + 2.1, zc[0], zc[1], 0));
}
// the stock and its pad (T: the pad's thickness, 7 for the slim pad)
function gsxHelStock(T) {
  var S = GSXS, G = GSX_HEL, W = G.wSt, dx = 7 - T;
  var pts = G.butt.map(function (p) { return p[0] < G.padX - 1 ? [p[0] + dx * gsxSm((G.padX - 1 - p[0]) / 4), p[1], p[2]] : p; });
  var full = S.extrude(gsxHelSh(pts), W, function (x, y) { return y > 40 ? 6 : 4; });
  var lev = gsxMvLine([[-266, -72], [-224, -26], [-214, -20.5], [-207, -22]]);
  var dia = [[-251, -63], [-238, -50]];
  var body = { f: function (x, y, z) {
      var d = full.f(x, y, z);
      if (Math.abs(z) > W - 3 && x > -275 && x < -200 && y < -15) { var q = lev(x, y) / 0.7; if (q < 1) d += 0.7 * (1 - q * q); }
      return d;
    }, b: full.b };
  var cuts = [S.plane(1, 0, 0, G.padX - 0.6)];
  gsxHelCup(-265, 11, W).forEach(function (c) { cuts.push(c); });
  gsxHelBoth(W, 1.6, 5, function (z0, z1) { cuts.push(S.box(-272, -249, -37, -22, z0, z1, 3)); });
  var st = S.sub.apply(null, [body, 0.4].concat(cuts));
  var pads = [];
  dia.forEach(function (c) { gsxHelBoth(W, 1, 1.0, function (z0, z1) {
    pads.push(S.rotZ(S.box(c[0] - 4.6, c[0] + 4.6, c[1] - 4.6, c[1] + 4.6, z0 - 1.5, z1, 1.0), 46, c[0], c[1]));
  }); });
  st = S.blend(0.8, st, S.union.apply(null, pads));
  var pad = S.inter(full, S.plane(1, 0, 0, G.padX - 0.2));
  var padO = { f: function (x, y, z) { return pad.f(x, y, z) - 0.25; }, b: pad.b };
  var pin = S.cyl("z", -W - 0.25, W + 0.25, -228, -36, 2.2, 0.4);
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    for (var i = 0; i < dia.length; i++) if (Math.abs(x - dia[i][0]) + Math.abs(y - dia[i][1]) < 6.2 && Math.abs(z) > W) return [3, 46, 1.6, 0.6];
    return [1, 0, 0.6, 0.12];
  };
  var stock = gsxPart().sdf("furniture", st, 0.55, { lip: 1.2, tex: tex }).sdf("steel", pin, 0.25, { lip: 1.0 }).out();
  var pd = gsxPart().sdf("rubber", padO, 0.5, { lip: 1.0, tex: function () { return [1, 0, 0.5, 0.2]; } }).out();
  return { stock: gsxRagSolid(stock), pad: gsxRagSolid(pd) };
}
function gsxHelRiser() {
  var S = GSXS, G = GSX_HEL, W = G.wRis;
  var r = S.extrude(gsxHelSh(G.riser), W, function (x, y) { return y > 30 ? 6.5 : 3; });
  var cuts = [];
  gsxHelBoth(W, 2.2, 5, function (z0, z1, sg) { cuts.push(S.capsule(-184.5, 33.6, sg * W, -175, 29.4, sg * W, 2.1)); });
  var st = S.sub.apply(null, [r, 0.3].concat(cuts));
  return gsxRagSolid(gsxPart().sdf("furniture", st, 0.55, { lip: 1.2, tex: function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.3 && ny < 0.5 ? null : [1, 0, 0.6, 0.12]; } }).out());
}
function gsxHelLower() {
  var S = GSXS, G = GSX_HEL, W = G.wLow;
  var main = S.extrude(gsxHelSh(G.lower), W, function (x, y) { return y > 20 ? 5 : 3; });
  var gw = function (x, y) { return 5 + 4 * gsxSm((132 - x) / 12) * gsxSm((-57 - y) / 8); };
  var gd = S.sub(S.extrude(gsxHelSh(G.guard), gw, 1.8), 0.5, S.extrude(gsxHelSh(G.guardIn), 12, 0));
  var tabs = [S.box(-182, -169, -52, -44, -9, 9, 1.2), S.box(-151, -147.5, -58, -44, -7, 7, 1.0)];
  var ribs = [];
  for (var i = 0; i < 3; i++) gsxHelBoth(W, 0.8, 1.2, function (z0, z1, sg) { ribs.push(S.capsule(-91, -36.6 + 3.1 * i, sg * W, -61, -29.6 + 3.1 * i, sg * W, 0.75)); });
  var body = S.blend(1.6, main, gd, S.union.apply(null, tabs));
  var P = G.port, F = G.frame, Wl = G.well, pl = G.plate, ins = G.inset;
  var cuts = [S.box(P[0], P[1], P[2], P[3], 10, W + 5, 1.5), S.box(Wl[0], Wl[1], Wl[2], Wl[3], -Wl[4], Wl[4], 2)].concat(ribs);
  gsxHelBoth(W, 1.2, 5, function (z0, z1) { cuts.push(S.box(F[0], F[1], F[2], F[3], z0, z1, 1.5)); });
  gsxHelBoth(W, 0.8, 5, function (z0, z1) { cuts.push(S.box(pl[0], pl[1], pl[2], pl[3], z0, z1, 2.5)); });
  gsxHelBoth(W, 1.5, 5, function (z0, z1) { cuts.push(S.box(ins[0], ins[1], ins[2], ins[3], z0, z1, 2)); });
  G.qd.forEach(function (q) { if (q[2] === "low" || q[2] === "in") gsxHelCup(q[0], q[1], W).forEach(function (c) { cuts.push(c); }); });
  var lo = S.sub.apply(null, [body, 0.45].concat(cuts));
  // the port's door rod on both sides and its spring on the right, black steel in the frame
  var R = G.rod, sp = G.spring, steel = [];
  gsxHelBoth(W - 1.2, 0, 0, function (z0, z1, sg) { steel.push(S.cyl("x", R[0], R[1], R[2], sg * (W - 0.4), 2.3, 0.6)); });
  var coil = S.cyl("x", sp[0], sp[1], sp[2], W - 3.2, 1.45, 0.3);
  steel.push({ f: function (x, y, z) { return coil.f(x, y, z) + 0.28 * Math.cos((x - sp[0]) * Math.PI * 2 / 1.05); }, b: coil.b });
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.35 ? null : [1, 0, 0.6, 0.12]; };
  return gsxRagSolid(gsxHelEach(gsxPart().sdf("furniture", lo, 0.55, { lip: 1.2, tex: tex }), "black", steel, 0.25, { lip: 1.0 }).out());
}
function gsxHelUpper() {
  var S = GSXS, G = GSX_HEL, W = G.wUp;
  var rear = S.extrude(gsxHelSh(G.upRear), W, 2.5), wall = S.extrude(gsxHelSh(G.upWall), W, 2.5), front = S.extrude(gsxHelSh(G.upFront), W, 2.5);
  var bridge = S.extrude(gsxHelSh([[60, 54, 0], [300, 54, 0], [300, 63, 0], [60, 63, 0]]), G.wBr, 1.5);
  var pads = [S.box(-64, -32, 61.5, 71.3, -10.6, 10.6, 0.8), S.box(299, 322, 61.5, 71.3, -10.6, 10.6, 0.8)];
  var bump = G.bump, bumps = [];
  gsxHelBoth(W, 3, 1.5, function (z0, z1) { bumps.push(S.box(bump[0], bump[1], bump[2], bump[3], z0, z1, 2.0)); });
  var body = S.blend(1.4, rear, wall, front, bridge, S.union.apply(null, pads), S.union.apply(null, bumps));
  var cuts = [S.extrude(gsxHelSh(G.win), 40, 0), S.box(334, 360, 35, 57, -12.5, 12.5, 3)];
  var e = G.emb, kn = G.knob, bt = G.button;
  gsxHelBoth(W, 0.6, 5, function (z0, z1) { cuts.push(S.box(e[0], e[1], e[2], e[3], z0, z1, 2)); });
  gsxHelBoth(W, 1.2, 5, function (z0, z1) { cuts.push(S.cyl("z", z0, z1, bt[0], bt[1], 6.4, 0)); });
  G.screws.forEach(function (s) { gsxHelBoth(W, 0.8, 5, function (z0, z1) { cuts.push(S.cyl("z", z0, z1, s[0], s[1], 3.7, 0)); }); });
  var up = S.sub.apply(null, [body, 0.6].concat(cuts));
  // black small parts: screws, the takedown knob and button at the rear, the slotted knob at the front
  var blk = [];
  G.screws.forEach(function (s) { blk.push(gsxHelScrew(s[0], s[1], W - 0.8, 1), gsxHelScrew(s[0], s[1], W - 0.8, -1)); });
  gsxHelBoth(W, 0.5, 1.6, function (z0, z1, sg) {
    blk.push(S.cyl("z", z0, z1, kn[0], kn[1], 13, 1.0));
    blk.push(S.cyl("z", sg > 0 ? W : -W - 3.4, sg > 0 ? W + 3.4 : -W, kn[0], kn[1], 8.2, 1.6));
    blk.push(S.cyl("z", sg > 0 ? W - 1.4 : -W - 1.3, sg > 0 ? W + 1.3 : -W + 1.4, bt[0], bt[1], 4.4, 0.8));
    var fk = S.cyl("z", z0, z1 + 0.3, G.fknob[0], G.fknob[1], 6, 0.8);
    var zs2 = sg > 0 ? [W + 1.2, W + 3] : [-W - 3, -W - 1.2];
    blk.push(S.sub(fk, 0.1, S.rotZ(S.box(G.fknob[0] - 5, G.fknob[0] + 5, G.fknob[1] - 0.6, G.fknob[1] + 0.6, zs2[0], zs2[1], 0), 55, G.fknob[0], G.fknob[1])));
  });
  var tex = function (x, y, z, nx, ny, nz) { return null; };
  return gsxRagSolid(gsxHelEach(gsxPart().sdf("metal", up, 0.5, { lip: 1.0, tex: tex }), "black", blk, 0.22, { lip: 0.8 })
    .kit("metal", Gr(G.rail[0], G.rail[1], G.railTop, { phase: G.railPhase, neck: 9.6 })).out());
}
function gsxHelHg() {
  var S = GSXS, G = GSX_HEL, W = G.wHg;
  var hb = S.extrude(gsxHelSh(G.hg), W, function (x, y) { return y > 0 ? 2.5 : 6; });
  var tabs = G.tabs;
  var inPanel = function (x, y) {
    if (x < 197 || x > 329 || y < -17.5 || y > 9) return 0;
    if (y < -6.7) for (var i = 0; i < tabs.length; i++) if (x > tabs[i][0] && x < tabs[i][1]) return 0;
    return 1;
  };
  var body = { f: function (x, y, z) {
      var d = hb.f(x, y, z);
      if (Math.abs(z) > W - 4 && inPanel(x, y)) {
        // a 1.2 mm recess whose edge is a soft 0.5 mm step
        var e = Math.min(x - 197, 329 - x, y + 17.5, 9 - y);
        for (var i = 0; i < tabs.length; i++) { var ex = Math.max(tabs[i][0] - x, 0, x - tabs[i][1]), ey = Math.max(y + 6.7, 0); e = Math.min(e, Math.sqrt(ex * ex + ey * ey)); }
        d += 1.2 * gsxSm(e / 0.6) * gsxSm((Math.abs(z) - (W - 4)) / 2);
      }
      return d / 1.25;
    }, b: hb.b };
  var cuts = [S.box(343, 372, -22, 23.5, -20, 20, 5)];
  G.mlok.forEach(function (x) { gsxHelBoth(W, 6.2, 5, function (z0, z1) { cuts.push(S.box(x - 15.5, x + 15.5, G.mlokY - 3.25, G.mlokY + 3.25, z0, z1, 3.2)); }); });
  G.mlokB.forEach(function (x) { cuts.push(S.box(x - 11, x + 11, -38, -26.5, -3.25, 3.25, 3.2)); });
  gsxHelBoth(W, 0.8, 5, function (z0, z1) { cuts.push(S.box(195.6, 196.8, -31, 9.6, z0, z1, 0.4)); });
  gsxHelCup(343, -17, W).forEach(function (c) { cuts.push(c); });
  var hgS = S.sub.apply(null, [body, 0.45].concat(cuts));
  var g = G.gas, knob = S.cyl("x", g[0], g[1], g[2], g[3], g[4], 1.2);
  var gk = { f: function (x, y, z) { var a = Math.atan2(z - g[3], y - g[2]); return knob.f(x, y, z) + (x > 352 ? 0.35 * Math.cos(a * 22) : 0); }, b: knob.b };
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.35 ? null : [1, 0, 0.6, 0.12]; };
  return gsxRagSolid(gsxPart().sdf("furniture", hgS, 0.5, { lip: 1.2, tex: tex }).sdf("black", gk, 0.25, { lip: 1.0 }).out());
}
function gsxHelGrip() {
  var S = GSXS, G = GSX_HEL, W = 14.5;
  var gs = gsxHelSh(G.grip);
  var g0 = S.extrude(gs, function (x, y) { return W - 1.5 * gsxSm((-y - 100) / 38); }, function (x, y) { return 5.5; });
  var pan = function (x, y) { return y < -56 && y > -133 && gs.d(x, y) < -3.2; };
  var g1 = { f: function (x, y, z) { var d = g0.f(x, y, z); if (Math.abs(z) > W - 4 && y < -55 && y > -135) d += 0.5 * gsxSm((-gs.d(x, y) - 2.8) / 0.6) * gsxSm((y + 135) / 1.2) * gsxSm((-55 - y) / 1.2); return d / 1.1; }, b: g0.b };
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) > 0.45 && pan(x, y)) return [0, 0, 1.6, 1];   // BCM's moulded squiggles
    return Math.abs(nz) < 0.3 ? null : [1, 0, 0.6, 0.12];
  };
  return gsxRagSolid(gsxPart().sdf("furniture", g1, 0.45, { lip: 1.2, tex: tex }).out());
}
function gsxHelTrigger() {
  var S = GSXS;
  return gsxRagSolid(gsxPart().sdf("black", S.extrude(gsxHelSh(GSX_HEL.trig, 0.2), 3.4, 1.2), 0.22, { lip: 0.8 }).out());
}
function gsxHelSelector() {
  var S = GSXS, G = GSX_HEL, W = G.wLow, c = G.sel, tp = G.selTip, P = [];
  var blade = gsxHelSh([[c[0], c[1] + 6.4, 3], [c[0] + 6, c[1], 3], [c[0] + 1, c[1] - 6.4, 2], [tp[0] + 1.5, tp[1] - 3.4, 2.5], [tp[0] - 2.2, tp[1] - 1.2, 2.2], [tp[0] - 0.5, tp[1] + 2.6, 2]], 0.2);
  [1, -1].forEach(function (sg) {
    P.push(S.cyl("z", sg > 0 ? W - 0.5 : -W - 2.4, sg > 0 ? W + 2.4 : -W + 0.5, c[0], c[1], 6.8, 1.0));
    P.push(S.extrude(blade, 1.1, 0.5, sg * (W + 2.4)));
  });
  return gsxRagSolid(gsxPart().sdf("black", S.blend(0.8, P[0], P[1]), 0.22, { lip: 0.8 }).sdf("black", S.blend(0.8, P[2], P[3]), 0.22, { lip: 0.8 }).out());
}
function gsxHelCh() {
  var S = GSXS, C = GSX_HEL.ch;
  var lever = S.sub(S.blend(1.2, S.box(C[0], C[1], C[2], C[3], -7, 7, 2.6), S.box(179, C[0] + 2, 33, 50, -5, 5, 1.5), S.box(165, 181, 37, 40, -4, 4, 0.8)), 0.4,
    S.box(200, 214, 34.5, 40.5, 3.5, 9, 0.6), S.box(200, 214, 34.5, 40.5, -9, -3.5, 0.6));
  var pin = S.cyl("y", 46, 50.4, 186, 0, 4, 0.8);
  return gsxRagSolid(gsxPart().sdf("black", lever, 0.35, { lip: 0.9 }).sdf("steel", pin, 0.25, { lip: 0.8 }).out());
}
function gsxHelPortCover() {
  var S = GSXS, W = GSX_HEL.wLow, F = GSX_HEL.frame;
  return gsxRagSolid(gsxPart().sdf("furniture", S.box(F[0] + 1.2, F[1] - 1.2, -2.8, F[3] - 1.2, -W - 0.3, -W + 3, 1.4), 0.35, { lip: 1.0 }).out());
}
function gsxHelMagRel() { return gsxRagSolid(gsxPart().sdf("black", GSXS.box(-93, -88, -71, -46, -11, 11, 1.5), 0.3, { lip: 0.8 }).out()); }
function gsxHelBoltRel() { return gsxRagSolid(gsxPart().sdf("black", GSXS.box(-137.5, -131, -61, -46, -8, 8, 1.2), 0.3, { lip: 0.8 }).out()); }
function gsxHelPins() {
  var S = GSXS, W = GSX_HEL.wLow;
  return gsxRagSolid(gsxHelEach(gsxPart(), "steel", [].concat.apply([], GSX_HEL.pins.map(function (p) { return [S.cyl("z", W - 2.5, W + 0.3, p[0], p[1], 2.4, 0.5), S.cyl("z", -W - 0.3, -W + 2.5, p[0], p[1], 2.4, 0.5)]; })), 0.25, { lip: 0.8 }).out());
}
// the steel liners in the QD sockets (the stock, the lower and the handguard)
function gsxHelQd() {
  var S = GSXS, G = GSX_HEL, P = [];
  G.qd.forEach(function (q) {
    var w = q[2] === "st" ? G.wSt : q[2] === "hg" ? G.wHg : q[2] === "in" ? G.wLow - 1.5 : G.wLow;
    [1, -1].forEach(function (sg) {
      var z0 = sg * (w - 6.2), z1 = sg * (w - 0.9);
      P.push(S.sub(S.cyl("z", Math.min(z0, z1), Math.max(z0, z1), q[0], q[1], 6.5, 0.4), 0.2, S.cyl("z", Math.min(z0, z1) + (sg > 0 ? 1.2 : -2), Math.max(z0, z1) + (sg > 0 ? 2 : -1.2), q[0], q[1], 4.7, 0)));
    });
  });
  return gsxRagSolid(gsxHelEach(gsxPart(), "steel", P, 0.3, { lip: 1.0 }).out());
}
// the barrel from the trunnion to the muzzle's thread (only the stretch ahead of the handguard shows)
function gsxHelBarrel() {
  var pr = [[-14, 0], [-14, 12.5], [40, 12.5], [44, 9.4], [338, 9.4], [350, 7.6], [356, 7.1], [389.6, 7.1], [390.4, 6.3], [404, 6.3], [404.6, 0]];
  var S = GSXS, sh = S.revolveX(gsxShape(pr.map(function (p) { return [p[0], p[1], 0]; }), 0, 0.25), 0, 0);
  return gsxRagSolid(gsxPart().sdf("steel", S.sub(sh, 0, S.cyl("x", 380, 410, 0, 0, 2.9, 0)), 0.3, { lip: 1.0 }).out());
}
// the four-prong flash hider, from its shoulder (x 0) on the barrel. Traced on the photo: a cone up from the barrel,
// a deep ring and a shallow one, the body (r 10.4) and a rounded front; the slots at 12, 3, 6 and 9 o'clock (the side
// view shows one slot through the middle and none at 45 degrees), 2.1 mm wide, from 25.6 mm to the front
function gsxHelFlash() {
  var S = GSXS;
  var pr = [[0, 0, 0], [0, 8.0, 0.3], [3.4, 10.4], [4.8, 10.4], [5.2, 8.9], [7.4, 8.9], [7.8, 10.4], [13.6, 10.4], [14.0, 9.8], [16.4, 9.8],
    [16.8, 10.4], [41.4, 10.4, 0.8], [42.6, 8.8], [43.8, 7.4], [44.6, 5.6, 0.3], [44.6, 0, 0]];
  var body = S.revolveX(gsxShape(pr.map(function (p) { return [p[0], p[1], p.length > 2 ? p[2] : 0.2]; }), 0, 0.2), 0, 0);
  var X0 = 26.65, HW = 1.05;
  var slots = { f: function (x, y, z) {
      var r = Math.sqrt(y * y + z * z), a = Math.atan2(z, y), q = Math.PI / 2;
      a = a - q * Math.round(a / q);
      var w = r * Math.sin(a), u = 3.6 - r * Math.cos(a), dx = Math.max(X0 - x, 0);
      return Math.max(Math.sqrt(dx * dx + w * w) - HW, u);
    }, b: [24, -12, -12, 46, 12, 12] };
  var fl = S.sub(body, 0.25, S.cyl("x", -1, 46, 0, 0, 3.4, 0), slots);
  return gsxRagSolid(gsxPart().sdf("steel", fl, 0.3, { lip: 0.9 }).out());
}
// the magazine as the Hellion's well holds it: 4 mm further forward and 1 mm higher than the platform puts it (the
// PMAG fitted to the photo's magazine edges, rows and floor plate: within about 2.5 mm, the floor plate's rear corner
// lowest). th is a lean about the well's mouth (none needed since the PMAG got its true length); turned copies are
// cached.
function gsxHelMagSeat(p, t) {
  if (!p || !Array.isArray(p.geo) || !p.geo.length) return;
  var a = p.at || [0, 0, 0], th = 0, c = Math.cos(th), s = Math.sin(th), px = -52 - a[0], py = -73 - a[1];
  if (th) {
    var mg = zs(t, "magazine"), id = (p.product && p.product.id) || (mg && mg.id) || "?", src = p.geo;
    p.geo = H("bullpup/hel/mag/" + id + "/" + th + "/" + px + "/" + py, function () {
      return src.map(function (it) {
        if (!it || !it.geo) return it;
        var g = it.geo.clone(), pos = g.attributes.position, nr = g.attributes.normal;
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i) - px, y = pos.getY(i) - py;
          pos.setXY(i, px + x * c - y * s, py + x * s + y * c);
          if (nr) { var nx = nr.getX(i), ny = nr.getY(i); nr.setXY(i, nx * c - ny * s, nx * s + ny * c); }
        }
        pos.needsUpdate = true; if (nr) nr.needsUpdate = true;
        g.boundingBox = null; g.boundingSphere = null;
        return Object.assign({}, it, { geo: g });
      });
    });
  }
  p.at = [a[0] + 4, a[1] + 1, a[2]];
}
// Springfield's flip-up sights, up, drawn about the parts' at (x as GSX_HEL.sights, y at the rail top); traced on the
// side photo, the drum and the hood read on the 3/4 photo. The rear is a drum with five apertures on its axis along
// the bore: a smooth housing behind, the knurled rim in front (Springfield: five apertures, adjusts for windage). The
// front is a post in a ring hood on a block at the rail's front end, with the elevation wheel on the right.
function gsxHelRs() {
  var S = GSXS, G = GSX_HEL, X = G.sights[0], Y = G.railTop;
  var L = function (pts) { return gsxHelSh(pts.map(function (q) { return [q[0] - X, q[1] - Y, q[2] || 0]; })); };
  var cy = 87.3 - Y, R = 11.6, x0 = -57.1 - X, xm = -53.5 - X, x1 = -48.5 - X;
  var base = S.extrude(L([[-62.4, 66], [-62.4, 67.5, 1.5], [-57.7, 73.6, 1.5], [-35.9, 73.6, 1.5], [-32.4, 70, 1], [-32.4, 66]]), 10.6, 1.2);
  var tower = S.box(-56.6 - X, -49.2 - X, 72.6 - Y, cy - 6, -4.6, 4.6, 1.4);
  var house = S.cyl("x", x0, xm + 0.4, cy, 0, R, 1.3);
  var dr = S.cyl("x", xm, x1, cy, 0, R - 0.6, 0.8);
  var drum = { f: function (x, y, z) { var a = Math.atan2(z, y - cy); return dr.f(x, y, z) + 0.17 * Math.cos(a * 46); }, b: dr.b };
  var holes = [0.75, 1.0, 1.3, 1.65, 2.1].map(function (r, k) {
    var a = k * 2 * Math.PI / 5; return S.cyl("x", x0 - 1, x1 + 1, cy + 6.4 * Math.cos(a), 6.4 * Math.sin(a), r, 0);
  });
  // the plain base meshed coarser than the drum and its housing (the base alone was most of the part's triangles)
  var body = S.sub.apply(null, [S.blend(1.2, tower, house), 0.3].concat(holes));
  var dk = S.sub.apply(null, [drum, 0.25].concat(holes));
  return gsxRagSolid(gsxPart().sdf("black", base, 0.4, { lip: 1.0 }).sdf("black", body, 0.28, { lip: 1.1 }).sdf("black", dk, 0.25, { lip: 1.4 }).out());
}
function gsxHelFs() {
  var S = GSXS, G = GSX_HEL, X = G.sights[1], Y = G.railTop;
  var L = function (pts) { return gsxHelSh(pts.map(function (q) { return [q[0] - X, q[1] - Y, q[2] || 0]; })); };
  var cy = 93.4 - Y, lx = function (x) { return x - X; };
  var base = S.extrude(L([[291.5, 66], [291.5, 72.4, 1], [292.5, 73.2, 0.6], [317.6, 73.2, 1.5], [319.5, 70, 1], [319.5, 66]]), 10.6, 1.2);
  var tower = S.box(lx(306.6), lx(316.4), 72.6 - Y, cy - 6.6, -4.4, 4.4, 1.5);
  var ring = S.sub(S.cyl("x", lx(307.3), lx(316.1), cy, 0, 8.2, 1.0), 0.4, S.cyl("x", lx(305), lx(318), cy, 0, 6.3, 0));
  var post = S.box(lx(310.6), lx(312.8), cy - 9, cy, -0.9, 0.9, 0.35);
  var latch = S.box(lx(306.4), lx(309.4), 78.3 - Y, 81.8 - Y, -5.2, 5.2, 0.7);
  var body = S.blend(1.0, tower, ring, post, latch);
  var wh = S.cyl("z", 4.0, 7.8, lx(312.2), 79.6 - Y, 3.4, 0.5);
  var wheel = { f: function (x, y, z) { var a = Math.atan2(y - (79.6 - Y), x - lx(312.2)); return wh.f(x, y, z) + 0.14 * Math.cos(a * 22); }, b: wh.b };
  return gsxRagSolid(gsxPart().sdf("black", base, 0.4, { lip: 1.0 }).sdf("black", body, 0.25, { lip: 1.1 }).sdf("black", wheel, 0.2, { lip: 1.3 }).out());
}
// the x extent of a part's geometry about its at
function gsxHelSpan(p) {
  var x0 = 1e9, x1 = -1e9;
  (p.geo || []).forEach(function (it) { var g = it.geo; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); x0 = Math.min(x0, g.boundingBox.min.x); x1 = Math.max(x1, g.boundingBox.max.x); });
  return x0 < x1 ? [x0, x1] : [0, 0];
}
function gsxHelPost(res, t) {
  if (!res || !res.parts || !gsxHelOn(t)) return;
  var G = GSX_HEL, P = res.parts, F = res.anchors || {};
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, name, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (name) p.name = name; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("bullpup/hel/" + k, function () { return gsxHelTry(k, fn); }); };
  var mv = function (k, d) { var p = by(k); if (p) p.at = [(p.at ? p.at[0] : 0) + d[0], (p.at ? p.at[1] : 0) + d[1], (p.at ? p.at[2] : 0) + d[2]]; return p; };
  var bp = zs(t, "buttPad"), T = bp && bp.p && bp.p.style === "thick" ? 20 : 7;
  var stk = H("bullpup/hel/stock/" + T, function () { try { return gsxHelStock(T); } catch (e) { gsxRErr("hel-stock", e); return null; } });
  put("body", cache("lower", gsxHelLower), "Lower receiver", "Polymer lower that holds the magazine well behind the grip, the fire control group and the trigger guard. The ejection port is on the right, and it can be switched to the left for a left-handed shooter.");
  if (stk && stk.stock) put("rear-hatch", stk.stock, "Buttstock", "Five-position polymer stock: the lever under its front sets the length of pull. A QD socket on each side takes a sling.");
  if (stk && stk.pad) put("butt-pad", stk.pad, null, T > 10 ? "Thick rubber pad: softer on the shoulder and a little more length of pull." : "Rubber pad at the back of the stock.");
  put("ejection-port-cover", cache("portcover", gsxHelPortCover), null, "Closes the spare port on the left. Swap it and the bolt to the other side and the rifle ejects to the left.");
  put("top-rail", cache("upper", gsxHelUpper), "Upper receiver and rail", "Aluminium upper with the full-length Picatinny rail on a narrow bridge over a window that is open right through. The charging handle rides in the window, where either hand reaches it.");
  put("takedown-pins", cache("pins", gsxHelPins), null, "Cross pins that hold the lower to the upper; pushed out, they let the rifle come apart for cleaning.");
  put("sling-swivels", cache("qd", gsxHelQd), "QD sling sockets", "Push-button QD sockets on both sides: one in the stock, three in the lower and one at the front of the handguard.");
  put("forend", cache("hg", gsxHelHg), "Handguard", "Polymer handguard with M-LOK slots on both sides and underneath, for a light, a grip or a hand stop. It is open at the front round the barrel; the knob there is the two-position gas regulator.");
  put("safety-selector", cache("selector", gsxHelSelector), null, "Ambidextrous lever above the grip, turned by the thumb between safe and fire.");
  put("mag-release", cache("magrel", gsxHelMagRel), null, "Ambidextrous paddle at the back of the magazine well: press it and the magazine drops free.");
  put("bolt-release", cache("boltrel", gsxHelBoltRel), null, "Lever under the lower behind the magazine: it holds the bolt open after the last round, and a push sends the bolt home.");
  // the riser that sits on the stock and the back of the lower
  var body = by("body");
  P.push({ key: "cheek-riser", name: "Cheek riser", group: body ? body.group : undefined, blurb: "Sits on the stock and the back of the lower and lifts the cheek to the height of the rail, so the eye lines up behind the sights.", geo: cache("riser", gsxHelRiser), explode: [-30, 70, 0], at: [0, 0, 0] });
  // grip, trigger, charging handle, barrel and muzzle: the Hellion's own, or the pick moved onto the Hellion
  if (gsxHelFac(t, "grip")) put("grip", cache("grip", gsxHelGrip), "Pistol grip", "BCM's Gunfighter Mod 3 grip: a near-vertical angle and a stippled panel on each side.");
  else mv("grip", [20, 0, 0]);
  var tr = zs(t, "trigger");
  if (!tr || tr.id === "bu-tr-factory") put("trigger", cache("trigger", gsxHelTrigger), null, "Curved blade inside the lower's guard. Its pull runs back along the trigger bar to the hammer pack behind the magazine.");
  else mv("trigger", [12, 0, 0]);
  if (gsxHelFac(t, "chargingHandle")) put("charging-handle", cache("ch", gsxHelCh), null, "Non-reciprocating handle in the window under the rail: it works from either side and stays still while the rifle fires.");
  else mv("charging-handle", [57, 27, 0]);
  if (gsxHelFac(t, "barrel")) put("barrel", cache("barrel", gsxHelBarrel));
  var mz = by("muzzle");
  if (mz && gsxHelFac(t, "muzzle")) mz.geo = cache("flash", gsxHelFlash);
  // parts inside the body moved clear of the Hellion's shape
  mv("magazine", [-22, 0, 0]); gsxHelMagSeat(by("magazine"), t); mv("trigger-pack", [-8, 21, 0]); mv("hammer", [-8, 21, 0]); mv("trigger-bar", [0, 16, 0]);
  var ck = by("cheek-piece");
  if (ck) { var cs = ck.product && ck.product.p && ck.product.p.style; mv("cheek-piece", cs === "riser" ? [0, 30, 0] : [-11, 0, 0]); }
  // what rides on the rail: up onto the Hellion's rail; the magnifier as far back as the rail goes, the optic with it
  var dY = G.railTop - 35, R0 = G.rail[0], R1 = G.rail[1];
  var slide = function (p, k, dx, lo, hi) {
    if (!p || !p.at) return null;
    var tv = p.travel || { min: 0, max: 0 }, off = (t.offsets && t.offsets[k]) || 0, o0 = Math.max(tv.min, Math.min(tv.max, off));
    var sp = gsxHelSpan(p), base = p.at[0] - o0 * 10 + dx;
    var mn = Math.ceil((lo - sp[0] - base) / 10), mx = Math.floor((hi - sp[1] - base) / 10);
    if (mn > mx) mn = mx = Math.round((mn + mx) / 2);
    var a0 = Math.min(mn, 0), a1 = Math.max(mx, 0), o1 = Math.max(a0, Math.min(a1, off));
    p.at = [base + o1 * 10, p.at[1] + dY, p.at[2]];
    if (p.travel) p.travel = { min: a0, max: a1 };
    return p;
  };
  var mg = by("magnifier"), op = by("optic"), dxO = 40;
  if (mg && mg.at) { var ms = gsxHelSpan(mg), tv = mg.travel || { min: 0, max: 0 }, of = (t.offsets && t.offsets.magnifier) || 0; dxO = R0 + 2 - (mg.at[0] - Math.max(tv.min, Math.min(tv.max, of)) * 10 + ms[0]); }
  slide(mg, "magnifier", dxO, R0, R1 - 20);
  slide(op, "optic", dxO, R0, R1 - 12);
  slide(by("laser"), "laser", 30, R0, R1 - 10);
  var rs = by("rear-sight"), fs = by("front-sight");
  if (rs && rs.at) rs.at = [G.sights[0], rs.at[1] + dY, rs.at[2]];
  if (fs && fs.at) fs.at = [G.sights[1], fs.at[1] + dY, fs.at[2]];
  if (gsxHelFac(t, "sights")) {
    if (rs) { rs.at = [G.sights[0], G.railTop, 0]; put("rear-sight", cache("rs", gsxHelRs), null, "Flip-up rear sight: a drum with five apertures that turns to bring the one you want to the top. It adjusts for windage and folds down onto the rail."); }
    if (fs) { fs.at = [G.sights[1], G.railTop, 0]; put("front-sight", cache("fs", gsxHelFs), null, "Flip-up front post in a ring hood at the front of the rail. Its wheel adjusts for elevation."); }
  }
  // a light or a grip on the handguard's M-LOK slots (right side and bottom)
  ["light", "foregrip"].forEach(function (k) {
    var r = by(k + "-rail"), p = by(k);
    if (!r || !r.at) return;
    var side = k === "light", x1 = Math.max(side ? 221 : 227, Math.min(side ? 301 : 298, r.at[0] + 26));
    var at1 = side ? [x1, G.mlokY, G.wHg] : [x1, -32, 0];
    var dd = [at1[0] - r.at[0], at1[1] - r.at[1], at1[2] - r.at[2]];
    r.at = at1;
    if (p && p.at) p.at = [p.at[0] + dd[0], p.at[1] + dd[1], p.at[2] + dd[2]];
  });
  // where the labels point: the platform's anchor builder run again on the moved parts
  var hasL = !!by("light"), hasF = !!by("foregrip");
  var fixed = { barrel: [372, 7.5, 0], forend: [270, -12, -G.wHg], trigger: [141, -46, 4] };
  if (!hasL) fixed.light = [261, G.mlokY, G.wHg + 6];
  if (!hasF) fixed.foregrip = [262, -38, 0];
  var na = null;
  try { na = typeof rT === "function" && typeof Aoe !== "undefined" ? rT(Aoe, P, { sides: { grip: "bottom", magazine: "bottom", muzzle: "top", buttPad: "rear", light: "right", foregrip: "bottom", chargingHandle: "top", cheekRiser: "top" },
    fixed: fixed, empty: { muzzle: [398, 14, 0], magazine: [-52, -80, 0], cheekRiser: [-180, 62, 0], optic: [115, G.railTop + 6, 0], magnifier: [45, G.railTop + 6, 0], sights: [-53, G.railTop + 6, 0], laser: [270, G.railTop + 6, 0] } }) : null; } catch (e) { gsxRErr("hel-anchors", e); }
  if (na) { for (var k in na) F[k] = na[k]; res.anchors = F; }
}
