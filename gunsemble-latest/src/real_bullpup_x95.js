// ---------- IWI Tavor X95 (XB16) drawn after IWI's operator manual (2026-12-28) ----------
// Shape and proportions only, no markings: never the barrel's "MADE IN USA" or calibre text, the magazine's logo or
// its maker's text, the receiver's lettering or serial, or the letters by the safety and the barrel locking
// indicator. IWI's X95 manual (P/N 08011021600, rev. E) draws the rifle's right side (8.7, p. 22) and left side (8.8,
// p. 24) as straight line drawings; at 600 dpi both measure 5.05 px a mm from the top rail (17 teeth 10.0 mm apart,
// slots 4.77 and teeth 5.23 mm) and the flash hider's 22.2 mm width, and they agree on length (695.9 and 696.2 mm from
// the pad to the flash hider's front), so IWI's 26.125 inches run from the pad to the muzzle face. x runs from the bolt
// face as on the bullpup platform (the 16.5-inch barrel measured from there ends at x 419.1), y from the bore: on the
// right view x = (px - 2133) / 5.05, y = (1602.75 - py) / 5.05. The drawings show: a rubber pad on a butt plate at the
// back of the polymer body; the top rail 56.6 mm over the bore, with a recess ahead of each folding sight (drawn up)
// that takes it folded; the ejection port with its deflector frame and the case deflector behind it (the left side
// has the port cover and its shield there); the cocking handle's slot on both sides with the handle on the left; the
// barrel locking indicator; two locking pins for the sear mechanism and one for the butt; swivel sleeves at the butt,
// the top rear and the front of the handguard; the handguard with seven vents under the rail, a cover over the 3 and
// 9 o'clock rails with slanted grooves, vents and a cover button, and a bottom cover; the grip whose guard covers the
// whole hand. Widths are estimates (no top view): body 48 mm, handguard 51, grip 29. Drawn only while the forend slot
// holds the X95's own forend; grip, trigger, sights and barrel each only while their slot holds the X95's part (or
// the platform's factory trigger); other picks are moved onto it.
var GSX_X95 = {
  id: "iwi-tavor-x95-16-5",
  railTop: 56.6, railPhase: -1.25,
  // toothed rail stretches (the gaps between them are the recesses the folded sights lie in)
  rails: [[-29.2, 41.7], [55, 294], [310.5, 339.7]],
  W: 24, wHg: 25.5,
  // the rubber pad, the butt plate and the body (points x, y, fillet); 0.6 mm seams between them
  pad: [[-240.6, 51.2, 0], [-245.4, 51.2, 8], [-242.8, -10, 0], [-245.6, -74.6, 10], [-240.6, -74.6, 0]],
  plate: [[-217.9, 51.2, 0], [-240.0, 51.2, 0], [-240.0, -74.6, 0], [-210.5, -74.6, 0], [-217.9, -2, 0]],
  body: [[-217.3, 51.2, 0], [199.2, 51.2, 0], [203.7, 24, 0], [221.7, 24, 1], [221.7, 8.3, 1], [185.7, 8.3, 0],
    [185.7, -23, 0], [12, -23, 0], [3, -23.6, 4], [-4, -32, 3], [-4, -53, 1], [-59, -53, 1.5], [-77, -76.5, 1.5],
    [-80.5, -80.2, 1.5], [-86, -77.6, 2], [-92, -75, 3], [-209.9, -74.6, 0], [-217.3, -2, 0]],
  // the band along the side from the step at y 39.2 down to this line stands 0.8 mm proud of the rest
  low: [[-218, 33, 0], [-190, 33, 6], [-176, 21, 6], [60, 21, 6], [72, 6, 6], [200, 6, 0], [200, -95, 0], [-218, -95, 0]],
  // the ejection port (right): its deflector frame and the opening; the case deflector behind it; the left side's
  // port cover and its shield with three screws
  frame: [-91, -4, -8, 17], port: [-87, -8, -4, 13.5], defl: [-133, -95, -6, 17], deflIn: [-128, -97, -2, 13],
  cover: [-95.8, -7.3, -4.6, 15.8], shield: [-128.5, -97.7, -4.6, 15.8], shieldScrews: [-118.8, -110, -102.3],
  // the cocking handle's slot (both sides), the handle on the left
  slot: [74, 218, 11.5, 26], ch: [199, 18.7],
  lock: [33.6, 14.7], lockPocket: [11, 54, -4.7, 38],
  // the locking pins (sear mechanism, butt) and the swivel sleeves (butt, top rear, handguard)
  pins: [[-200, 22, 7, 3], [-137, -48, 11, 3.4], [-102, -63, 8.5, 4]],
  sleeves: [[-175, -33, 8.5, "b"], [-1, 40, 8.5, "b"], [343.2, 12.5, 7, "h"]],
  screws: [[87.8, 39.2, 3.4], [177.5, 39.2, 3.4], [194, 30.8, 5.6]],
  magPanel: [-99, -12, -49, -23], magRelPocket: [142, 167, -31, -7.5], magRel: [145.6, 164.2, -28.3, -17.2],
  well: [-82, -8, -95, -12, 13.5],
  sel: [95.5, -19.2], selTip: [110.5, -14.5],
  // the handguard: the band under the rail, the vents in it, the cover (slanted rear edge), its grooves and vents,
  // the cover button, the bottom cover's ribs, the front swivel's boss
  hg: [[199.8, 51.2, 0], [338.5, 51.2, 1], [355.7, 24.5, 2], [355.7, -45.4, 2], [353.6, -47.6, 1.5], [351.4, -45.4, 1],
    [351.4, -36, 3], [347, -33.3, 2], [189, -33.3, 2], [186.3, -30, 1], [186.3, 7.7, 0], [222.3, 7.7, 0], [222.3, 24.6, 0],
    [204.3, 24.6, 0]],
  hgBand: 36.3, ledge: -19.2,
  vents: [242.3, 259.5, 276.5, 293.6, 310.6, 327.8, 344.3], ventY: [25, 33.3], ventW: 12.5,
  smallVents: [[208.2, 216.5], [220.3, 229]], smallY: [28.3, 32.5],
  coverPoly: [[229.4, 23.3, 0], [352, 23.3, 0], [352, -19.2, 0], [221.5, -19.2, 0]],
  grooves: [[239, 233.2], [277, 272.3], [289.3, 284.8], [302.7, 297.7], [314.3, 309.3], [326, 321], [337.5, 333]], grooveY: [-10, 14.2],
  rearGrooves: [[196.5, 190.7], [209, 202.3], [220.3, 214.8]], rearGrooveY: [-15.8, 4.2],
  lowVents: [237.7, 276, 288, 300, 312, 324, 336, 347.3], lowY: [-15.8, 2.5],
  button: [243.2, 267.3, -15, 16.7],
  ribs: [191.5, 203.7, 214.8, 246, 258.2, 270.3, 282, 294.3, 306.5, 318.7, 330.7, 342.7], ribY: [-33.3, -27.5],
  boss: [[280.5, 295.3, 35.6, 48.6], [336.5, 349.8, -2.5, 22]],
  // the grip and its guard (outside, then the opening for the hand), the trigger
  grip: [[57, -23, 0], [186, -23, 0], [186, -30, 1.5], [183, -35.5, 4], [175, -47.2, 0], [170, -59.7, 0], [160, -86.6, 0],
    [150, -111.3, 0], [141, -133, 7], [131, -143.8, 6], [120, -146.4, 3], [76, -146.4, 4], [65, -144.6, 4], [55.5, -140.5, 4],
    [50.5, -132, 5], [49.5, -120, 12], [52, -105, 15], [55, -87, 15], [60, -69, 10], [65, -57, 8], [67.2, -45, 6],
    [67.5, -33, 4], [63, -26.5, 3]],
  gripIn: [[113, -33, 2], [151, -33, 3], [158.4, -38, 4], [160.5, -46, 4], [155.8, -62, 0], [141.2, -98, 0], [130.2, -126, 5],
    [126, -134, 4], [93, -134, 5], [90.2, -126, 4], [90.6, -116, 0], [93.3, -102, 0], [96.6, -94, 3], [102.6, -86, 3],
    [103.4, -78, 3], [112, -70, 3], [120.2, -64.5, 2.5], [118, -60.5, 3], [111, -58, 3], [108, -50, 2], [108.3, -42, 3],
    [110.5, -36, 2]],
  gripScrew: [65, -80.5],
  trig: [[127, -28, 0], [142, -28, 0], [141.5, -35, 3], [137.6, -42, 5], [136.2, -50, 5], [137, -55, 3], [138.6, -59, 1],
    [137.5, -61.5, 0.8], [134.5, -60.5, 1], [131.3, -58, 3], [128.7, -54, 4], [127.1, -46, 3], [127.5, -38, 2]],
  // the folding sights' pivots (on the rail) and the sight line
  rsPivot: [9.5, 51.5], fsPivot: [333, 57.5]
};
function gsxX95On(t) { return !!t && t.firearmId === GSX_X95.id && gsxX95Fac(t, "forend"); }
// the bullpup platform's own pick lookup: true while the slot holds the copy made for the X95
function gsxX95Fac(t, slot) { var c = t && t.picks && typeof zs === "function" ? zs(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_X95.id); }
function gsxX95Sh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
function gsxX95Try(name, fn) { return gsxPs90Try("x95-" + name, fn); }
// the drawing is at IWI's size, so the generic size fit is not applied (hooks.py: Q2t)
function gsxX95FitPost(res, t, e) {
  if (t && t.id === "bullpup" && e === GSX_X95.id) return { applied: false, fit: null, reason: "Drawn after IWI's manual at IWI's size" };
  return null;
}
// a slab on both sides of a body of half-width w (fn(z0, z1, sg): the slab on side sg from z0 inside to z1 outside)
function gsxX95Both(w, a, b, fn) { return [fn(w - a, w + b, 1), fn(-w - b, -w + a, -1)]; }
// the half-width of the body's side at (x, y): the band between y 39.2 and its lower line stands proud
function gsxX95Side(x, y) {
  var G = GSX_X95;
  if (y > 39.2 || x > 199.5) return G.W - 0.8;
  var lo = x < -190 ? 33 : x < -176 ? 33 - 12 * gsxSm((x + 190) / 14) : x < 60 ? 21 : x < 72 ? 21 - 15 * gsxSm((x - 60) / 12) : 6;
  return y > lo ? G.W : G.W - 0.8;
}
// a round head standing h proud of the side at (x, y) on both sides
function gsxX95Heads(x, y, r, h, rr) {
  var S = GSXS, w = gsxX95Side(x, y);
  return gsxX95Both(w, 0.6, h, function (z0, z1) { return S.cyl("z", z0, z1, x, y, r, rr); });
}
// a hex socket screw head on side sg at face z
function gsxX95Hex(x, y, r, w, sg) {
  var S = GSXS, z0 = sg > 0 ? w - 0.6 : -w - 1.0, z1 = sg > 0 ? w + 1.0 : -w + 0.6;
  var hd = S.cyl("z", z0, z1, x, y, r, 0.5), q = r * 0.42;
  var zc = sg > 0 ? [w + 0.2, w + 3] : [-w - 3, -w - 0.2];
  var hex = { f: function (px, py, pz) {
      var dx = Math.abs(px - x), dy = Math.abs(py - y);
      var d = Math.max(dx * 0.866 + dy * 0.5, dy) - q;
      return Math.max(d, zc[0] - pz, pz - zc[1]);
    }, b: [x - q - 1, y - q - 1, zc[0] - 1, x + q + 1, y + q + 1, zc[1] + 1] };
  return S.sub(hd, 0.1, hex);
}
// the rubber pad and the butt plate that holds it
function gsxX95Butt() {
  var S = GSXS, G = GSX_X95;
  var pad = S.extrude(gsxX95Sh(G.pad), G.W - 0.4, function (x, y) { return y > 40 ? 7 : 4.5; });
  var pl = S.extrude(gsxX95Sh(G.plate), G.W, function (x, y) { return y > 40 ? 6 : 4; });
  // the plate's side panel, 0.6 mm down, open to the seam at the front
  var cuts = [];
  gsxX95Both(G.W, 0.6, 5, function (z0, z1) { cuts.push(S.box(-239.2, -205, -60, 34, z0, z1, 4)); });
  var plate = S.sub.apply(null, [pl, 0.4].concat(cuts));
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.35 ? null : [1, 0, 0.6, 0.12]; };
  return {
    pad: gsxRagSolid(gsxPart().sdf("rubber", pad, 0.5, { lip: 1.0, tex: function () { return [1, 0, 0.5, 0.2]; } }).out()),
    plate: gsxRagSolid(gsxPart().sdf("furniture", plate, 0.5, { lip: 1.2, tex: tex }).out())
  };
}
// the body: the shell from the butt plate to the handguard, with the port, the slot, the pockets, the well
function gsxX95Body() {
  var S = GSXS, G = GSX_X95, W = G.W;
  var main = S.extrude(gsxX95Sh(G.body), W, function (x, y) { return y > 44 ? 5 : y < -68 ? 4.5 : 3; });
  var lowSh = gsxX95Sh(G.low);
  var cuts = [];
  // the side below the band's lower line, 0.8 mm down
  gsxX95Both(W, 0.8, 5, function (z0, z1) { cuts.push(S.extrude(lowSh, (z1 - z0) / 2, 0, (z0 + z1) / 2)); });
  var fr = G.frame, po = G.port, de = G.defl, di = G.deflIn, sl = G.slot, lp = G.lockPocket, mp = G.magPanel, mr = G.magRelPocket, wl = G.well;
  // right: the port opening inside its frame, the case deflector's inner panel
  cuts.push(S.box(po[0], po[1], po[2], po[3], W - 6, W + 5, 2));
  cuts.push(S.box(di[0], di[1], di[2], di[3], W + 0.9, W + 5, 1.2));
  // the slot, the barrel lock's pocket, the magazine release's pocket and the well, on both sides
  var sy = (sl[2] + sl[3]) / 2, sr = (sl[3] - sl[2]) / 2;
  gsxX95Both(W, 6.5, 5, function (z0, z1) { cuts.push(S.box(sl[0], sl[1], sl[2], sl[3], z0, z1, sr - 0.01)); });
  gsxX95Both(W, 1.6, 5, function (z0, z1) { cuts.push(S.box(lp[0], lp[1], lp[2], lp[3], z0, z1, 8)); });
  gsxX95Both(W - 0.8, 1.0, 5, function (z0, z1) { cuts.push(S.box(mr[0], mr[1], mr[2], mr[3], z0, z1, 4)); });
  cuts.push(S.box(wl[0], wl[1], wl[2], wl[3], -wl[4], wl[4], 2));
  // the step under the rail
  gsxX95Both(W, 0.8, 5, function (z0, z1) { cuts.push(S.box(-218, 200.5, 39.2, 60, z0, z1, 0.4)); });
  var adds = [];
  // right: the deflector frame and the case deflector stand proud; left: the shield
  adds.push(S.sub(S.box(fr[0], fr[1], fr[2], fr[3], W - 2, W + 1.0, 2.5), 0.2, S.box(po[0], po[1], po[2], po[3], W - 7, W + 3, 2)));
  adds.push(S.box(de[0], de[1], de[2], de[3], W - 2, W + 1.4, 2.5));
  var sh = G.shield;
  adds.push(S.box(sh[0], sh[1], sh[2], sh[3], -W - 1.0, -W + 2, 2));
  // the panel over the magazine well's sides
  gsxX95Both(W - 0.8, 1, 0.6, function (z0, z1) { adds.push(S.box(mp[0], mp[1], mp[2], mp[3], z0, z1, 3)); });
  var body = S.blend(0.6, S.sub.apply(null, [main, 0.4].concat(cuts)), S.union.apply(null, adds));
  // the bolt carrier seen through the port, the op rod in the slots, the barrel locking indicator, screws
  var blk = [], stl = [];
  stl.push(S.sub(S.box(po[0] + 1, po[1] - 1, po[2] + 1, po[3] - 1, W - 7, W - 5.2, 1.2), 0.2, S.cyl("z", W - 8, W, -62, 4, 3.5, 0)));
  gsxX95Both(W - 4.6, 1.2, 0.2, function (z0, z1) { stl.push(S.box(sl[0] + 5, sl[1] - 7, sy - 4, sy + 4, z0, z1, 1.6)); });
  var lk = G.lock;
  gsxX95Both(W - 1.6, 0.6, 1.8, function (z0, z1, sg) {
    var knob = S.cyl("z", z0, z1, lk[0], lk[1], 12.3, 0.8);
    var zr = sg > 0 ? [z1 - 0.2, z1 + 1.2] : [z0 - 1.2, z0 + 0.2];
    var oval = S.box(lk[0] - 3.4, lk[0] + 3.4, lk[1] - 5.6, lk[1] + 5.6, zr[0], zr[1], 3.3);
    blk.push(S.blend(0.4, knob, oval));
  });
  G.screws.forEach(function (s) { var w = gsxX95Side(s[0], s[1] - 0.5); blk.push(gsxX95Hex(s[0], s[1], s[2], w, 1), gsxX95Hex(s[0], s[1], s[2], w, -1)); });
  G.shieldScrews.forEach(function (x) { blk.push(gsxX95Hex(x, 5.6, 2.6, W + 1.0, -1)); });
  blk.push(gsxX95Hex(-106, 5, 3, W + 1.4, 1));
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.35 ? null : [1, 0, 0.6, 0.12]; };
  var pt = gsxPart().sdf("furniture", body, 0.5, { lip: 1.2, tex: tex });
  gsxX95Each(pt, "steel", stl, 0.3, { lip: 0.9 });
  gsxX95Each(pt, "black", blk, 0.22, { lip: 0.9 });
  return gsxRagSolid(pt.out());
}
function gsxX95Each(pt, mat, list, h, opt) { list.forEach(function (s) { pt.sdf(mat, s, h, opt); }); return pt; }
// the handguard: band under the rail with its vents, the 3 and 9 o'clock covers, the bottom cover, the front lip
function gsxX95Hg(noRight) {
  var S = GSXS, G = GSX_X95, W = G.wHg;
  var hb = S.extrude(gsxX95Sh(G.hg), W, function (x, y) { return y > 40 ? 2.5 : y < -26 ? 4 : 2.5; });
  var cov = gsxX95Sh(G.coverPoly);
  var cuts = [], adds = [];
  // the band under the rail and the bottom cover sit back from the side
  gsxX95Both(W, 0.8, 5, function (z0, z1) { cuts.push(S.box(195, 360, G.hgBand, 60, z0, z1, 0.4)); });
  gsxX95Both(W, 1.2, 5, function (z0, z1) { cuts.push(S.box(180, 350.6, -60, G.ledge, z0, z1, 0.4)); });
  // the hollow round the barrel and the gas piston, and the hole for the barrel in the front face
  cuts.push(S.box(192, 350, -14.5, 31, -W + 2.6, W - 2.6, 3), S.cyl("x", 340, 362, 0, 0, 9.2, 0.6));
  // three vents on each side of the front face
  [-1, 1].forEach(function (sg) { [-13, -2, 9].forEach(function (y) { cuts.push(S.box(349, 362, y, y + 7.5, sg * 18.5 - 2.2, sg * 18.5 + 2.2, 1.6)); }); });
  // vents under the rail and the two small ones behind them, through the side
  G.vents.forEach(function (x) { gsxX95Both(W, 4, 5, function (z0, z1) { cuts.push(S.box(x - G.ventW / 2, x + G.ventW / 2, G.ventY[0], G.ventY[1], z0, z1, 3)); }); });
  G.smallVents.forEach(function (v) { gsxX95Both(W, 4, 5, function (z0, z1) { cuts.push(S.box(v[0], v[1], G.smallY[0], G.smallY[1], z0, z1, 2.05)); }); });
  // the grooves behind the cover, 1 mm deep
  G.rearGrooves.forEach(function (g) { gsxX95Both(W, 0, 0, function (z0, z1, sg) { cuts.push(S.capsule(g[1], G.rearGrooveY[0], sg * (W + 0.9), g[0], G.rearGrooveY[1], sg * (W + 0.9), 1.9)); }); });
  // the cover's lower vents go through the side into the hollow
  G.lowVents.forEach(function (x) { if (x > G.button[0] - 2 && x < G.button[1] + 2) return; gsxX95Both(W, 4, 5, function (z0, z1) { cuts.push(S.box(x - 2.75, x + 2.75, G.lowY[0], G.lowY[1], z0, z1, 2.7)); }); });
  var body = S.sub.apply(null, [hb, 0.4].concat(cuts));
  // the covers: plates 1.4 mm thick on the sides with a slanted rear edge, their grooves and vents, the button
  var mk = function (sg) {
    var z0 = sg > 0 ? W - 0.8 : -W - 0.6, z1 = sg > 0 ? W + 0.6 : -W + 0.8;
    var c = S.extrude(cov, 0.7, 0.4, (z0 + z1) / 2);
    var cc = [];
    G.grooves.forEach(function (g) { cc.push(S.capsule(g[1], G.grooveY[0], sg * (W + 1.5), g[0], G.grooveY[1], sg * (W + 1.5), 1.9)); });
    G.lowVents.forEach(function (x) { if (x > G.button[0] - 2 && x < G.button[1] + 2) return; cc.push(S.box(x - 2.75, x + 2.75, G.lowY[0], G.lowY[1], Math.min(z0, z1) - 4, Math.max(z0, z1) + 1, 2.7)); });
    var b = G.button;
    var btn = S.box(b[0], b[1], b[2], b[3], sg > 0 ? z1 - 0.5 : z0 - 1.2, sg > 0 ? z1 + 1.2 : z0 + 0.5, 3.5);
    return S.blend(0.3, S.sub.apply(null, [c, 0.25].concat(cc)), btn);
  };
  if (!noRight) adds.push(mk(1));
  adds.push(mk(-1));
  // the bottom cover's ribs and the two bosses (under the rail; the front swivel's)
  G.ribs.forEach(function (x) { gsxX95Both(W - 1.2, 0.6, 1.0, function (z0, z1) { adds.push(S.box(x - 1.5, x + 1.5, G.ribY[0] + 0.4, G.ribY[1], z0, z1, 0.7)); }); });
  var bs = G.boss;
  gsxX95Both(W - 0.8, 0.6, 1.0, function (z0, z1) { adds.push(S.box(bs[0][0], bs[0][1], bs[0][2], bs[0][3], z0, z1, 1.2)); });
  gsxX95Both(W, 0.6, 1.1, function (z0, z1) { adds.push(S.box(bs[1][0], bs[1][1], bs[1][2], bs[1][3], z0, z1, 3)); });
  var hg = S.blend(0.4, body, S.union.apply(null, adds));
  // the front swivel's socket goes into the boss
  var sv = G.sleeves[2];
  hg = S.sub(hg, 0.2, S.cyl("z", -W - 3, W + 3, sv[0], sv[1], sv[2] - 0.3, 0));
  var b = G.button;
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    if (x > b[0] + 2 && x < b[1] - 2 && y > b[2] + 2 && y < 1 && Math.abs(z) > W + 1.4) return [2, 0, 2.6, 0.7];
    return [1, 0, 0.6, 0.12];
  };
  return gsxRagSolid(gsxPart().sdf("furniture", hg, 0.5, { lip: 1.2, tex: tex }).out());
}
// the 3 o'clock rail under the right cover, bared when a light rides on it
function gsxX95SideRail() {
  var G = GSX_X95, g = Gr(262, 346, G.wHg - 0.2, { phase: -1.25, neck: 6, roll: 90 });
  g.translate(0, 2, 0);
  return gsxRagSolid(gsxPart().kit("metal", g).out());
}
// the top rail: three toothed stretches, the recesses between them, the rear lip
function gsxX95Rail() {
  var S = GSXS, G = GSX_X95, Y = G.railTop;
  var pt = gsxPart();
  G.rails.forEach(function (r) { pt.kit("metal", Gr(r[0], r[1], Y, { phase: G.railPhase, neck: 9.6 })); });
  var low = [S.box(G.rails[0][1] - 0.5, G.rails[1][0] + 0.5, 47, 48.3, -7.8, 7.8, 0.4), S.box(G.rails[1][1] - 0.5, G.rails[2][0] + 0.5, 47, 48.3, -7.8, 7.8, 0.4),
    S.box(-31.7, G.rails[0][0] + 0.6, 46.7, 55.8, -10.6, 10.6, 1.0)];
  gsxX95Each(pt, "metal", low, 0.3, { lip: 0.8 });
  return gsxRagSolid(pt.out());
}
// the grip with its full guard
function gsxX95Grip() {
  var S = GSXS, G = GSX_X95;
  var out = gsxX95Sh(G.grip), hole = gsxX95Sh(G.gripIn);
  var wf = function (x, y) { return 10 + 4.5 * gsxSm((100 - x) / 12); };
  var g0 = S.sub(S.extrude(out, wf, function (x, y) { return 4.5; }), 0.6, S.extrude(hole, 20, 0));
  var d2 = function (x, y) { return Math.max(out.d(x, y), -hole.d(x, y)); };
  var pan = function (x, y) { return y < -48 && y > -130 && x < 98 && d2(x, y) < -3.2; };
  var g1 = { f: function (x, y, z) { var d = g0.f(x, y, z); if (Math.abs(z) > 11 && x < 100 && y < -46 && y > -132) d += 0.6 * gsxSm((-d2(x, y) - 2.8) / 0.6) * gsxSm((y + 132) / 1.2) * gsxSm((-46 - y) / 1.2) * gsxSm((100 - x) / 1.2); return d / 1.1; }, b: g0.b };
  var gs = G.gripScrew, scr = [gsxX95Hex(gs[0], gs[1], 2.6, 13.9, 1), gsxX95Hex(gs[0], gs[1], 2.6, 13.9, -1)];
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) > 0.45 && pan(x, y)) return [1, 0, 1.1, 0.55];
    return Math.abs(nz) < 0.3 ? null : [1, 0, 0.6, 0.12];
  };
  return gsxRagSolid(gsxX95Each(gsxPart().sdf("furniture", g1, 0.45, { lip: 1.2, tex: tex }), "steel", scr, 0.22, { lip: 0.8 }).out());
}
function gsxX95Trigger() {
  return gsxRagSolid(gsxPart().sdf("black", GSXS.extrude(gsxX95Sh(GSX_X95.trig, 0.2), 3.2, 1.1), 0.22, { lip: 0.8 }).out());
}
// the safety lever on both sides: a disc on the pivot and a tab, here at safe
function gsxX95Selector() {
  var S = GSXS, G = GSX_X95, c = G.sel, tp = G.selTip, P = [], w = G.W - 0.8;
  var tab = gsxX95Sh([[c[0], c[1] + 5.5, 2], [tp[0] + 1.5, tp[1] + 2.6, 2.2], [tp[0] + 1.2, tp[1] - 3.0, 2.2], [c[0] + 2, c[1] - 6, 3]], 0.2);
  [1, -1].forEach(function (sg) {
    var a = S.cyl("z", sg > 0 ? w - 0.5 : -w - 2.2, sg > 0 ? w + 2.2 : -w + 0.5, c[0], c[1], 8.4, 0.9);
    var b = S.extrude(tab, 1.0, 0.45, sg * (w + 2.2));
    P.push(S.blend(0.7, a, b));
  });
  return gsxRagSolid(gsxX95Each(gsxPart(), "black", P, 0.22, { lip: 0.8 }).out());
}
// the magazine release's levers, ribbed, at the front of the guard
function gsxX95MagRel() {
  var S = GSXS, G = GSX_X95, m = G.magRel, w = G.W - 1.0, P = [];
  [1, -1].forEach(function (sg) {
    var z0 = sg > 0 ? w - 0.5 : -w - 2.4, z1 = sg > 0 ? w + 2.4 : -w + 0.5;
    var lv = S.box(m[0], m[1], m[2], m[3], z0, z1, 1.6);
    P.push({ f: function (x, y, z) { var d = lv.f(x, y, z); if (sg * z > w + 1.6) d += 0.25 * (1 - Math.cos((x - m[0]) * Math.PI * 2 / 1.6)) * 0.5; return d; }, b: lv.b });
  });
  return gsxRagSolid(gsxX95Each(gsxPart(), "black", P, 0.2, { lip: 0.8 }).out());
}
// the left side's ejection port cover
function gsxX95PortCover() {
  var S = GSXS, G = GSX_X95, c = G.cover, W = G.W;
  return gsxRagSolid(gsxPart().sdf("furniture", S.box(c[0], c[1], c[2], c[3], -W - 1.0, -W + 2, 2), 0.35, { lip: 1.0 }).out());
}
// the locking pins' heads on both sides
function gsxX95Pins() {
  var S = GSXS, G = GSX_X95, P = [];
  G.pins.forEach(function (p, i) {
    gsxX95Heads(p[0], p[1], p[2], 1.2, 0.6).forEach(function (h, k) {
      var sg = k === 0 ? 1 : -1, w = gsxX95Side(p[0], p[1]);
      var zr = sg > 0 ? [w + 0.4, w + 3] : [-w - 3, -w - 0.4];
      var pin = S.cyl("z", zr[0], zr[1], p[0], p[1], p[3], 0);
      P.push(S.sub(h, 0.2, pin));
      P.push(S.cyl("z", sg > 0 ? w - 0.5 : -w - 0.8, sg > 0 ? w + 0.8 : -w + 0.5, p[0], p[1], p[3] - 0.5, 0.3));
    });
  });
  return gsxRagSolid(gsxX95Each(gsxPart(), "black", P, 0.22, { lip: 0.8 }).out());
}
// the swivel sleeves: steel cups in the butt, the top rear and the handguard's front
function gsxX95Sleeves() {
  var S = GSXS, G = GSX_X95, P = [];
  G.sleeves.forEach(function (q) {
    var w = q[3] === "h" ? G.wHg + 1.1 : gsxX95Side(q[0], q[1]);
    [1, -1].forEach(function (sg) {
      var z0 = sg * (w - 5), z1 = sg * (w + 0.4), lo = Math.min(z0, z1), hi = Math.max(z0, z1);
      var cup = S.sub(S.cyl("z", lo, hi, q[0], q[1], q[2], 0.5), 0.2, S.cyl("z", lo + (sg > 0 ? 1.5 : -2), hi + (sg > 0 ? 2 : -1.5), q[0], q[1], q[2] - 2.4, 0));
      P.push(cup);
      P.push(S.cyl("z", sg > 0 ? w - 4.6 : -w + 3.2, sg > 0 ? w - 3.2 : -w + 4.6, q[0], q[1], q[2] - 2.4, 0.3));
    });
  });
  return gsxRagSolid(gsxX95Each(gsxPart(), "steel", P, 0.25, { lip: 0.9 }).out());
}
// the cocking handle on the left: its knob out of the slot's front end
function gsxX95Ch() {
  var S = GSXS, G = GSX_X95, c = G.ch, W = G.W;
  var stem = S.box(c[0] - 9, c[0] + 9, c[1] - 4.2, c[1] + 4.2, -W - 3, -W + 6, 1.6);
  var knob = S.cyl("z", -W - 15, -W - 2, c[0], c[1], 6.3, 2.2);
  return gsxRagSolid(gsxPart().sdf("black", S.blend(1.2, stem, knob), 0.28, { lip: 0.9 }).out());
}
// the barrel from the trunnion to the threads under the flash hider
function gsxX95Barrel() {
  var pr = [[-14, 0], [-14, 12.5], [40, 12.5], [44, 9.6], [340, 9.6], [348, 7.65], [403.8, 7.65], [404.4, 6.3], [419.1, 6.3], [419.7, 0]];
  var S = GSXS, sh = S.revolveX(gsxShape(pr.map(function (p) { return [p[0], p[1], 0]; }), 0, 0.25), 0, 0);
  return gsxRagSolid(gsxPart().sdf("steel", S.sub(sh, 0, S.cyl("x", 395, 425, 0, 0, 2.9, 0)), 0.3, { lip: 1.0 }).out());
}
// a sight's SDF turned about its pivot by 90 degrees (folded): dir -1 folds forward (the rear), +1 back (the front)
function gsxX95Fold(s, pv, dir) {
  var c = s.b;
  var map = function (x, y) { return dir < 0 ? [pv[0] - (y - pv[1]), pv[1] + (x - pv[0])] : [pv[0] + (y - pv[1]), pv[1] - (x - pv[0])]; };
  var fw = function (x, y) { var dx = x - pv[0], dy = y - pv[1]; return dir < 0 ? [pv[0] + dy, pv[1] - dx] : [pv[0] - dy, pv[1] + dx]; };
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  [[c[0], c[1]], [c[3], c[1]], [c[0], c[4]], [c[3], c[4]]].forEach(function (q) { var r = fw(q[0], q[1]); x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[0]); y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[1]); });
  return { f: function (x, y, z) { var p = map(x, y); return s.f(p[0], p[1], z); }, b: [x0, y0, c[2], x1, y1, c[5]] };
}
// IWI's folding rear sight, drawn about its part's at (the pivot): the plate with the aperture and its eyepiece
function gsxX95Rs(folded) {
  var S = GSXS, G = GSX_X95, p = G.rsPivot;
  var L = function (x, y) { return [x - p[0], y - p[1]]; };
  var pv = S.cyl("z", -6.5, 6.5, 0, 0, 4.4, 0.6);
  var a = L(8.3, 53), b = L(11.7, 101.7), e = L(4.2, 90.8), f = L(8.6, 96.7), hc = L(0, 93.7);
  var plate = S.box(a[0], b[0], a[1], b[1], -7.5, 7.5, 1.0);
  var eye = S.cyl("x", e[0], f[0], hc[1], 0, 4.2, 0.8);
  var sh = S.sub(S.blend(0.8, plate, eye, pv), 0.2, S.cyl("x", e[0] - 1, b[0] + 1, hc[1], 0, 1.4, 0), S.box(a[0] - 1, b[0] + 1, a[1] + 6, hc[1] - 7, -4.5, 4.5, 2.5));
  var s = folded ? gsxX95Fold(sh, [0, 3.5], -1) : sh;
  return gsxRagSolid(gsxPart().sdf("black", s, 0.22, { lip: 1.0 }).out());
}
// IWI's folding front sight about its pivot: the post, the housing of the two discs and the blade on top
function gsxX95Fs(folded) {
  var S = GSXS, G = GSX_X95, p = G.fsPivot;
  var L = function (x, y) { return [x - p[0], y - p[1]]; };
  var a = L(330, 55.6), b = L(335.6, 69.4), c = L(323, 69.4), d = L(335.6, 84.7), e = L(327.4, 84.7), f = L(331, 95.4), dc = L(330, 79);
  var post = S.box(a[0], b[0], a[1] - 2, b[1] + 1, -5.5, 5.5, 1.0);
  var house = S.box(c[0], d[0], c[1], d[1], -5, 5, 1.4);
  var blade = S.box(e[0], f[0], e[1] - 1, f[1], -1.1, 1.1, 0.5);
  var discs = S.cyl("z", -6.2, 6.2, dc[0], dc[1], 3.9, 0.6);
  var pv = S.cyl("z", -6, 6, 0, 0, 3.6, 0.5);
  var sh = S.blend(0.7, post, house, blade, discs, pv);
  var s = folded ? gsxX95Fold(sh, [0, -2.5], 1) : sh;
  // the windage screw stays on the rail's front
  var scr = S.cyl("z", G.wHg - 1.4, G.wHg + 0.2, L(332, 44.4)[0], L(332, 44.4)[1], 2.6, 0.5);
  return gsxRagSolid(gsxPart().sdf("black", s, 0.22, { lip: 1.0 }).sdf("steel", scr, 0.2, { lip: 0.8 }).out());
}
// the x extent of a part's geometry about its at
function gsxX95Span(p) {
  var x0 = 1e9, x1 = -1e9;
  (p.geo || []).forEach(function (it) { var g = it.geo; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); x0 = Math.min(x0, g.boundingBox.min.x); x1 = Math.max(x1, g.boundingBox.max.x); });
  return x0 < x1 ? [x0, x1] : [0, 0];
}
function gsxX95Post(res, t) {
  if (!res || !res.parts || !gsxX95On(t)) return;
  var G = GSX_X95, P = res.parts, F = res.anchors || {};
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, name, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (name) p.name = name; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("bullpup/x95/" + k, function () { return gsxX95Try(k, fn); }); };
  var mv = function (k, d) { var p = by(k); if (p) p.at = [(p.at ? p.at[0] : 0) + d[0], (p.at ? p.at[1] : 0) + d[1], (p.at ? p.at[2] : 0) + d[2]]; return p; };
  var bt0 = H("bullpup/x95/butt", function () { try { return gsxX95Butt(); } catch (e) { gsxRErr("x95-butt", e); return null; } });
  var lightOn = !!by("light");
  put("body", cache("body", gsxX95Body), "Body", "Reinforced polymer body: the action, the magazine well behind the grip and the sear mechanism all sit in it. The ejection port is on the right, with the deflector frame round it and the case deflector behind; port, deflector and cocking handle move to the left for a left-handed shooter.");
  if (bt0 && bt0.plate) put("rear-hatch", bt0.plate, "Butt", "The back of the body. A locking pin pushed through from the right lets it come off, and the bolt carrier and the piston slide out of the back for cleaning.");
  if (bt0 && bt0.pad) put("butt-pad", bt0.pad, null, "Rubber recoil pad, part of the butt.");
  put("ejection-port-cover", cache("portcover", gsxX95PortCover), null, "Closes the port on the left. With the bolt and the deflector moved across, the port opens on the left and this cover goes to the right.");
  put("top-rail", cache("rail", gsxX95Rail), "Top rail", "Full-length aluminium Picatinny rail on the body and the handguard. The folding sights lie in the two recesses ahead of them.");
  put("takedown-pins", cache("pins", gsxX95Pins), "Locking pins", "Two pins hold the sear mechanism in the body and a third holds the butt. Each is pushed through from the right and stops before it comes out.");
  put("sling-swivels", cache("sleeves", gsxX95Sleeves), "Swivel sleeves", "Sockets for the quick-detach sling swivels that come with the rifle: one at the butt, one at the top rear and one at the front of the handguard, on both sides.");
  put("forend", cache(lightOn ? "hg-l" : "hg", function () { return gsxX95Hg(lightOn); }), "Handguard", "Polymer handguard with vents under the rail. Covers with slanted grooves and vents sit over the short Picatinny rails at 3 and 9 o'clock, and a bottom cover over the one at 6; press a cover's button to slide it off.");
  put("safety-selector", cache("selector", gsxX95Selector), "Safety", "Two-position safety (safe, semi) above the grip, on both sides.");
  put("mag-release", cache("magrel", gsxX95MagRel), "Magazine release", "Ribbed levers on both sides at the front of the guard, where the trigger finger reaches them: press one and the magazine drops free.");
  if (gsxX95Fac(t, "grip")) put("grip", cache("grip", gsxX95Grip), "Grip with full guard", "IWI's grip whose guard closes round the whole firing hand. IWI also sells a grip with a traditional trigger guard.");
  else mv("grip", [20, 0, 0]);
  var tr = zs(t, "trigger");
  if (!tr || tr.id === "bu-tr-factory") put("trigger", cache("trigger", gsxX95Trigger), null, "Curved blade inside the guard. A bar in the side of the body carries its pull back to the sear mechanism behind the magazine.");
  else mv("trigger", [12, 0, 0]);
  put("charging-handle", cache("ch", gsxX95Ch), "Cocking handle", "Knob on the left at the front of the slot; it can be moved to the right side.");
  if (gsxX95Fac(t, "barrel")) { put("barrel", cache("barrel", gsxX95Barrel)); mv("muzzle", [2.2, 0, 0]); }
  // the magazine as the drawing seats it (10 mm further back and 3.5 mm higher than the platform's place)
  mv("magazine", [-10, 3.5, 0]);
  // the cocking handle's rod out to the handle; the bolt carrier stop flush under the body behind the well
  mv("charging-rod", [58, 0, 0]); mv("bolt-release", [-6, 7.5, 0]); mv("trigger-bar", [0, 21, 0]);
  // what rides on the rail: up onto the X95's rail, between the sights
  var dY = G.railTop - 35, R0 = 16, R1 = 290;
  var slide = function (p, k, dx, lo, hi) {
    if (!p || !p.at) return null;
    var tv = p.travel || { min: 0, max: 0 }, off = (t.offsets && t.offsets[k]) || 0, o0 = Math.max(tv.min, Math.min(tv.max, off));
    var sp = gsxX95Span(p), base = p.at[0] - o0 * 10 + dx;
    var mn = Math.ceil((lo - sp[0] - base) / 10), mx = Math.floor((hi - sp[1] - base) / 10);
    if (mn > mx) mn = mx = Math.round((mn + mx) / 2);
    var a0 = Math.min(mn, 0), a1 = Math.max(mx, 0), o1 = Math.max(a0, Math.min(a1, off));
    p.at = [base + o1 * 10, p.at[1] + dY, p.at[2]];
    if (p.travel) p.travel = { min: a0, max: a1 };
    return p;
  };
  var mg = by("magnifier"), op = by("optic");
  slide(mg, "magnifier", 0, R0, R1);
  slide(op, "optic", 0, R0, R1);
  slide(by("laser"), "laser", 0, R0, R1);
  var rs = by("rear-sight"), fs = by("front-sight"), fold = !!(op || mg);
  if (gsxX95Fac(t, "sights")) {
    if (rs) { rs.at = [G.rsPivot[0], G.rsPivot[1], 0]; put("rear-sight", cache(fold ? "rs-f" : "rs", function () { return gsxX95Rs(fold); }), "Rear sight", "IWI's folding aperture sight at the back of the rail. It adjusts for windage and folds forward into the rail's recess" + (fold ? ", as here under the optic." : ".")); }
    if (fs) { fs.at = [G.fsPivot[0], G.fsPivot[1], 0]; put("front-sight", cache(fold ? "fs-f" : "fs", function () { return gsxX95Fs(fold); }), "Front sight", "IWI's folding front blade with a tritium dot. Two discs under it set the elevation and centre the dot; it folds back into the rail" + (fold ? ", as here under the optic." : ".")); }
  } else {
    if (rs && rs.at) rs.at = [Math.max(R0, rs.at[0]), rs.at[1] + dY, rs.at[2]];
    if (fs && fs.at) fs.at = [Math.min(R1, fs.at[0]), fs.at[1] + dY, fs.at[2]];
  }
  // a light on the 3 o'clock rail with its cover off, a grip under the bottom cover's rail
  var lr = by("light-rail"), li = by("light");
  if (lr && lr.at) {
    var x1 = Math.max(272, Math.min(330, lr.at[0])), at1 = [x1, 2, G.wHg], dd = [at1[0] - lr.at[0], at1[1] - lr.at[1], at1[2] - lr.at[2]];
    lr.geo = cache("siderail", gsxX95SideRail); lr.at = [0, 0, 0];
    // the light's bezel at the handguard's front (the platform's light hangs its tube above the clamp)
    if (li && li.at) { li.at = [li.at[0] + dd[0], li.at[1] + dd[1], li.at[2] + dd[2]]; var ls = gsxX95Span(li), ltv = li.travel || { min: 0, max: 0 }, lo = Math.max(ltv.min, Math.min(ltv.max, (t.offsets && t.offsets.light) || 0)); li.at[0] = 352 - ls[1] + lo * 10; }
  }
  var fr = by("foregrip-rail"), fg = by("foregrip");
  if (fr && fr.at) {
    var xf = Math.max(232, Math.min(320, fr.at[0])), atf = [xf, -33.3, 0], df = [atf[0] - fr.at[0], atf[1] - fr.at[1], atf[2] - fr.at[2]];
    fr.at = atf; if (fg && fg.at) fg.at = [fg.at[0] + df[0], fg.at[1] + df[1], fg.at[2] + df[2]];
  }
  // where the labels point: the platform's anchor builder run again on the moved parts
  var hasL = !!li, hasF = !!fg;
  var fixed = { barrel: [380, 7.8, 0], forend: [300, -5, -G.wHg], trigger: [133, -50, 3] };
  if (!hasL) fixed.light = [300, 2, G.wHg + 6];
  if (!hasF) fixed.foregrip = [280, -36, 0];
  var na = null;
  try { na = typeof rT === "function" && typeof Aoe !== "undefined" ? rT(Aoe, P, { sides: { grip: "bottom", magazine: "bottom", muzzle: "top", buttPad: "rear", light: "right", foregrip: "bottom", chargingHandle: "top" },
    fixed: fixed, empty: { muzzle: [430, 14, 0], magazine: [-30, -100, 0], optic: [130, G.railTop + 6, 0], magnifier: [60, G.railTop + 6, 0], sights: [10, G.railTop + 30, 0], laser: [260, G.railTop + 6, 0] } }) : null; } catch (e) { gsxRErr("x95-anchors", e); }
  if (na) { for (var k in na) F[k] = na[k]; res.anchors = F; }
}
