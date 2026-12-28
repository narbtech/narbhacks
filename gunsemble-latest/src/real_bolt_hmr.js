// ---------- Bergara B-14 HMR (B14S352C) drawn after Bergara's photo (2026-12-28) ----------
// Shape and proportions only, no markings (never the barrel's lettering). Bergara's right-side product photo
// (1280 x 195, the rifle end to end): the rifle measures 1278 px against Bergara's 42 in overall, so 0.835 mm a pixel.
// The bore is level on py 21.5 (the barrel's top and bottom edges agree from the receiver to the muzzle). x runs
// from the bolt face, as on the bolt platform (its 22-inch barrel measured from there ends at the photo's muzzle):
// model x = (px - 608.7) * 0.835, y = (21.5 - py) * 0.835. The platform draws a long Remington-type action in a
// hunter stock with the handle 100 mm further back; the B-14 is a short action on Remington 700 lines: the round
// receiver from the rear bridge (px 491) to the front ring (px 673), the port between, the gas vent on the ring's
// right, the bolt handle behind the bridge with a long tapered knob, the shroud with its sloped back and the safety
// under it, a curved trigger in a separate guard with the magazine's paddle release ahead of it, and the AICS-
// pattern magazine standing 17 mm below the stock. The HMR stock (Bergara and the reviews: moulded around a
// mini-chassis, an adjustable cheekpiece on two posts, length-of-pull spacers, a near-vertical grip, QD flush cups on
// both sides of the butt and forend, standard studs underneath; the #6-contour barrel threaded 5/8-24 with a thread
// protector): the butt's flat bottom with the hook ahead of it, the panel round the comb's thumbwheel, the grip's
// palm-swell panel, the long recessed panel on the forend, the flat forend and its round tip, two front studs.
// Widths are estimates (no top photo). Drawn only on the HMR with its own stock on (the stock and the action's layout
// belong together); the barrel, magazine, trigger, bottom metal and knob each only while that slot holds the factory part.
var GSX_HMR = {
  id: "bergara-b14-hmr-65cm",
  k: 0.835, px0: 608.7, py0: 21.5,
  R: 17.5, x0: -98.2, x1: 53.8,
  port: [540, 6, 615.5, 24], vent: [643, 19.6],
  rail: { x0: -97, x1: 52, top: 30.1, phase: 0.6, screws: [-88, -68, 22, 44] },
  // the stock (photo px, fillet mm): the butt's top behind the cheekpiece, the pocket's back wall and its floor, the
  // wrist rising to the tang, the action and forend top, the round tip, the forend's bottom, the magazine well and the
  // release, the line along the guard, the grip's raked front, its bottom and heel, the belly, the hook, the flat bottom
  stock: [[77, 38.2, 0], [123.3, 38.2, 1.5], [151.3, 81.5, 1.2], [298, 81.5, 3], [312, 86, 6], [326, 90, 8], [340, 88, 8],
    [352, 79.5, 8], [362, 67.5, 8], [372, 57, 6], [386, 49.5, 8], [402, 43.5, 10], [418, 38.5, 8], [432, 36.2, 4], [448, 33.8, 3],
    [464, 29.5, 4], [486, 27.2, 6], [520, 26.6, 0], [984, 26.6, 3], [993.5, 31, 4], [995.5, 44, 4], [991.5, 54.5, 4],
    [984, 59, 3], [920, 64, 0], [840, 69, 0], [760, 72, 0], [680, 75, 0], [632, 76.5, 1], [628, 79.5, 0.5], [524, 80.5, 0.5],
    [512, 84, 1], [500, 86.5, 1], [440, 86.5, 1], [426, 87.5, 2], [412, 89.5, 3], [407, 94, 4], [402, 104, 5], [398.5, 116, 0],
    [396, 128, 0], [393.5, 144, 0], [391, 160, 0], [389.5, 176, 3], [386, 183.5, 3], [378, 185.5, 3], [352, 181.5, 6],
    [336, 176, 6], [325, 169, 6], [319.5, 160, 6], [316, 151, 5], [306, 147.5, 6], [260, 150, 0], [200, 154.5, 0],
    [178, 156.5, 3], [171, 160, 2], [170, 170, 0], [169.5, 179, 3], [164, 184.6, 3], [77, 184.8, 0]],
  // the cheekpiece: flat top, round front, its back slanting down to the posts
  riser: [[120, 26.8, 1.2], [126, 26.2, 3], [210, 26.6, 0], [289, 27.4, 5], [297.5, 31, 5], [299.3, 45, 5], [297.5, 63, 5],
    [292, 71.8, 2], [147, 72, 1.5]],
  posts: [185, 241.7], postY: [68, 84.5],
  // the rubber pad (its back a little round) and the three spacers ahead of it
  pad: [[40, 38.2, 0], [5, 38.2, 4], [1, 46, 6], [0, 56, 0], [1.2, 120, 0], [3, 177, 4], [7, 184.8, 3], [40, 184.8, 0]],
  spacers: [40, 53, 65, 77],
  // the panel round the comb's thumbwheel, the grip's palm-swell panel, the forend's long panel
  panel: [[165, 95, 3], [263, 95, 3], [263, 137, 3], [180, 137, 3], [165, 124, 3]], wheel: [200, 232, 105, 120],
  grip: [[285, 89, 6], [330, 84.5, 30], [404, 78, 6], [398.5, 120, 20], [392.5, 177, 6], [352, 177.5, 20], [323, 165.5, 8], [286, 149.5, 8]],
  fe: [[655, 67.5, 2], [658, 55, 8], [668, 41, 8], [680, 35, 3], [932.5, 35, 2], [927.5, 62.5, 2]],
  cups: [[108, 120], [959, 47.5]],
  studF: [936, 64], studS: [840, 69], studR: [113, 184.8],
  // the trigger guard (bottom metal): its outside and its opening; the curved trigger; the paddle release and its pin
  guard: [[434, 86.5, 0], [440, 90, 2], [443, 100, 2], [446, 111, 3], [449.5, 117.5, 4], [458, 124.5, 6], [470, 126.6, 8],
    [482, 126.4, 8], [491, 123.5, 6], [497.5, 118.5, 4], [501.5, 111, 3], [504, 101, 3], [504.5, 92, 2], [502.5, 86.5, 0]],
  guardIn: [[447.5, 80, 0], [448, 99, 2], [450.5, 109.5, 3], [455, 116.5, 4], [463, 120.3, 5], [480, 120.5, 5], [489.5, 117, 4],
    [495.5, 110.5, 3], [497.6, 101, 2], [497.2, 80, 0]],
  trigger: [[463.5, 84, 0.3], [468.5, 84, 0.3], [467.5, 92, 1.5], [462.5, 100.5, 2.5], [460.5, 107, 2.5], [461.5, 112, 1.5],
    [462.8, 116.2, 0.6], [459.5, 116.5, 0.6], [456.2, 112, 1.5], [455.5, 106, 2.5], [457.8, 99.5, 2.5], [462.5, 92, 1.5]],
  release: [[512, 83, 0.3], [520.5, 83, 0.3], [520, 99, 1.5], [517.8, 111, 1.5], [516.2, 118.2, 1.0], [512.6, 118.2, 1.0], [511.8, 104, 1.5]],
  relPin: [516, 88],
  // the AICS-pattern magazine: body, floorplate (deeper at the back), the dimpled panel and the plain one
  mag: { body: [524, 621.5, 80, 120.5], fp: [522, 626, 120.5, 137.5, 130.2], grid: [531, 587, 85.5, 117], pan: [593, 619.5, 85.5, 112.5] },
  // the safety under the shroud and the red dot above it
  safety: [431, 447, 24, 34], red: [435, 24.6]
};
function gsxHmrP(px, py) { return [(px - GSX_HMR.px0) * GSX_HMR.k, (GSX_HMR.py0 - py) * GSX_HMR.k]; }
function gsxHmrPts(a) { return a.map(function (p) { var q = gsxHmrP(p[0], p[1]); return [q[0], q[1], p.length > 2 ? p[2] : 0]; }); }
function gsxHmrOn(t) { return !!t && t.firearmId === GSX_HMR.id; }
// the bolt platform's own pick lookup: true while the slot holds the copy made for this firearm
function gsxHmrFac(t, slot) { var c = t && t.picks && typeof Xi === "function" ? Xi(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_HMR.id); }
function gsxHmrSh(pts, cs) { return gsxShape(gsxHmrPts(pts), 0, cs || 0.3); }
function gsxHmrTry(name, fn) { return gsxPs90Try("hmr-" + name, fn); }
// the drawing is the photo at Bergara's 42 in, so the generic size fit is not applied (hooks.py: Q2t)
function gsxHmrFitPost(res, t, e) {
  if (t && t.id === "bolt" && e === GSX_HMR.id) return { applied: false, fit: null, reason: "Drawn after Bergara's photo at Bergara's 42 in overall" };
  return null;
}
// the barrel's outside radius along it: the shank to x 80, the #6 taper read off the photo's top edge
var GSX_HMR_BR = [[53.8, 16.2], [80, 16.2], [86, 15.7], [124, 12.3], [180, 11.6], [1000, 10.6]];
function gsxHmrBr(x, V) {
  var P = GSX_HMR_BR;
  if (x <= P[0][0]) return P[0][1];
  if (x >= 180) return gsxLerp(11.6, 10.6, Math.max(0, Math.min(1, (x - 180) / Math.max(1, V - 180))));
  for (var i = 1; i < P.length; i++) if (x <= P[i][0]) return gsxLerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return P[P.length - 1][1];
}

// ---------- receiver: the round tube with its bore, the port on the right with a chamfer that follows the round
// outside, the gas vent on the front ring and the magazine well under it
function gsxHmrReceiver() {
  var S = GSXS, G = GSX_HMR, R = G.R;
  var dep = function (y, z) { return R - Math.sqrt(y * y + z * z); };
  var tube = S.sub(S.cyl("x", G.x0, G.x1, 0, 0, R, 1.0), 0, S.cyl("x", G.x0 - 1, G.x1 + 1, 0, 0, 9.4, 0));
  var a = gsxHmrP(G.port[0], G.port[1]), b = gsxHmrP(G.port[2], G.port[3]);
  var pr = gsxShape([[a[0], b[1], 2.6], [b[0], b[1], 2.6], [b[0], a[1], 2.6], [a[0], a[1], 2.6]], 0, 0.25);
  var port = { f: function (x, y, z) { return Math.max(pr.d(x, y) - Math.max(0, 0.7 - dep(y, z)), 5 - z); }, b: [a[0] - 2, b[1] - 2, 5, b[0] + 2, a[1] + 2, R + 1] };
  var v = gsxHmrP(G.vent[0], G.vent[1]);
  var vent = { f: function (x, y, z) { return Math.max(Math.hypot(x - v[0], y - v[1]) - 1.6 - Math.max(0, 0.4 - dep(y, z)), 8 - z); }, b: [v[0] - 2.5, v[1] - 2.5, 8, v[0] + 2.5, v[1] + 2.5, R + 1] };
  var well = S.box(-70, 8, -26, -9, -11.4, 11.4, 0.5);
  return gsxPart().sdf("metal", S.sub(tube, 0.35, port, vent, well), 0.4, { lip: 1.0 }).out();
}
// the bolt: seen through the port as a bright cylinder
function gsxHmrBolt() {
  return gsxPart().sdf("steelBright", GSXS.cyl("x", -108, -2, 0, 0, 8.85, 0.6), 0.45, { lip: 1.0 }).out();
}
// the handle: its collar round the bolt's back (behind the bridge when closed) and the stem, down, back and out,
// tapering to the knob's thread
var GSX_HMR_STEM = [[-103.6, -4, 10.5], [-106.2, -11, 18.5], [-109, -18.5, 26.5], [-111.4, -25, 33], [-112.6, -28.5, 36]];
function gsxHmrHandle() {
  var S = GSXS, P = GSX_HMR_STEM, segs = [], n = P.length - 1;
  for (var i = 0; i < n; i++) segs.push(S.capsule(P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], 5.4 - 1.3 * i / n, 5.4 - 1.3 * (i + 1) / n));
  var base = S.cyl("x", -108.6, -98.6, 0, 0, 11.2, 1.0);
  // the stem's capsules joined exactly (each ends at the next one's radius), only the root blended: blending them
  // all swelled every joint into a bead
  var h = S.blend(2.0, base, S.union.apply(null, segs));
  // black, as the knob and shroud: Bergara's photo shows them darker than the graphite action
  return gsxPart().sdf("black", S.sub(h, 0, S.cyl("x", -120, -90, 0, 0, 8.9, 0)), 0.4, { lip: 1.0 }).out();
}
// the factory knob: long and tapered, wider at its end, three rings near the end (the photo: 15.6 mm at the stem,
// 26 mm at the end, 38 mm long)
function gsxHmrKnobAx() { return [[-112.6, -28.5, 36], [-118, -65, 44.5]]; }
function gsxHmrKnobC() { var A = gsxHmrKnobAx(); return [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2, (A[0][2] + A[1][2]) / 2]; }
function gsxHmrKnob() {
  var A = gsxHmrKnobAx(), a = A[0], b = A[1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
  var prof = gsxShape([[-4, 0, 0], [-4, 4.3, 0], [0, 4.3, 0], [0, 7.4, 0.6], [L * 0.55, 9.8, 30], [L - 9.5, 11.6, 4], [L - 1.6, 12.0, 1.2], [L, 10.6, 0.8], [L, 0, 0]], 0, 0.25);
  var body = GSXS.revolveX(prof, 0, 0);
  var rings = { f: function (x, y, z) { var r = Math.hypot(y, z), m = 1e9; [L - 8.2, L - 5.6, L - 3.0].forEach(function (c) { m = Math.min(m, Math.max(Math.abs(x - c) - 0.45, 11.0 - r)); }); return m; }, b: [L - 9.5, -13, -13, L - 2, 13, 13] };
  var out = gsxPart().sdf("black", GSXS.sub(body, 0.25, rings), 0.3, { lip: 1.0 }).out();
  var q = new pt.Quaternion().setFromUnitVectors(new pt.Vector3(1, 0, 0), new pt.Vector3(d[0] / L, d[1] / L, d[2] / L));
  var m = new pt.Matrix4().compose(new pt.Vector3(a[0], a[1], a[2]), q, new pt.Vector3(1, 1, 1));
  out.forEach(function (it) { if (it && it.geo) it.geo.applyMatrix4(m); });
  return out;
}
// the shroud: round, its back sloping down at 45 degrees; black
function gsxHmrShroud() {
  var S = GSXS, A = [-142, 4.4], nx = -0.707, ny = 0.707;
  var cap = S.inter(S.cyl("x", -149.6, -109.4, 0.8, 0, 12.6, 1.4), S.plane(nx, ny, 0, nx * A[0] + ny * A[1]), 1.8);
  return gsxPart().sdf("black", cap, 0.3, { lip: 1.0 }).out();
}
// the two-position safety on the right under the shroud, and the red dot that shows when it is off
function gsxHmrSafety() {
  var S = GSXS, s = GSX_HMR.safety, a = gsxHmrP(s[0], s[3]), b = gsxHmrP(s[1], s[2]), r = gsxHmrP(GSX_HMR.red[0], GSX_HMR.red[1]);
  var lv = S.box(a[0], b[0], a[1], b[1], 10.8, 14.6, 1.6);
  var zr = Math.sqrt(Math.max(1, 12.6 * 12.6 - (r[1] - 0.8) * (r[1] - 0.8)));
  return gsxPart().sdf("black", lv, 0.22, { lip: 1.0 }).sdf("redAnodized", S.cyl("z", zr - 0.8, zr + 0.35, r[0], r[1], 1.25, 0.3), 0.15, { lip: 1.0 }).out();
}
// the one-piece Picatinny base on the short action: a saddle on the round top, the rail and its teeth, four screws
function gsxHmrRail() {
  var Rl = GSX_HMR.rail, e = Rl.top, R = GSX_HMR.R + 0.05, a = Math.sqrt(R * R - 64), th = Math.atan2(a, 8) / (Math.PI / 180);
  var sad = N([[8, e - 9], [-8, e - 9]].concat(mn(0, 0, R, 180 - th, th, 8)));
  var k = new U();
  k.add("black", Pe(sad, Rl.x0, Rl.x1, 1), Gr(Rl.x0, Rl.x1, e, { phase: Rl.phase, neck: 9 }));
  k.add("steel", Rl.screws.map(function (x) { return de(2.6, e - 3.4, e - 2.9, x, 0, 12); }));
  return k.build();
}
// the #6-contour barrel: the shank, the taper, the threaded tenon under the protector
function gsxHmrBarrel(V) {
  var pts = [[GSX_HMR.x1 - 0.5, 0], [GSX_HMR.x1 - 0.5, 15.6], [GSX_HMR.x1, 16.2]], x;
  for (x = 60; x < V - 1; x += x < 140 ? 4 : 24) pts.push([x, gsxHmrBr(x, V)]);
  pts.push([V - 0.6, gsxHmrBr(V, V)], [V, gsxHmrBr(V, V) - 0.6], [V, 7.9], [V + 15.6, 7.9], [V + 16, 7.5], [V + 16, 3.9]);
  var k = new U();
  k.add("metal", fe(pts, 0, 0, 72));
  k.add("black", fe([[V + 16, 3.9], [V + 10, 3.9], [V + 10, 0]], 0, 0, 32));
  return k.build();
}
// the AICS-pattern magazine: the body in the well, the floorplate below the stock, deeper at the back; on its side a
// panel of square dimples and a plain recess ahead of it
function gsxHmrMag() {
  var S = GSXS, m = GSX_HMR.mag, a = gsxHmrP(m.body[0], m.body[2]), b = gsxHmrP(m.body[1], m.body[3]);
  var body = S.box(a[0], b[0], b[1] - 0.3, -16, -11.3, 11.3, 1.2);
  var f0 = gsxHmrP(m.fp[0], m.fp[2]), f1 = gsxHmrP(m.fp[1], m.fp[3]), yb0 = gsxHmrP(0, m.fp[3])[1], yb1 = gsxHmrP(0, m.fp[4])[1];
  var fpSh = gsxShape([[f0[0], f0[1], 0.8], [f1[0], f0[1], 0.8], [f1[0], yb1, 2.4], [f0[0], yb0, 2.4]], 0, 0.25);
  var fp = S.extrude(fpSh, 12.4, 1.8);
  var gA = gsxHmrP(m.grid[0], m.grid[2]), gB = gsxHmrP(m.grid[1], m.grid[3]), pA = gsxHmrP(m.pan[0], m.pan[2]), pB = gsxHmrP(m.pan[1], m.pan[3]);
  var gS = gsxShape([[gA[0], gB[1], 1.5], [gB[0], gB[1], 1.5], [gB[0], gA[1], 1.5], [gA[0], gA[1], 1.5]], 0, 0.25);
  var pS = gsxShape([[pA[0], pB[1], 1.5], [pB[0], pB[1], 1.5], [pB[0], pA[1], 1.5], [pA[0], pA[1], 1.5]], 0, 0.25);
  var rec = { f: function (x, y, z) { return Math.max(Math.min(gS.d(x, y), pS.d(x, y)), 10.7 - Math.abs(z)); }, b: [gA[0] - 1, b[1], -12, pB[0] + 1, a[1], 12] };
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.5 || gS.d(x, y) > -0.8) return null;
    return [4, 0, 2.1, 1];
  };
  return gsxPart().sdf("black", S.sub(S.blend(0.6, body, fp), 0.2, rec), 0.35, { lip: 1.0, tex: tex }).out();
}
// the guard (the bottom metal here) and the paddle release ahead of it, on its pin
function gsxHmrGuard() {
  var S = GSXS, p = gsxHmrP(GSX_HMR.relPin[0], GSX_HMR.relPin[1]);
  var g = S.sub(S.extrude(gsxHmrSh(GSX_HMR.guard, 0.25), 6.4, 2.0), 0.4, gsxZPrism(gsxHmrSh(GSX_HMR.guardIn, 0.2), -10, 10));
  var rel = S.extrude(gsxHmrSh(GSX_HMR.release, 0.2), 4.4, 1.2);
  var pin = S.cyl("z", -5.0, 5.0, p[0], p[1], 1.35, 0.3);
  return gsxPart().sdf("black", S.union(g, rel), 0.25, { lip: 1.0 }).sdf("steel", pin, 0.2, { lip: 1.0 }).out();
}
// the curved trigger and its housing in the stock
function gsxHmrTrigger() {
  var S = GSXS, shoe = S.extrude(gsxHmrSh(GSX_HMR.trigger, 0.2), 3.1, 1.0), hs = S.box(-142, -108, -50, -14, -8.5, 8.5, 1.2);
  return gsxPart().sdf("black", S.union(shoe, hs), 0.22, { lip: 1.0 }).out();
}
// ---------- stock: half width and edge round by place
function gsxHmrStW(x, y) {
  var w = 20.8 - 4.6 * gsxSm((x + 300) / 40) * (1 - gsxSm((x + 175) / 30)) + 3.6 * gsxSm((x - 40) / 50) - 1.2 * gsxSm((x - 290) / 30);
  if (x < -270) w -= 1.6 * gsxSm((y + 30) / 14);
  var c = gsxHmrP(352, 132), ex = (x - c[0]) / 30, ey = (y - c[1]) / 36;
  w += 1.6 * gsxSm((1 - ex * ex - ey * ey) / 0.7);
  return w;
}
function gsxHmrStR(x, y) {
  var tb = gsxSm((-285 - x) / 20), tf = gsxSm((x + 150) / 20);
  var rb = gsxLerp(8, 2.8, gsxSm((y + 58) / 10)), rf = gsxLerp(6.0, 3.0, gsxSm((y + 16) / 6));
  var r = gsxLerp(gsxLerp(6.5, rb, tb), rf, tf);
  return gsxLerp(r, 2.5, gsxSm((-440 - x) / 4));
}
function gsxHmrStock() {
  var S = GSXS, G = GSX_HMR, bs = gsxHmrSh(G.stock, 0.35);
  var body = S.extrude(bs, gsxHmrStW, gsxHmrStR);
  // the recesses: the forend's long panel (0.8 mm) and the panel round the thumbwheel (1.2 mm), soft edged; the
  // grip's palm-swell panel as a pressed line round it
  var feS = gsxHmrSh(G.fe, 0.25), paS = gsxHmrSh(G.panel, 0.25), grS = gsxHmrSh(G.grip, 0.25), grL = gsxMvLine(gsxHmrPts(G.grip.concat([G.grip[0]])).map(function (p) { return [p[0], p[1]]; }));
  var disp = function (x, y) {
    var d = 0, q;
    if (x > 35 && x < 280) d = 0.8 * gsxSm((-feS.d(x, y) + 0.3) / 0.8);
    else if (x < -280 && x > -380 && y < -55) d = 1.2 * gsxSm((-paS.d(x, y) + 0.3) / 0.7);
    if (x < -160 && x > -280 && y < -45) { q = grL(x, y) / 1.0; if (q < 1) d = Math.max(d, 0.45 * (1 - q * q) * (1 - q * q)); }
    return d;
  };
  var gbody = { f: function (x, y, z) { return (body.f(x, y, z) + disp(x, y)) / 1.4; }, b: body.b };
  var lathe = [[GSX_HMR.x1 - 2, 0], [GSX_HMR.x1 - 2, 18.2]];
  for (var x = 56; x < 340; x += 12) lathe.push([x, gsxHmrBr(x, 540) + 1.8]);
  lathe.push([340, 0]);
  var ch = S.revolveX(gsxShape(lathe.map(function (p) { return [p[0], p[1], 0]; }), 0, 0.3), 0, 0);
  var cups = G.cups.map(function (c) { var q = gsxHmrP(c[0], c[1]); return q; });
  var cupCut = cups.map(function (q) { var w = gsxHmrStW(q[0], q[1]); return S.sub(S.cyl("z", -w - 2, w + 2, q[0], q[1], 6.6, 0), 0, S.cyl("z", -w + 7, w - 7, q[0], q[1], 8, 0)); });
  var cuts = [ch,
    S.cyl("x", -99.5, 54.5, 0, 0, 17.9, 0),
    S.cyl("x", -110.5, -97.5, 0, 0, 11.9, 0),
    S.cyl("x", -150.5, -108, 0.8, 0, 13.1, 0),
    S.box(-72.6, 10.6, -92, -16, -11.9, 11.9, 0.5),
    S.box(-131, -117, -62, -40, -4.2, 4.2, 0.4),
    S.box(-82.5, -72, -62, -44, -5.0, 5.0, 0.4)].concat(cupCut);
  var st = S.sub.apply(null, [gbody, 0.45].concat(cuts));
  // the steel: the flush cups' liners on both sides, the second front stud, the thumbwheel's axle hidden
  var steel = [];
  cups.forEach(function (q) { var w = gsxHmrStW(q[0], q[1]); [1, -1].forEach(function (sg) {
    var z0 = sg * (w - 6.2), z1 = sg * (w - 0.9);
    steel.push(S.sub(S.cyl("z", Math.min(z0, z1), Math.max(z0, z1), q[0], q[1], 6.5, 0.4), 0.2, S.cyl("z", Math.min(z0, z1) + (sg > 0 ? 1.2 : -2), Math.max(z0, z1) + (sg > 0 ? 2 : -1.2), q[0], q[1], 4.7, 0)));
  }); });
  var s2 = gsxHmrP(G.studS[0], G.studS[1]);
  steel.push(gsxHmrStudSdf(s2[0], s2[1]));
  // the thumbwheel in its panel: a black wheel whose ribbed edge stands out of the recess
  var wh = G.wheel, wa = gsxHmrP(wh[0], wh[3]), wb = gsxHmrP(wh[1], wh[2]), wc = [(wa[0] + wb[0]) / 2, (wa[1] + wb[1]) / 2];
  var wz = gsxHmrStW(wc[0], wc[1]) - 1.2;
  var wbx = S.box(wa[0], wb[0], wa[1], wb[1], -wz - 1.5, wz + 1.5, 2.2);
  var wheel = { f: function (x, y, z) {
      var bx = wbx.f(x, y, z);
      var rib = 0.35 * Math.cos((x - wa[0]) * Math.PI * 2 / 1.6);
      return bx + (Math.abs(z) > wz ? 0.3 + rib * 0.5 : 0);
    }, b: [wa[0] - 1, wa[1] - 1, -wz - 2.5, wb[0] + 1, wb[1] + 1, wz + 2.5] };
  var tex = function (x, y, z, nx, ny, nz) {
    if (Math.abs(nz) < 0.35) return null;
    if (x > 35 && x < 280 && feS.d(x, y) < -0.6) return [1, 0, 0.95, 0.36];   // a coarser pebble in the panels: at 1.1 mm and 0.55 the lattice read as a weave
    if (x < -160 && x > -280 && y < -45 && grS.d(x, y) < -0.8) return [1, 0, 0.95, 0.32];
    return [1, 0, 0.7, 0.18];
  };
  var out = gsxPart().sdf("furniture", st, 0.6, { lip: 1.25, tex: tex }).sdf("steel", S.union.apply(null, steel), 0.25, { lip: 1.0 }).sdf("black", wheel, 0.25, { lip: 1.0 }).out();
  return gsxRagSolid(out);
}
// the adjustable cheekpiece on its two steel posts
function gsxHmrComb() {
  var S = GSXS, G = GSX_HMR, c = S.extrude(gsxHmrSh(G.riser, 0.25), 16.4, 5.5);
  var tex = function (x, y, z, nx, ny, nz) { return Math.abs(nz) < 0.35 && ny < 0.5 ? null : [1, 0, 0.7, 0.18]; };
  var posts = G.posts.map(function (px) { var a = gsxHmrP(px, G.postY[0]), b = gsxHmrP(px, G.postY[1]); return S.cyl("y", b[1], a[1], a[0], 0, 2.6, 0.4); });
  return gsxRagSolid(gsxPart().sdf("furniture", c, 0.45, { lip: 1.1, tex: tex }).sdf("steel", S.union.apply(null, posts), 0.25, { lip: 1.0 }).out());
}
// the rubber pad and the three length-of-pull spacers ahead of it
function gsxHmrPad() {
  var S = GSXS, G = GSX_HMR, sp = G.spacers, plates = [];
  for (var i = 0; i < 3; i++) {
    var a = gsxHmrP(sp[i] + 0.25, 38.2), b = gsxHmrP(sp[i + 1] - 0.25, 184.8);
    plates.push(S.box(a[0], b[0], b[1], a[1], -20.6, 20.6, 1.6));
  }
  var pad = S.extrude(gsxHmrSh(G.pad, 0.25), 21.0, 4.5);
  return gsxRagSolid(gsxPart().sdf("rubber", pad, 0.55, { lip: 1.2 }).sdf("polymer", S.union.apply(null, plates), 0.5, { lip: 1.1 }).out());
}
// a bare swivel stud as Bergara's photo shows all three: a round post with a cross hole on a washer, standing
// out of the stock at (x, y); a sling brings its own swivels
function gsxHmrStudSdf(x, y) {
  var S = GSXS;
  return S.sub(S.union(S.cyl("y", y - 7.6, y + 1, x, 0, 3.3, 0.6), S.cyl("y", y - 0.9, y + 1, x, 0, 5.2, 0.4)), 0.2, S.cyl("z", -5, 5, x, y - 5.2, 1.6, 0));
}
function gsxHmrStudGeo() { return gsxPart().sdf("steel", gsxHmrStudSdf(0, 0), 0.25, { lip: 1.0 }).out(); }
function gsxHmrStud(i) { var s = i === 1 ? GSX_HMR.studR : i === 2 ? GSX_HMR.studS : GSX_HMR.studF; return gsxHmrP(s[0], s[1]); }
// the sling from the rear front stud to the butt's stud, as the base hangs it on the bolt rifles
function gsxHmrSling(t) { var f = gsxHmrStud(2), r = gsxHmrStud(1); return gsxSlingBolt(t, [f[0], f[1] - 9.6, 0], [r[0], r[1] - 9.6, 0]); }
// a part's geometry stretched along x so that [a0, a1] lands on [b0, b1] (the firing pin and its spring in the
// shorter bolt)
function gsxHmrRemapX(list, a0, a1, b0, b1, key) {
  return H("bolt/hmr/remap/" + key, function () {
    var s = (b1 - b0) / (a1 - a0);
    return (list || []).map(function (it) { var g = it.geo.clone(); g.applyMatrix4(new pt.Matrix4().makeTranslation(-a0, 0, 0)); g.applyMatrix4(new pt.Matrix4().makeScale(s, 1, 1)); g.applyMatrix4(new pt.Matrix4().makeTranslation(b0, 0, 0)); return Object.assign({}, it, { geo: g }); });
  });
}
// ---------- the parts list (called from gsxBoltAssemble, after the bolt rifle's assembler): the HMR's own drawing
// swapped in, its pieces moved to the short action's layout, the scope moved onto its rail
function gsxHmrPost(res, t) {
  if (!res || !res.parts || !gsxHmrOn(t) || !gsxHmrFac(t, "stock")) return;
  var P = res.parts, F = res.anchors || {}, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("bolt/hmr/" + k, function () { return gsxHmrTry(k, fn); }); };
  var V = null, mz = by("muzzle") || by("thread-protector"); if (mz && mz.at) V = mz.at[0];
  for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "recoil-lug") P.splice(i, 1);
  put("receiver", cache("receiver", gsxHmrReceiver), "Bergara's B-14 short action: a round receiver on Remington 700 lines, drilled and tapped for 700-style scope bases. The hole on the right of the front ring lets gas out if a case ever gives way.");
  if (gsxHmrFac(t, "barrel") && V != null) put("barrel", cache("barrel/" + V, function () { return gsxHmrBarrel(V); }));
  if (by("scope-base")) put("scope-base", cache("rail", gsxHmrRail));
  put("bolt-body", cache("bolt", gsxHmrBolt));
  put("bolt-handle", cache("handle", gsxHmrHandle));
  var kp = by("bolt-knob");
  if (kp) {
    if (gsxHmrFac(t, "boltKnob")) kp.geo = cache("knob", gsxHmrKnob);
    else { var kc = gsxHmrKnobC(), m0 = typeof MT !== "undefined" ? MT : [-219, -13, 44]; kp.at = [kc[0] - m0[0], kc[1] - m0[1], kc[2] - m0[2]]; }
  }
  put("bolt-shroud", cache("shroud", gsxHmrShroud));
  var fp = by("firing-pin"); if (fp && fp.geo) fp.geo = gsxHmrRemapX(fp.geo, -253.7, -8.0, -147, -6, "pin");
  var fps = by("firing-pin-spring"); if (fps && fps.geo) fps.geo = gsxHmrRemapX(fps.geo, -199.6, -120.2, -100, -40, "spring");
  // the action screws: the front one flush with the stock's bottom ahead of the magazine, the rear one behind the trigger
  ["front-action-screw", "rear-action-screw"].forEach(function (k, j) { var p = by(k); if (p) p.at = j ? [88, 0, 0] : [40, 5.1, 0]; });
  if (gsxHmrFac(t, "trigger")) put("trigger", cache("trigger", gsxHmrTrigger));
  var bm = by("bottom-metal"), bmc = Xi(t, "bottomMetal");
  if (bm && (!bmc || bmc.id === "ba-bm-factory")) { bm.geo = cache("guard", gsxHmrGuard); bm.name = "Trigger guard and magazine release"; bm.blurb = "The guard round the trigger and the paddle just ahead of it: pushing the paddle forward lets the AICS-pattern magazine drop out of its well."; }
  if (gsxHmrFac(t, "magazine")) put("magazine", cache("mag", gsxHmrMag));
  var sp = put("stock", cache("stock", gsxHmrStock), "Bergara's HMR stock, moulded around a mini-chassis that beds the action: a near-vertical grip with a palm swell, a flat forend that sits steady on a bag, QD flush cups on both sides of the butt and forend, and studs underneath for a sling and a bipod.");
  if (sp) sp.name = "Stock";
  put("recoil-pad", cache("pad", gsxHmrPad), "Rubber pad on three spacers: taking spacers out or adding them sets the length of pull to fit the shooter.");
  var f = gsxHmrStud(0), r = gsxHmrStud(1), fs = by("front-stud"), rs = by("rear-stud");
  if (fs) { fs.at = [f[0], f[1], 0]; fs.geo = cache("stud", gsxHmrStudGeo); }
  if (rs) { rs.at = [r[0], r[1], 0]; rs.geo = cache("stud", gsxHmrStudGeo); }
  var sl = by("sling"), slc = Xi(t, "sling");
  if (sl && slc) { var sty = slc.p && slc.p.style; sl.geo = H("bolt/hmr/sling/" + sty, function () { return gsxHmrSling(sty); }); }
  // a bipod clamps to the front stud (a rail adapter on it)
  var bpr = by("bipod-rail"), bp = by("bipod");
  if (bpr && bpr.at) {
    var dx = f[0] - bpr.at[0], dy = f[1] - bpr.at[1];
    bpr.at = [bpr.at[0] + dx, bpr.at[1] + dy, bpr.at[2]];
    if (bp && bp.at) bp.at = [bp.at[0] + dx, bp.at[1] + dy, bp.at[2]];
  }
  var grpS = sp ? sp.group : undefined;
  if (!Xi(t, "cheek")) P.push({ key: "comb", name: "Adjustable cheekpiece", group: grpS, blurb: "The cheekpiece rides on two steel posts; the thumbwheel in the panel below it sets its height, so the eye lines up behind a scope.", geo: cache("comb", gsxHmrComb), explode: [-40, -95, 0], at: [0, 0, 0] });
  P.push({ key: "safety", name: "Safety", group: (by("trigger") || {}).group, blurb: "Two-position safety on the right, under the bolt's shroud: forward to fire, which shows the red dot; back for safe.", geo: cache("safety", gsxHmrSafety), explode: [-50, 70, 0], at: [0, 0, 0] });
  // the scope and its rings, or a red dot, moved onto the short action's rail
  var Rl = GSX_HMR.rail, sc = by("scope"), rr = by("rear-ring"), fr = by("front-ring"), od = by("optic"), sb = by("scope-base");
  var dT = 0;
  if (sc && rr && fr) {
    var off = (t.offsets && t.offsets.optic) || 0, tv = sc.travel || { min: 0, max: 0 }, o0 = Math.max(tv.min, Math.min(tv.max, off));
    var gap = fr.at[0] - rr.at[0], mid0 = (rr.at[0] + fr.at[0]) / 2 - o0 * 10, mid = (Rl.x0 + Rl.x1) / 2;
    var r0 = mid - gap / 2, lo = Math.ceil((Rl.x0 + 11 - r0) / 10), hi = Math.floor((Rl.x1 - 11 - (r0 + gap)) / 10);
    if (lo > hi) { lo = hi = Math.round((lo + hi) / 2); }
    var a0 = Math.min(0, lo), a1 = Math.max(0, hi), o1 = Math.max(lo, Math.min(hi, off)), ddx = mid - mid0 + o1 * 10 - o0 * 10;
    [sc, rr, fr].forEach(function (p) { p.at = [p.at[0] + ddx, p.at[1] + dT, p.at[2]]; });
    sc.travel = { min: a0, max: a1 };
    if (F.optic) F.optic = [F.optic[0] + ddx, F.optic[1] + dT, F.optic[2]];
    if (F.rings) F.rings = [F.rings[0] + ddx, F.rings[1] + dT, F.rings[2]];
  } else if (od && od.at) {
    od.at = [Math.max(Rl.x0 + 30, Math.min(Rl.x1 - 30, od.at[0] + 100)), od.at[1] + dT, od.at[2]];
    if (F.optic) F.optic = [od.at[0], F.optic[1] + dT, F.optic[2]];
  }
  F.stock = [-330, -60, 22]; F.cheek = [-340, 4, 0]; F.scopeBase = [-25, Rl.top - 4, 12];
  F.magazine = [-30, -70, 14]; F.bottomMetal = [-100, -75, 5]; F.trigger = [-124, -66, 5];
  var kc2 = gsxHmrKnobC(); F.boltKnob = [kc2[0], kc2[1], kc2[2] + 11]; F.bolt = [-40, 6, 12];
  F.bipod = [f[0], f[1] - (bp ? 60 : 14), 0]; F.sling = [(f[0] + r[0]) / 2, Math.min(f[1], r[1]) - (slc ? 100 : 30), 0];
}
