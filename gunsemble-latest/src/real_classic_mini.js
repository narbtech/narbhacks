// ---------- Ruger Mini-14 Ranch (model 5817) drawn after Ruger's photo (2026-12-28) ----------
// Shape and proportions only, no markings: never the receiver's maker, model or serial lettering, the barrel's
// lettering or the magazine's printed text. Ruger's straight right-side product photo of the 5817 (1500 x 360, from
// the model's spec-sheet page) measures 1.4236 px a mm from Ruger's 37.50 in overall length (butt pad to muzzle,
// 1356 px). x runs from the bolt face (the 18.5 in barrel measured from there ends at the muzzle), y from the bore:
// x = (px - 764) / 1.4236, y = (88.5 - py) / 1.4236. The classic platform draws an M1A; the Mini-14 is smaller and
// different throughout: a stainless receiver with Ruger's integral scope mounts and a ghost ring on its heel, the
// operating slide on the right with its handle block at the front of the port, a black synthetic stock with a
// pistol-grip wrist and moulded checkering on the grip and the forend, a vented black handguard with a skirt over the
// slide's arm, a stainless gas block with the front swivel under it, a protected blade front sight, a stainless guard
// with the safety in its front, and a 20-round magazine that leans forward. Widths are estimates (no top view). Drawn
// while the stock slot holds Ruger's own stock (the stock and the rest belong together); the size fit is skipped.
// Ruger's owner's manual for the Mini-14 (its exploded view and parts list) settled what the photo can't show: the gas
// block is a top and a bottom half held by four screws, the gas cylinder fixed in it, the slide's spring on a guide rod.
var GSX_MINI = {
  id: "ruger-mini-14-ranch-5817",
  // stock side outline, butt pad joint (top) round the comb, wrist and forend to the pad joint (bottom)
  stock: [[-465.0, -45.3], [-424.3, -41.8], [-382.1, -38.3], [-340.0, -34.8], [-297.8, -31.3], [-269.7, -29.2], [-257.0, -27.8, 4],
    [-248.7, -28.8], [-241.6, -32.7], [-232.0, -36.4, 6], [-220.0, -35.8], [-213.5, -34.1], [-199.5, -29.2], [-185.4, -24.9], [-171.4, -21.4],
    [-160.0, -19.6, 4], [-153.0, -19.3], [139.8, -19.3, 1.5], [158.8, -9.5, 2], [243.7, -9.5, 1.5], [243.7, -42.5, 3], [222.0, -43.2], [148.2, -43.2],
    [106.1, -43.9], [74.5, -44.6], [53.4, -46.7], [25.3, -49.5], [12.0, -53.5, 5], [-2.0, -60.0, 6], [-59.0, -60.8], [-101.2, -61.0], [-157.3, -62.2],
    [-171.4, -63.6], [-185.4, -68.5], [-199.5, -76.9], [-213.5, -92.4], [-220.6, -106.4, 4], [-227.6, -112.7, 3], [-241.6, -113.4, 3],
    [-255.7, -107.8, 5], [-262.7, -95.2, 4], [-269.7, -91.0, 8], [-283.8, -97.3], [-311.9, -109.2], [-340.0, -121.2], [-368.1, -133.1],
    [-396.2, -145.8], [-424.3, -157.7], [-438.3, -163.3], [-452.4, -166.1, 3], [-465.0, -166.1]],
  padX: -465.0,
  pad: [[-465.0, -45.3], [-471.0, -45.3, 3], [-478.4, -48.1, 2], [-481.6, -54.0, 4], [-482.6, -62.0, 6], [-480.5, -71.3], [-478.4, -92.7],
    [-476.3, -109.4], [-474.2, -125.7], [-472.0, -152.1, 4], [-469.0, -163.5, 3], [-466.5, -166.1], [-465.0, -166.1]],
  ribs: [-150.5, -76.0, 3.9],   // the pad's grooves across its back: from y, to y, pitch
  // moulded checkering on both sides: the grip panel and the forend panel (each with Ruger's pointed front)
  gripPanel: [[-254.3, -92.4], [-226.2, -101.7], [-212.1, -81.8], [-198.1, -65.5], [-179.4, -57.2], [-188.7, -49.0], [-177.0, -44.4],
    [-165.3, -31.4], [-188.7, -35.6], [-235.5, -51.4], [-251.9, -72.5]],
  // the forend's panel, traced on the photo by its texture: its top follows the skirt, both ends notched
  forePanel: [[57.0, -21.9], [139.0, -21.9], [146.0, -19.3], [158.0, -14.6], [164.0, -12.8], [230.8, -12.8], [218.0, -22.5], [232.5, -34.4],
    [48.0, -34.4], [64.5, -28.0]],
  // receiver side outline (stainless): heel, rear sight seat, rear mount, port top, bolt-lock pin, ring with the front mount
  rcv: [[-153.0, -19.3], [-151.7, -19.3, 1], [-148.9, -16.5], [-146.1, -10.9], [-143.3, -0.4, 2], [-140.5, 1.1], [-134.9, 1.8], [-115.2, 3.9, 1],
    [-92.5, 4.6], [-89.9, 12.3, 1.5], [-81.5, 15.1, 1], [-68.8, 15.1, 1], [-64.6, 11.6], [-60.4, 8.1, 1], [2.0, 8.1, 1], [2.8, 15.8, 1],
    [15.5, 15.8, 1], [19.0, 13.0, 1], [27.4, 13.0, 1], [27.4, -19.3]],
  wRcv: 13.2,
  port: [-90.6, -61.1, -6.0, 3.9],
  mounts: [[-81.5, -68.8, 15.1], [2.8, 15.5, 15.8]],
  boltLock: [-37.2, 10.9],
  // operating slide on the right: the tail along the receiver, the handle block at the front of the port, the arm
  tail: [-124.3, -22.5, -12.4, -6.7],
  block: [[-22.5, -12.4], [-22.5, 6.5, 1.5], [-17.5, 10.6, 2], [-5.6, 11.6, 1.5], [0.6, 9.4, 1], [27.4, 9.4, 1], [27.4, -12.4]],
  zSl: [13.0, 18.2], zBlk: [12.6, 21.0],
  knob: [-19.0, -4.0, -9.5, 2.5, 21.0, 27.5],
  arm: [27.4, 222.0, -18.0, -11.5, 9.5, 14.5],
  // handguard (black synthetic) with its skirt over the slide's arm, the four vents and the band at its front
  hg: [[19.0, 13.7], [95.5, 14.4], [165.8, 13.4], [235.5, 13.4, 1], [235.5, -8.8, 1], [158.8, -8.8, 1.5], [139.8, -20.3, 1.5], [28.1, -20.3, 1],
    [28.1, 0.4], [19.0, 0.4]],
  wHg: 15.0,
  // the skirt's bulge over the slide's arm; the vents' centres along x, their row's centre and half sizes (measured 10.6 x 8.8)
  skirt: [[28.1, -0.8, 2], [150.0, -0.8, 4], [158.8, -8.8], [139.8, -20.3], [28.1, -20.3]],
  vents: [165.1, 185.5, 206.5, 226.9], ventY: 6.1, ventR: [5.3, 4.4],
  band: [235.5, 243.7],
  // gas block and front swivel
  // gas block, two halves (Ruger's exploded view), sized on the photo with the barrel's own centre line there: top half
  // [x rear, collar front, x front, collar radius, saddle radius, flange half width], the seam between the halves, the bottom
  // half's side outline (its front sweeps back into the hook the swivel hangs from), the gas cylinder's bulge [y, radius],
  // the two small windows under the flange where the clamp screws' heads show
  gasTop: [245.9, 252.6, 271.8, 12.3, 9.9, 10.6], seam: [-2.3, -4.1],
  gasLo: [[245.9, -4.1], [271.8, -4.1, 0.6], [271.8, -6.4], [271.5, -19.0, 3], [266.6, -23.6], [263.6, -28.0], [262.3, -31.8, 4],
    [262.3, -42.9, 2.5], [245.9, -42.9, 2.5]],
  gasCyl: [-17.2, 5.0], gasWins: [260.2, 268.9], gasWinY: [-10.9, -7.8],
  swF: [258.4, -44.0], swR: [-392.7, -153.9],
  // barrel profile [x, r] and the sights
  muzzle: 469.9,
  fs: [[447.5, 4.0], [447.5, 9.5], [449.6, 22.1, 2], [455.9, 26.3, 3], [460.1, 25.6, 2], [464.3, 24.2, 2], [466.4, 22.1], [466.4, 4.0]],
  rs: [[-113.8, 5.0], [-112.4, 19.3, 1.5], [-109.6, 22.1, 2], [-106.8, 23.5, 2], [-102.6, 22.8, 2], [-98.3, 18.6, 1.5], [-94.1, 16.5, 1.5],
    [-92.7, 12.0, 1], [-92.7, 5.0]],
  rsBase: [-113.8, -92.7, 2.5, 7.5],
  // trigger guard, trigger, safety, magazine and its catch
  guard: [[-155.5, -55.0], [-154.5, -76.2, 2], [-151.7, -82.5, 3], [-146.1, -86.8, 3], [-143.3, -88.2, 2], [-126.4, -88.2, 3], [-120.8, -86.0, 3],
    [-115.2, -81.1, 3], [-112.4, -77.6, 2], [-106.8, -68.5, 2], [-104.0, -65.7, 2], [-99.0, -55.0]],
  guardIn: [[-148.9, -55.0], [-148.9, -78.3, 2], [-143.3, -82.5, 3], [-126.4, -83.2, 3], [-120.8, -80.4, 3], [-116.6, -75.5, 2], [-112.4, -68.5, 2],
    [-108.2, -55.0]],
  wGd: 4.6,
  trigger: [[-139.0, -48.0], [-139.6, -66.4], [-140.6, -74.0], [-142.2, -79.6], [-143.4, -81.8], [-142.0, -82.4], [-139.4, -79.4], [-138.0, -74.0],
    [-136.6, -66.0], [-135.6, -48.0]],
  safety: [[-123.0, -56.0], [-122.4, -70.0], [-120.6, -76.2, 1.5], [-114.4, -77.2, 1.5], [-112.4, -72.0], [-113.0, -56.0]],
  mag: [[-60.5, -25.0], [-59.0, -64.3], [-56.9, -78.3], [-54.8, -92.4], [-51.3, -106.4], [-47.8, -120.5], [-43.6, -137.3, 2], [-24.6, -134.5],
    [-0.7, -127.5], [16.2, -121.9, 2], [11.9, -106.4], [8.4, -92.4], [5.6, -78.3], [3.5, -64.3], [2.0, -25.0]],
  wMag: 11.4,
  catch_: [[-67.0, -56.0], [-67.0, -68.0], [-65.5, -72.0, 1.2], [-62.5, -72.0, 1.2], [-61.8, -66.0], [-61.8, -56.0]],
  // Ruger's Picatinny rail from the box, on the two integral mounts
  rail: [-88.0, 25.0], railTop: 25.5, railPhase: 0
};
function gsxMiniFac(t, slot) { var c = t && t.picks && typeof Oi === "function" ? Oi(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_MINI.id); }
function gsxMiniOn(t) { return !!t && t.firearmId === GSX_MINI.id && gsxMiniFac(t, "stock"); }
function gsxMiniSh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
function gsxMiniTry(name, fn) { return gsxPs90Try("mini-" + name, fn); }
// the drawing is the photo at Ruger's size, so the generic size fit is not applied (hooks.py: Q2t)
function gsxMiniFitPost(res, t, e) {
  if (t && t.id === "classic" && e === GSX_MINI.id) return { applied: false, fit: null, reason: "Drawn after Ruger's photo at Ruger's size" };
  return null;
}
// the stock's half width: a full butt, a slimmer wrist and grip, the walls round the receiver, the forend
function gsxMiniW(x, y) {
  if (x < -300) return 19.5 - 2.5 * gsxSs(-420, -300, x) - (y > -60 ? 1.2 * gsxSs(-60, -45, y) : 0);
  if (x < -160) return 17 - 1.5 * gsxSs(-300, -250, x) + 1 * gsxSs(-190, -160, x) - (y < -95 ? 0.8 * gsxSs(-95, -112, y) : 0);
  if (x < 30) return 16.5;
  return 16.5 + 0.8 * gsxSs(30, 60, x) - 1.0 * gsxSs(150, 243, x);
}
function gsxMiniR(x, y) {
  if (x < -300) return 8;
  if (x < -160) return y < -60 ? 10 : 6;
  if (x < 140) return y > -24 ? 2.5 : 8;
  return y > -14 ? 2.5 : 9;
}
// the stock (moulded checkering in two panels, a fine pebbled skin elsewhere) and the ribbed rubber pad
function gsxMiniStock() {
  var S = GSXS, G = GSX_MINI;
  var full = S.extrude(gsxMiniSh(G.stock, 0.4), gsxMiniW, gsxMiniR);
  var gp = gsxMiniSh(G.gripPanel, 0.3), fp = gsxMiniSh(G.forePanel, 0.3);
  // the panels sit 0.4 mm into the side faces, which follow the half width
  // the grip cap's rim: the grip's bottom 5 mm a little proud, a fine groove above it
  var cap = { f: function (x, y, z) {
      var d = full.f(x, y, z);
      if (x > -262 && x < -214 && y < -103) { var q = gsxSs(-103, -106.5, y); d -= 0.7 * q; if (Math.abs(y + 106.9) < 0.55) d += 0.45 * (1 - Math.abs(y + 106.9) / 0.55); }
      return d;
    }, b: [full.b[0], full.b[1], full.b[2] - 1, full.b[3], full.b[4], full.b[5] + 1] };
  var st = S.sub(cap, 0.3, S.plane(1, 0, 0, G.padX - 0.4));
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) > 0.6 && Math.min(gp.d(x, y), fp.d(x, y)) < 0) return x < 0 ? [2, 36, 1.55, 1] : [2, 4, 1.55, 1];
    return [1, 0, 0.5, 0.15];
  };
  var stock = gsxPart().sdf("furniture", st, 0.55, { lip: 1.2, tex: tex }).out();
  // the pad: the stock's own section behind the joint, the back cut into grooves across it
  var pd2 = gsxMiniSh(G.pad, 0.3), R = G.ribs;
  var padF = S.extrude(pd2, function (x, y) { return gsxMiniW(-430, y) + 0.3; }, 7.5);
  var rearX = function (y) { return y > -62 ? -482.6 + (-62 - y) * 0.6 : -482.6 + (-62 - y) * (16.6 / 104); };
  var pad = { f: function (x, y, z) {
      var d = padF.f(x, y, z);
      if (y < R[1] && y > R[0] && x < rearX(y) + 5) { var q = Math.cos((y - R[0]) * Math.PI * 2 / R[2]); if (q > 0.35) d += 0.9 * (q - 0.35) / 0.65; }
      return d;
    }, b: padF.b };
  var pp = gsxPart().sdf("rubber", pad, 0.4, { lip: 1.0, tex: function () { return [1, 0, 0.45, 0.2]; } }).out();
  return { stock: gsxRagSolid(stock), pad: gsxRagSolid(pp) };
}
// the receiver: heel, integral mounts with their ring seats and cross slots, the port, the bolt-lock pin
function gsxMiniRcv() {
  var S = GSXS, G = GSX_MINI, W = G.wRcv;
  // the mounts and the ring at the front stand narrower than the body: two extrusions joined, not one whose width jumps
  // (a jump in width gives wrong distances along it, and the mesher left thin dark cracks there)
  var sh = gsxMiniSh(G.rcv, 0.3);
  var body = S.blend(0.8, S.sub(S.extrude(sh, W, 3), 1.0, S.plane(0, -1, 0, -9)), S.extrude(sh, 9.5, 2.5));
  var P = G.port, cuts = [S.box(P[0], P[1], P[2], P[3], 4.5, W + 4, 1.5)];
  G.mounts.forEach(function (m) {
    cuts.push(S.cyl("x", m[0] - 2, m[1] + 2, m[2] + 12.7 - 2.2, 0, 12.7, 0));   // the ring seat
    var c = (m[0] + m[1]) / 2; cuts.push(S.box(c - 1.6, c + 1.6, m[2] - 2.6, m[2] + 3, -12, 12, 0.4));   // the cross slot
  });
  // the receiver's lower rail along each side under the slide's tail (a groove marks it off)
  cuts.push(S.box(-140, 26, -13.0, -12.0, W - 0.6, W + 3, 0.3)); cuts.push(S.box(-140, 26, -13.0, -12.0, -W - 3, -W + 0.6, 0.3));
  var rc = S.sub.apply(null, [body, 0.5].concat(cuts));
  var pin = S.cyl("y", 7.0, G.boltLock[1], G.boltLock[0], 5.5, 1.7, 0.5);
  return gsxRagSolid(gsxPart().sdf("metal", rc, 0.4, { lip: 1.0 }).sdf("steel", pin, 0.25, { lip: 0.8 }).out());
}
// the operating slide: tail, handle block and knob on the right, the arm forward to the gas block
function gsxMiniSlide() {
  var S = GSXS, G = GSX_MINI, T = G.tail, A = G.arm, K = G.knob;
  var tail = S.box(T[0], T[1] + 2, T[2], T[3], G.zSl[0], G.zSl[1], 2.2);
  var blk = S.extrude(gsxMiniSh(G.block, 0.3), (G.zBlk[1] - G.zBlk[0]) / 2, 2, (G.zBlk[0] + G.zBlk[1]) / 2);
  var knob = S.box(K[0], K[1], K[2], K[3], K[4] - 1, K[5], 2.4);
  var notch = S.cyl("z", G.zBlk[0] + 2, G.zBlk[1] + 2, -11.5, 12.2, 4.2, 0);
  var arm = S.box(A[0] - 2, A[1], A[2], A[3], A[4], A[5], 1.6);
  // at its front the arm turns in under the barrel, to the cylinder riding over the gas block's fixed piston
  var cyl = S.union(S.box(A[1] - 8, A[1] + 1, A[2], A[3], 0, A[5], 1.6),
    S.sub(S.cyl("x", A[1] - 4, 244, G.gasCyl[0], 0, 4.8, 0.8), 0, S.cyl("x", A[1] + 6, 250, G.gasCyl[0], 0, 3.7, 0)));
  var sl = S.sub(S.blend(1.2, tail, blk, knob), 0.6, notch);
  return gsxRagSolid(gsxPart().sdf("metal", sl, 0.4, { lip: 1.0 }).sdf("metal", S.union(arm, cyl), 0.6, { lip: 1.0 }).out());
}
function gsxMiniBolt() {
  var S = GSXS;
  // (its ends are kept off whole millimetres: faces lying exactly on the mesher's grid gave vertices with no position)
  var b = S.cyl("x", -77.93, -0.13, 0, 0, 7.4, 1.2), stub = S.cyl("z", 5, 13.5, -14, -1.5, 3.4, 0.8);
  // the two locking lugs meshed on their own: a union of pieces apart gave the mesher vertices with no position
  var lugs = [S.box(-6, -0.5, 4.5, 8.4, -3, 3, 0.8), S.box(-6, -0.5, -8.4, -4.5, -3, 3, 0.8)];
  return gsxHelEach(gsxPart().sdf("gsxSatin", b, 0.3, { lip: 0.8 }), "gsxSatin", lugs.concat([stub]), 0.25, { lip: 0.8 }).out();
}
// the handguard: rounded top, skirt over the arm, four vents through to the stainless heat shield under it
function gsxMiniHg() {
  var S = GSXS, G = GSX_MINI, W = G.wHg, a = G.ventR[0], b = G.ventR[1], vy = G.ventY;
  var body = S.extrude(gsxMiniSh(G.hg, 0.3), function (x, y) { return y > 1 ? W - 2.4 * gsxSs(1, 13.4, y) : W; }, function (x, y) { return 2.5 + 6.5 * gsxSs(0, 3, y); });
  // the skirt over the slide's arm stands 1.4 mm proud, its top edge rounded (the photo's highlight along it), easing
  // back into the side over its front 18 mm
  var sk = S.extrude(gsxMiniSh(G.skirt, 0.3), function (x, y) { return W + 1.4 * (1 - gsxSs(134, 152, x)); }, 2.8);
  var cuts = [S.cyl("x", 20, 240, 0, 0, 10.4, 0)];
  G.vents.forEach(function (c) {
    cuts.push(S.box(c - a, c + a, vy - b, vy + b, 3, W + 4, b - 0.05)); cuts.push(S.box(c - a, c + a, vy - b, vy + b, -W - 4, -3, b - 0.05));
  });
  var hg = S.sub.apply(null, [S.union(body, sk), 0.5].concat(cuts));
  // the stainless liner seen through the vents, with a slot across it in each (the photo's dark band)
  var sl = [S.cyl("x", 148, 238, 0, 0, 10.6, 0)];
  G.vents.forEach(function (c) { sl.push(S.box(c - 3.8, c + 3.8, 3.9, 5.4, -14, 14, 0.5)); });
  var shield = S.sub.apply(null, [S.cyl("x", 150, 236, 0, 0, 11.6, 0), 0].concat(sl));
  return gsxRagSolid(gsxPart().sdf("furniture", hg, 0.5, { lip: 1.2, tex: function (x, y, z, nx, ny, nz) { return [1, 0, 0.5, 0.12]; } })
    .sdf("metal", shield, 0.4, { lip: 1.0 }).out());
}
function gsxMiniBand() {
  var S = GSXS, G = GSX_MINI, W = G.wHg + 0.5, B = G.band;
  var sec = [[B[0], -9.3], [B[0], 14.1, 1], [B[1], 14.1, 1], [B[1], -9.3]];
  var b = S.extrude(gsxMiniSh(sec, 0.25), function (x, y) { return y > 1 ? W - 2.4 * gsxSs(1, 13.8, y) : W; }, function (x, y) { return 2.5 + 6.5 * gsxSs(0, 3, y); });
  return gsxRagSolid(gsxPart().sdf("black", S.sub(b, 0.3, S.cyl("x", B[0] - 1, B[1] + 1, 0, 0, 9.2, 0)), 0.35, { lip: 1.0 }).out());
}
// the gas block round the barrel with its bracket under it, the front swivel's stud and loop
function gsxMiniGas() {
  var S = GSXS, G = GSX_MINI, T = G.gasTop, sm = G.seam, C = G.gasCyl, Wy = G.gasWinY;
  // top half: the collar at its rear, the saddle over the barrel in front, flat flanges along the saddle's foot
  var col = S.cyl("x", T[0], T[1] + 0.8, 0, 0, T[3], 1.4);
  var sad = S.blend(1.4, S.cyl("x", T[1] - 0.8, T[2], 0, 0, T[4], 1.0), S.box(T[1], T[2], sm[0] - 1, 2.6, -T[5], T[5], 0.8));
  var top = S.sub(S.blend(1.8, col, sad), 0, S.plane(0, 1, 0, sm[0]));
  // bottom half: the side outline, its flange as wide as the top's, the face ahead of the rear post set in, the gas
  // cylinder's bulge along that face, the two windows through it under the flange
  var lo = S.union(S.extrude(gsxMiniSh(G.gasLo, 0.25), 9.6, 1.0), S.box(T[0], T[2], -6.4, sm[1], -T[5], T[5], 0.6));
  lo = S.sub(lo, 0.5, S.box(254.2, 280, -50, -6.4, 8.8, 20, 0.6), S.box(254.2, 280, -50, -6.4, -20, -8.8, 0.6));
  lo = S.blend(0.8, lo, S.capsule(255.0, C[0], 5.8, 270.2, C[0], 5.8, C[1]), S.capsule(255.0, C[0], -5.8, 270.2, C[0], -5.8, C[1]));
  var wins = G.gasWins.map(function (c) { return S.box(c - 1.55, c + 1.55, Wy[0], Wy[1], -20, 20, 0.5); });
  // the slot in the bracket's foot the link's top passes through
  wins.push(S.box(G.swF[0] - 3.2, G.swF[0] + 3.2, G.swF[1] + 3.6, G.swF[1] + 7.4, -20, 20, 0.8));
  lo = S.sub.apply(null, [lo, 0.3].concat(wins));
  // the four clamp screws: heads under the flange (seen through the windows), shanks across the seam
  var scr = [];
  G.gasWins.forEach(function (c) { [8.0, -8.0].forEach(function (z) {
    scr.push(S.cyl("y", -10.4, -7.0, c, z, 1.9, 0.4)); scr.push(S.cyl("y", -7.2, 1.8, c, z, 1.3, 0.3)); }); });
  return gsxRagSolid(gsxPart().sdf("metal", S.union(top, lo), 0.3, { lip: 1.0 }).sdf("steel", S.union.apply(null, scr), 0.25, { lip: 0.8 }).out());
}
// the front swivel: an oval link hooked through the bracket's foot, turned a little on it
function gsxMiniLink(x, y) {
  var h = 2.5, R = 3.0, w = 1.0, t = 20 * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t);
  var f = function (px, py, pz) {
    var dx = px - x, u = dx * c - pz * sn, v = dx * sn + pz * c, ey = Math.max(Math.abs(py - y) - h, 0);
    var q = Math.sqrt(u * u + ey * ey) - R;
    return Math.sqrt(q * q + v * v) - w;
  };
  return gsxRagSolid(gsxPart().sdf("metal", { f: f, b: [x - 6, y - 8, -6, x + 6, y + 8, 6] }, 0.22, { lip: 0.8 }).out());
}
function gsxMiniSwivel(x, y) {
  var S = GSXS;
  var st = S.cyl("y", y + 3.6, y + 9.5, x, 0, 2.6, 0.6), loop = S.torusZ(x, y - 1.0, 0, 5.0, 1.15);
  return gsxRagSolid(gsxPart().sdf("metal", S.union(st, loop), 0.25, { lip: 0.8 }).out());
}
function gsxMiniBarrel() {
  var S = GSXS, M = GSX_MINI.muzzle;
  var prof = [[-25, 0], [-25, 11], [26, 11], [28, 9.6], [272, 9.7], [279, 9.45], [286, 8.95], [293, 8.45], [300, 8.1], [310, 7.9], [325, 7.78], [447.5, 7.72], [466.4, 7.3], [468.6, 7.0], [M, 6.0],
    [M, 3.7], [M - 1.2, 2.85], [430, 2.85], [430, 0]];
  return gsxRagSolid(gsxPart().sdf("metal", S.revolveX(gsxMiniSh(prof, 0.2)), 0.35, { lip: 1.0 }).out());
}
// protected blade: base ring on the barrel, two wings and the blade between them
function gsxMiniFs() {
  var S = GSXS, G = GSX_MINI, x0 = G.fs[0][0], x1 = G.fs[G.fs.length - 1][0];
  var ring = S.cyl("x", x0, x1, 0, 0, 8.7, 1.2);
  var base = S.box(x0, x1, 2, 12, -5.6, 5.6, 1.5);
  var w = gsxMiniSh(G.fs, 0.25);
  var wings = S.union(S.extrude(w, 1.05, 0.6, 4.6), S.extrude(w, 1.05, 0.6, -4.6));
  var blade = S.box(452.5, 458.5, 6, 21.6, -0.9, 0.9, 0.4);
  var fs = S.sub(S.blend(1.0, ring, base, wings, blade), 0.3, S.cyl("x", x0 - 1, x1 + 1, 0, 0, 7.45, 0), S.cyl("z", 3, 12, 451, 4.2, 1.1, 0));
  return gsxRagSolid(gsxPart().sdf("black", fs, 0.25, { lip: 0.8 }).out());
}
// the ghost ring: base on the heel, two ears, the aperture between them, the elevation and windage screws
function gsxMiniRs() {
  var S = GSXS, G = GSX_MINI, B = G.rsBase;
  var w = gsxMiniSh(G.rs, 0.25);
  var base = S.box(B[0], B[1], B[2], B[3], -8.4, 8.4, 1.4);
  var ears = S.union(S.extrude(w, 1.15, 0.6, 6.2), S.extrude(w, 1.15, 0.6, -6.2));
  var rs = S.blend(0.9, base, ears);
  var ap = S.sub(S.cyl("x", -104.6, -101.4, 15.2, 0, 4.8, 0.8), 0.3, S.cyl("x", -106, -100, 15.2, 0, 1.75, 0));
  var post = S.box(-104.0, -102.0, 6.5, 11.2, -2.2, 2.2, 0.6);
  var elev = S.cyl("y", B[3] - 0.6, B[3] + 1.6, -96.0, 0, 2.1, 0.5);
  var wind = S.cyl("z", 8.0, 10.2, -108.0, 5.0, 1.8, 0.5);
  return {
    base: gsxRagSolid(gsxPart().sdf("black", rs, 0.25, { lip: 0.8 }).out()),
    ap: gsxRagSolid(gsxPart().sdf("black", S.union(ap, post), 0.2, { lip: 0.8 }).out()),
    elev: gsxRagSolid(gsxPart().sdf("steel", elev, 0.2, { lip: 0.8 }).out()),
    wind: gsxRagSolid(gsxPart().sdf("steel", wind, 0.2, { lip: 0.8 }).out())
  };
}
// the guard (with the trigger housing it belongs to, inside the stock), the trigger, the safety in the guard's front
function gsxMiniGuard() {
  var S = GSXS, G = GSX_MINI;
  var gd = S.sub(S.extrude(gsxMiniSh(G.guard, 0.25), G.wGd, 1.9), 0.6, S.extrude(gsxMiniSh(G.guardIn, 0.25), G.wGd + 3, 0));
  var hs = S.box(-152, -100, -60.5, -24, -10.5, 10.5, 2);
  return gsxRagSolid(gsxPart().sdf("metal", S.blend(1.0, gd, hs), 0.35, { lip: 1.0 }).out());
}
function gsxMiniTrigger() { return gsxRagSolid(gsxPart().sdf("metal", GSXS.extrude(gsxMiniSh(GSX_MINI.trigger, 0.2), 3.0, 1.2), 0.22, { lip: 0.8 }).out()); }
function gsxMiniSafety() {
  var S = GSXS;
  var lv = S.extrude(gsxMiniSh(GSX_MINI.safety, 0.2), 2.4, 1.0);
  var ribs = [];
  for (var i = 0; i < 3; i++) ribs.push(S.box(-121.4 + 2.6 * i, -120.4 + 2.6 * i, -76.9, -75.6, -2.6, 2.6, 0.3));
  return gsxRagSolid(gsxPart().sdf("metal", S.sub.apply(null, [lv, 0.2].concat(ribs)), 0.2, { lip: 0.8 }).out());
}
// the 20-round magazine: body leaning forward, two pressed ribs down each side, the floor plate's flange
function gsxMiniMag() {
  var S = GSXS, G = GSX_MINI, W = G.wMag;
  var body = S.extrude(gsxMiniSh(G.mag, 0.3), W, 2.4);
  var fx = function (y) { return 16.2 - (y + 121.9) * (12.7 / 57.6); };   // the front edge at y (from 16.2 at -121.9 to 3.5 at -64.3)
  var ribs = [];
  [-20.5, -41.5].forEach(function (dx) {
    [1, -1].forEach(function (sg) { ribs.push(S.capsule(fx(-120) + dx, -120, sg * (W - 0.6), fx(-64) + dx, -64, sg * (W - 0.6), 2.1)); });
  });
  var plate = { f: function (x, y, z) {
      // the bottom 5 mm, grown 0.8 mm: the floor plate's flange
      var b = body.f(x, y, z) - 0.8, yb = -137.3 + (x + 43.6) * (15.4 / 59.8);
      return Math.max(b, y - (yb + 5.2));
    }, b: [body.b[0] - 1, body.b[1] - 1, body.b[2] - 1, body.b[3] + 1, body.b[4] + 1, body.b[5] + 1] };
  var m = S.union(S.blend(0.9, body, S.union.apply(null, ribs)), plate);
  return gsxRagSolid(gsxPart().sdf("black", m, 0.4, { lip: 1.0 }).out());
}
function gsxMiniCatch() { return gsxRagSolid(gsxPart().sdf("metal", GSXS.extrude(gsxMiniSh(GSX_MINI.catch_, 0.2), 4.0, 1.0), 0.22, { lip: 0.8 }).out()); }
function gsxMiniRail() {
  var G = GSX_MINI, R = G.rail, e = G.railTop, S = GSXS;
  var feet = G.mounts.map(function (m) { return S.box(m[0] + 0.5, m[1] - 0.5, m[2] - 0.4, e - 6, -9.5, 9.5, 1.2); });
  var scr = G.mounts.map(function (m) { return S.cyl("y", e - 0.8, e + 0.3, (m[0] + m[1]) / 2, 0, 2.6, 0.5); });
  var pt = gsxHelEach(gsxHelEach(gsxPart(), "black", feet, 0.35, { lip: 1.0 }), "steel", scr, 0.2, { lip: 0.8 });
  return gsxRagSolid(pt.kit("black", Gr(R[0], R[1], e, { phase: G.railPhase, neck: 7.5 })).out());
}
// the inner parts in the Mini-14's places: hammer behind the bolt, firing pin, recoil spring and guide under the
// barrel, the gas piston in the block, the follower at the magazine's top
function gsxMiniInner(k) {
  var S = GSXS, g;
  if (k === "hammer") g = gsxPart().sdf("steel", S.union(S.box(-136, -126, -17, 0, -3.4, 3.4, 1.2), S.cyl("z", -3.6, 3.6, -131, -15, 4.2, 0.6)), 0.25, { lip: 0.8 });
  else if (k === "fp") g = gsxPart().sdf("steelBright", S.cyl("x", -82, -1.5, 0, 0, 1.8, 0.4), 0.2, { lip: 0.8 });
  // a true coil on the base's helix tube (a rippled solid meshed fine cost 190k triangles for a part hidden in the stock)
  else if (k === "spring") return new U().add("steel", ba(4.0, 0.75, 32, 232, 40, -15.5, 0)).build();
  else if (k === "guide") g = gsxPart().sdf("steel", S.cyl("x", 28, 240, -15.5, 0, 1.7, 0.4), 0.25, { lip: 0.8 });
  else if (k === "piston") g = gsxPart().sdf("steel", S.cyl("x", 236, 262, -17.2, 0, 3.4, 0.6), 0.25, { lip: 0.8 });
  else if (k === "follower") g = gsxPart().sdf("black", S.box(-52, -3, -29, -25.5, -8.5, 8.5, 1.2), 0.3, { lip: 0.8 });
  return g ? gsxRagSolid(g.out()) : null;
}
function gsxMiniCombTop(x) {
  var P = GSX_MINI.stock;
  for (var i = 0; i + 1 < 16; i++) if (x >= P[i][0] && x <= P[i + 1][0]) return P[i][1] + (P[i + 1][1] - P[i][1]) * (x - P[i][0]) / (P[i + 1][0] - P[i][0]);
  return -40;
}
function gsxMiniPost(res, t) {
  if (!res || !res.parts || !gsxMiniOn(t)) return;
  var G = GSX_MINI, P = res.parts, F = res.anchors || {};
  var by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, name, blurb) { var p = by(k); if (p && geo) { p.geo = geo; p.at = [0, 0, 0]; if (name) p.name = name; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("classic/mini/" + k, function () { return gsxMiniTry(k, fn); }); };
  var mv = function (p, d) { if (p) p.at = [(p.at ? p.at[0] : 0) + d[0], (p.at ? p.at[1] : 0) + d[1], (p.at ? p.at[2] : 0) + d[2]]; return p; };
  // the M1A's own pieces the Mini-14 does not have
  ["clip-guide", "castle-nut", "thread-protector", "gas-lock", "gas-plug", "ferrule"].forEach(function (k) {
    for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === k) P.splice(i, 1);
  });
  var stk = H("classic/mini/stock", function () { try { return gsxMiniStock(); } catch (e) { gsxRErr("mini-stock", e); return null; } });
  if (stk && stk.stock) put("stock", stk.stock, "Stock", "Ruger's black synthetic stock: a pistol-grip wrist and a forend with moulded checkering on both, a 13-inch length of pull.");
  if (stk && stk.pad) put("butt-plate", stk.pad, "Butt pad", "Rubber pad on the butt, grooved across its back so it holds on the shoulder.");
  put("receiver", cache("receiver", gsxMiniRcv), null, "Stainless receiver with Ruger's integral scope mounts machined on top, for the rings in the box; the ghost ring sits on its heel. It is the serialised part.");
  put("op-rod", cache("slide", gsxMiniSlide), "Operating slide", "Rides along the right of the receiver: gas from the block drives it back, its cam turns and draws the bolt, and the handle on it is how you work the action by hand.");
  put("op-rod-spring", cache("spring", function () { return gsxMiniInner("spring"); }), "Recoil spring", "Under the barrel on its guide rod: it drives the slide and bolt forward again after each shot.");
  put("op-rod-guide", cache("guide", function () { return gsxMiniInner("guide"); }), "Spring guide rod", null);
  put("bolt", cache("bolt", gsxMiniBolt), null, "Two-lug rotating bolt: the slide turns it to lock into the receiver for the shot and to unlock after it.");
  put("firing-pin", cache("fp", function () { return gsxMiniInner("fp"); }));
  put("hammer", cache("hammer", function () { return gsxMiniInner("hammer"); }));
  put("barrel", cache("barrel", gsxMiniBarrel), null, "18.5-inch cold-hammer-forged stainless barrel, six grooves with a 1:9 twist. A port under it near the block taps gas for the action.");
  put("gas-cylinder", cache("gas", gsxMiniGas), "Gas block", "Clamped to the barrel: gas from the port drives the slide's cylinder back over the fixed piston (Ruger's self-cleaning system). The front swivel hangs under it.");
  put("gas-piston", cache("piston", function () { return gsxMiniInner("piston"); }), "Gas piston", null);
  put("front-swivel", cache("swf", function () { return gsxMiniLink(G.swF[0], G.swF[1]); }), null, "Oval link hooked through the foot of the gas block: the front anchor for a sling.");
  put("rear-swivel", cache("swr", function () { return gsxMiniSwivel(G.swR[0], G.swR[1]); }), null, "Swivel under the butt: the rear anchor for a sling.");
  put("handguard", cache("hg", gsxMiniHg), "Handguard", "Black synthetic handguard over the barrel, vented over the steel heat shield; its skirt covers the slide's arm.");
  put("front-band", cache("band", gsxMiniBand), "Handguard cap", "Holds the front of the handguard against the gas block.");
  var rs = H("classic/mini/rs", function () { try { return gsxMiniRs(); } catch (e) { gsxRErr("mini-rs", e); return null; } });
  if (rs) {
    put("rear-sight-base", rs.base, "Ghost ring rear sight", "Ruger's adjustable ghost ring on the receiver's heel, its aperture guarded by two ears.");
    put("rear-aperture", rs.ap, "Aperture", null);
    put("elevation-knob", rs.elev, "Elevation screw", null);
    put("windage-knob", rs.wind, "Windage screw", null);
  }
  put("front-sight", cache("fs", gsxMiniFs), "Front sight", "Protected blade: two wings guard the blade at the muzzle.");
  put("trigger-housing", cache("guard", gsxMiniGuard), "Trigger housing and guard", "Stainless guard on the trigger housing; pulling the guard's back down unlatches the whole trigger group for cleaning.");
  put("trigger", cache("trigger", gsxMiniTrigger));
  put("safety", cache("safety", gsxMiniSafety), null, "Lever in the front of the guard: pushed back it is safe, pushed forward into the guard it is ready to fire.");
  put("mag-catch", cache("catch", gsxMiniCatch), "Magazine latch", "Paddle behind the magazine: push it forward and the magazine rocks out of the well.");
  put("magazine", cache("mag", gsxMiniMag));
  put("follower", cache("follower", function () { return gsxMiniInner("follower"); }));
  var sm = by("scope-mount");
  if (sm && gsxMiniFac(t, "opticMount")) put("scope-mount", cache("rail", gsxMiniRail), "Picatinny rail", "Ruger's Picatinny rail from the box, screwed to the receiver over the integral mounts; optics clamp to it.");
  // the optic on the rail: a dot slides along it; a scope's rings stand on it
  var R0 = G.rail[0], R1 = G.rail[1], u = typeof u4 !== "undefined" ? u4 : null, ms = sm && sm.product && sm.product.p && sm.product.p.style;
  var top0 = u && ms && u[ms] ? u[ms].top : 50, dY = G.railTop - top0;
  var op = by("optic"), rr = by("rear-ring"), fr = by("front-ring");
  if (op && op.at) {
    if (rr && fr && rr.at && fr.at) {
      var dX = (R0 + 8) - rr.at[0];
      [op, rr, fr].forEach(function (p) { mv(p, [dX, dY, 0]); });
      if (op.travel) op.travel = { min: 0, max: 0 };
      F.optic = [op.at[0] + 120, G.railTop + 60, 0];
    } else {
      var tv = op.travel || { min: 0, max: 0 }, off = (t.offsets && t.offsets.optic) || 0, o0 = Math.max(tv.min, Math.min(tv.max, off));
      var x0 = op.at[0] - o0 * 10, sp = gsxHelSpan(op), base = Math.round((R0 + R1) / 20) * 10;
      var lo = Math.ceil((R0 + 2 - sp[0] + x0 - base - x0) / 10), hi = Math.floor((R1 - 2 - sp[1] + x0 - base - x0) / 10);
      if (lo > hi) lo = hi = 0;
      var a0 = Math.min(lo, 0), a1 = Math.max(hi, 0), o1 = Math.max(a0, Math.min(a1, off));
      op.at = [base + o1 * 10, op.at[1] + dY, op.at[2]];
      op.travel = { min: a0, max: a1 };
      F.optic = [op.at[0], G.railTop + 60, 0];
    }
  } else F.optic = [-30, G.railTop + 16, 0];
  // a bipod on the forend stud under the forend's front
  var fsd = by("forend-stud");
  if (fsd && fsd.at) {
    var dd = [205 - fsd.at[0], -43.2 + 0.4 - fsd.at[1], 0];
    [fsd, by("bipod-rail"), by("bipod")].forEach(function (p) { mv(p, dd); });
    if (F.bipod) F.bipod = [F.bipod[0] + dd[0], F.bipod[1] + dd[1], F.bipod[2] || 0];
  } else F.bipod = [205, -56, 0];
  // the sling from the rear swivel to the front one
  var sl = by("sling");
  if (sl && sl.product && typeof K9e === "function") {
    var sy = sl.product.p && sl.product.p.style, he = [G.swR[0], G.swR[1] - 4], ae = [G.swF[0], G.swF[1] - 4];
    sl.geo = H("classic/mini/sling/" + sy, function () { return K9e(sy, he, ae); }); sl.at = [0, 0, 0];
  }
  F.sling = [(G.swR[0] + G.swF[0]) / 2, (G.swR[1] + G.swF[1]) / 2 - (sl ? 56 : 30), 0];
  // a cheek pad or riser on the comb
  var ck = by("cheek-pad");
  if (ck && ck.geo) {
    var y0 = 1e9, xs = 0, n = 0;
    ck.geo.forEach(function (it) { var g = it.geo; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); y0 = Math.min(y0, g.boundingBox.min.y); xs += (g.boundingBox.min.x + g.boundingBox.max.x) / 2; n++; });
    if (n) { var cx = xs / n + (ck.at ? ck.at[0] : 0); mv(ck, [0, gsxMiniCombTop(cx) - (y0 + (ck.at ? ck.at[1] : 0)) - 2, 0]); }
  }
  F.cheekPad = [-400, gsxMiniCombTop(-400) + 8, -26];
  F.stock = [-400, -93, 24]; F.barrel = [360, 18, 0]; F.muzzle = [G.muzzle + 12, 0, 0]; F.trigger = [-141, -88, 6];
  F.sights = [-103, 26, 9]; F.handguard = [150, 9, 16]; F.magazine = [-20, -128, 12]; F.opticMount = [-31, G.railTop - 6, -14];
  res.anchors = F;
}
