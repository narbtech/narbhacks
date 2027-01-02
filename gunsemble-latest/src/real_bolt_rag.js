// ---------- Ruger American Gen II (46902) drawn after Ruger's own photo (2026-12-24) ----------
// Shape and proportions only, no markings. Ruger's right-side product photo (ruger.com/productImages/46902/detail/1.jpg,
// 1500 x 334): the scope base's teeth stand 13.07 px apart, so 0.766 mm a pixel for their 10.01 mm pitch, and the
// rifle then measures 1041 mm against Ruger's 41.25 in. x runs from the receiver's front (the bolt platform's 0),
// y from the bore: model x = (px - 762) * 0.766, y = (89.5 - py) * 0.766. The bolt platform draws a Remington-type
// action in a Hogue-type stock; the American is laid out differently: a shorter round receiver (157 mm) with its
// rail lower on it (top 26.4 above the bore, not 30), an oval port, the bolt shroud sloping down behind it, the
// handle nearly straight down to a big ball knob, a tang safety behind the shroud, the trigger guard moulded in the
// stock with the magazine's paddle release ahead of it. Ruger's spec sheet (46902): gray splatter stock; a soft
// rubber pad whose geometry collapses progressively; a 1.75 in spacer (length of pull 13.75 or 12 in); an installed
// low comb that comes off; Cerakote gun metal gray on the barrel, brake, receiver and bolt handle; a medium contour
// barrel with deep spiral flutes, threaded 5/8-24, with a radial-port brake; a three-position tang safety that can
// lock the bolt; the Marksman Adjustable trigger (3 to 5 lb); a one-piece stainless three-lug bolt with a 70-degree
// throw; an oversized handle threaded 5/16-24 for its knob; a one-piece Picatinny base; an AI-style 3-round
// magazine; steel sling swivel studs. The photo's barrel has five flutes, one turn in 216 mm (counted on it).
// Drawn only on the Gen II with its own stock on (the stock and the action's layout belong together); the barrel,
// brake, magazine, trigger and knob each only while that slot holds the factory part.
var GSX_RAG = {
  id: "ruger-american-gen2-308",
  k: 0.766, px0: 762, py0: 89.5,
  R: 15.9, x0: -157,
  rail: { x0: -153.2, x1: -3.1, top: 26.4, phase: 0.6 },
  // stock outline (photo px, fillet mm): the top from the spacer's rear, the comb's pocket, the wrist and tang, the
  // receiver and forend top, the tip, the forend's bottom, the magazine and the release, the moulded guard, the grip,
  // the belly, the scallop for the rear stud and the step behind it
  stock: [[121, 131, 0], [140, 128, 6], [156, 121, 8], [166, 108, 3], [169.5, 104, 1], [172, 104.5, 0.5], [175, 135, 1],
    [343, 134.2, 1], [355, 126, 2.5], [360.5, 113, 3], [372, 109, 6], [386, 111, 9], [405, 121, 12], [425, 128, 12],
    [445, 125, 12], [462, 118, 9], [482, 109, 8], [500, 101, 6], [515, 94.5, 6], [540, 91.4, 10], [575, 90.8, 0],
    [770, 90.6, 0], [868, 90.6, 8], [900, 96, 10], [960, 98.5, 0], [1040, 100, 4], [1066, 101, 4], [1076, 106, 3],
    [1078.5, 114, 4], [1074.5, 124, 4], [1062, 129.5, 5], [1000, 132.6, 0], [900, 138, 0], [800, 144, 0], [770, 146, 0],
    [714, 148.7, 1], [607, 150, 1], [596, 151, 1], [590, 152, 1.5], [585, 156.5, 1.5], [520, 157, 1], [515, 157.5, 2], [502, 157.5, 6],
    [488, 161, 10], [472, 168, 12], [458, 178, 12], [447, 189, 10], [438, 202, 8], [431, 214, 5], [426, 221.5, 3],
    [416, 222.8, 3], [402, 220.8, 3], [390, 217, 4], [382, 211, 4], [375, 203, 5], [368, 199, 6], [350, 201.5, 0],
    [330, 208, 0], [300, 219, 0], [270, 229.5, 0], [251, 236, 0], [239, 240, 2], [230, 237, 2], [222, 234.5, 2],
    [219.5, 236.5, 1], [218.5, 242, 1], [215, 247, 2], [209, 251, 0], [200, 255.5, 0], [160, 271.5, 0], [130, 283, 3],
    [121, 286, 0]],
  // the trigger guard, moulded with the stock: its outside (the top inside the stock) and its opening
  guard: [[591, 150, 0], [593, 160, 3], [590.5, 173, 5], [580, 185, 6], [563, 191.5, 7], [544, 190.5, 7], [530, 184, 6],
    [522.5, 173, 4], [520.5, 162, 3], [518, 150, 0]],
  guardIn: [[528, 157, 1], [582, 157, 2], [585, 165, 3], [583, 176, 4], [575, 184, 4], [562, 187.5, 5], [546, 187, 5],
    [534, 182, 4], [529, 174, 3], [527, 165, 2]],
  comb: [[169, 101, 0.6], [175.5, 136, 0.6], [343, 134.6, 0.6], [352, 131, 2], [357.5, 124, 3], [358.5, 112, 4],
    [352, 100, 5], [340, 93.5, 5], [320, 92.6, 0], [190, 92.6, 0], [176, 94, 3], [170.5, 97.5, 1.5]],
  pad: [[121, 130.5, 0.5], [96, 130.5, 4], [87.5, 134, 4], [84, 142, 3], [83.5, 152, 0], [85, 280, 4], [88.5, 288, 3],
    [96, 291.5, 2], [121, 287, 0.5]],
  padWin: [88.5, 151, 112.5, 276], padZig: [[89, 152], [112, 176], [89, 200], [112, 224], [89, 248], [112, 272]],
  seam: [[176.5, 134], [190.5, 260]],
  swell: [440, 175, 28, 26],
  ridge: 104,
  port: [612, 71, 705, 89], vent: [731.7, 89.3],
  knob: [557.5, 138.5],
  trigger: [[541, 156, 0.4], [548, 156, 0.6], [551.5, 163, 2], [551, 171, 3], [547, 178.5, 3], [540, 183.5, 2],
    [534.5, 184.5, 0.8], [533, 182.5, 0.8], [539, 177, 3], [542.5, 170, 3], [543, 163, 2]],
  release: [[598, 151.5, 0.4], [606, 151.5, 0.4], [606.5, 172, 2], [604.5, 186, 2], [601.5, 193, 1.2], [598, 192, 1.2],
    [597, 178, 2], [597, 160, 0.6]],
  relPin: [598.5, 168.5],
  mag: [607, 712, 155, 170],
  studF: [997, 132.6], studR: [222.5, 234.5],
  safety: [465, 480, 106, 115]
};
function gsxRagP(px, py) { return [(px - GSX_RAG.px0) * GSX_RAG.k, (GSX_RAG.py0 - py) * GSX_RAG.k]; }
function gsxRagPts(a) { return a.map(function (p) { var q = gsxRagP(p[0], p[1]); return [q[0], q[1], p.length > 2 ? p[2] : 0]; }); }
function gsxRagOn(t) { return !!t && t.firearmId === GSX_RAG.id; }
// the bolt platform's own pick lookup: true while the slot holds the copy made for this firearm
function gsxRagFac(t, slot) { var c = t && t.picks && typeof Xi === "function" ? Xi(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_RAG.id); }
function gsxRagSh(pts, cs) { return gsxShape(gsxRagPts(pts), 0, cs || 0.3); }
function gsxRagSolid(list) { (list || []).forEach(function (o) { if (o && o.geo && o.geo.userData) o.geo.userData.gsxSolid = true; }); return list; }
function gsxRagTry(name, fn) { return gsxPs90Try("rag2-" + name, fn); }
// the barrel's outside radius along it (its taper after the shank, read off the photo's top edge)
var GSX_RAG_BR = [[13.8, 15.0], [29, 14.9], [67, 13.4], [105, 11.1], [144, 9.6], [182, 9.2], [1000, 9.2]];
function gsxRagBr(x) {
  var P = GSX_RAG_BR;
  if (x <= P[0][0]) return P[0][1];
  for (var i = 1; i < P.length; i++) if (x <= P[i][0]) return gsxLerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return P[P.length - 1][1];
}

// ---------- receiver: a round tube with its bore, the oval port on the right with a chamfer that follows the round
// outside, the gas vent ahead of it and the notch the handle's base turns down into
function gsxRagReceiver() {
  var S = GSXS, R = GSX_RAG.R, X0 = GSX_RAG.x0;
  var dep = function (y, z) { return R - Math.sqrt(y * y + z * z); };
  var tube = S.sub(S.cyl("x", X0, 0, 0, 0, R, 1.0), 0, S.cyl("x", X0 - 1, 1, 0, 0, 9.4, 0));
  var a = gsxRagP(GSX_RAG.port[0], GSX_RAG.port[1]), b = gsxRagP(GSX_RAG.port[2], GSX_RAG.port[3]);
  var pr = gsxLvPill([[a[0], b[1]], [b[0], b[1]], [b[0], a[1]], [a[0], a[1]]], 0);
  var port = { f: function (x, y, z) { return Math.max(pr.d(x, y) - Math.max(0, 0.7 - dep(y, z)), 5 - z); }, b: [a[0] - 2, b[1] - 2, 5, b[0] + 2, a[1] + 2, R + 1] };
  var v = gsxRagP(GSX_RAG.vent[0], GSX_RAG.vent[1]);
  var vent = { f: function (x, y, z) { return Math.max(Math.hypot(x - v[0], y - v[1]) - 1.1 - Math.max(0, 0.4 - dep(y, z)), 8 - z); }, b: [v[0] - 2, v[1] - 2, 8, v[0] + 2, v[1] + 2, R + 1] };
  var notch = S.box(X0 - 2, -141.2, -3, 16.5, 3, 20, 0.6);
  var rcv = S.sub(tube, 0.35, port, vent, notch);
  return gsxPart().sdf("metal", rcv, 0.4, { lip: 1.0 }).out();
}
// the stainless bolt: seen through the port as a plain bright cylinder
function gsxRagBolt() {
  var S = GSXS;
  var b = S.sub(S.cyl("x", -156, -22, 0, 0, 9.0, 0.6), 0.15, S.cyl("x", -61, -58.5, 0, 0, 10, 0), S.cyl("x", -120.5, -118, 0, 0, 10, 0));
  b = S.union(b, S.cyl("x", -60.8, -58.7, 0, 0, 8.7, 0.2), S.cyl("x", -120.3, -118.2, 0, 0, 8.7, 0.2));
  return gsxPart().sdf("stainless", b, 0.45, { lip: 1.0 }).out();
}
// the handle: its base around the bolt's rear (in the receiver's notch when closed) and the stem, nearly straight
// down and a little back, tapering to the knob's thread
var GSX_RAG_STEM = [[-149, -2, 10], [-151, -10.5, 16], [-152.5, -20, 23], [-154.5, -28.5, 28.5], [-156.4, -34.5, 32]];
function gsxRagHandle() {
  var S = GSXS, P = GSX_RAG_STEM, segs = [], n = P.length - 1;
  for (var i = 0; i < n; i++) segs.push(S.capsule(P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2], 5.0 - 1.2 * i / n, 5.0 - 1.2 * (i + 1) / n));
  var base = S.cyl("x", -156.3, -141.7, 0, 0, 11.3, 0.9);
  var h = S.blend.apply(null, [2.0, base].concat(segs));
  return gsxPart().sdf("metal", S.sub(h, 0, S.cyl("x", -170, -130, 0, 0, 9.05, 0)), 0.4, { lip: 1.0 }).out();
}
// the factory knob: a black ball, a little wider than tall in the photo
function gsxRagKnobC() { var q = gsxRagP(GSX_RAG.knob[0], GSX_RAG.knob[1]); return [q[0], q[1], 34]; }
function gsxRagKnob() {
  var S = GSXS, c = gsxRagKnobC();
  var k = S.blend(1.5, S.ellipsoid(c[0], c[1], c[2], 11, 10.4, 11), S.cyl("y", c[1] + 6, c[1] + 11, c[0] + 0.3, c[2] - 1.5, 4.6, 0.6));
  return gsxPart().sdf("black", k, 0.4, { lip: 1.1 }).out();
}
// the shroud behind the receiver: a round cap whose top slopes down to the rear, black
function gsxRagShroud() {
  var S = GSXS, A = [-194.6, -5.7], nx = -0.615, ny = 0.789;
  var cap = S.inter(S.cyl("x", -195.5, -156.4, 0, 0, 13.2, 1.2), S.plane(nx, ny, 0, nx * A[0] + ny * A[1]), 1.6);
  return gsxPart().sdf("black", cap, 0.3, { lip: 1.0 }).out();
}
// the three-position tang safety: a slider on the stock's tang behind the shroud, with ridges for the thumb
function gsxRagSafety() {
  var S = GSXS, s = GSX_RAG.safety, a = gsxRagP(s[0], s[3]), b = gsxRagP(s[1], s[2]);
  var bl = S.box(a[0], b[0], a[1] - 2.2, b[1], -4.8, 4.8, 1.8), rg = [];
  for (var i = 0; i < 3; i++) { var x = a[0] + 3.2 + i * 2.9; rg.push(S.box(x - 0.55, x + 0.55, b[1] - 0.55, b[1] + 1.2, -5.5, 5.5, 0)); }
  return gsxPart().sdf("black", S.sub.apply(null, [bl, 0.2].concat(rg)), 0.22, { lip: 1.0 }).out();
}
// the one-piece Picatinny base: a saddle on the receiver's round top, the rail and its teeth, screws in four slots
function gsxRagRail() {
  var Rl = GSX_RAG.rail, e = Rl.top, R = GSX_RAG.R + 0.05, a = Math.sqrt(R * R - 64), th = Math.atan2(a, 8) / (Math.PI / 180);
  var sad = N([[8, e - 9], [-8, e - 9]].concat(mn(0, 0, R, 180 - th, th, 8)));
  var k = new U();
  k.add("black", Pe(sad, Rl.x0, Rl.x1, 1), Gr(Rl.x0, Rl.x1, e, { phase: Rl.phase, neck: 9 }));
  k.add("steel", [-129.5, -99.5, -49.4, -19.4].map(function (x) { return de(2.6, e - 3.4, e - 2.9, x, 0, 12); }));
  return k.build();
}
// the barrel: a shank ring at the receiver, the medium taper, five deep spiral flutes (one turn in 216 mm), the
// threaded tenon under the brake. The fluted outside is a grid on the cylinder, not a meshed field: the flutes curve
// everywhere, so a field mesh fine enough for them came to 325,000 triangles; the grid needs 65,000.
function gsxRagFluteGeo(xa, xb, V) {
  var Np = 5, L = 216, rf = 2.6, D = 1.5, x0 = 106, x1 = V - 12, nt = Np * 22, nx = Math.max(2, Math.ceil((xb - xa) / 1.6));
  var cosH = Math.cos(Math.atan(2 * Math.PI * 9.2 / L)), pos = new Float32Array((nx + 1) * nt * 3), idx = [];
  var sminf = function (a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  for (var i = 0; i <= nx; i++) {
    var x = xa + (xb - xa) * i / nx, ro = gsxRagBr(x), fade = gsxSm((x - x0) / 18) * gsxSm((x1 - x) / 10), rc = ro + rf - D * fade;
    for (var j = 0; j < nt; j++) {
      var th = 2 * Math.PI * j / nt, ph = Np * (th + 2 * Math.PI * x / L) / (2 * Math.PI), dth = (ph - Math.round(ph)) * 2 * Math.PI / Np;
      var sd = ro * dth * cosH, r = ro;
      if (Math.abs(sd) < rf) r = sminf(ro, rc - Math.sqrt(rf * rf - sd * sd), 0.5);
      var o = (i * nt + j) * 3; pos[o] = x; pos[o + 1] = r * Math.sin(th); pos[o + 2] = r * Math.cos(th);
    }
  }
  for (i = 0; i < nx; i++) for (j = 0; j < nt; j++) {
    var a = i * nt + j, b = i * nt + (j + 1) % nt, c = (i + 1) * nt + j, d = (i + 1) * nt + (j + 1) % nt;
    idx.push(a, c, b, b, c, d);
  }
  var g = new pt.BufferGeometry();
  g.setAttribute("position", new pt.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return Zr(g);
}
function gsxRagBarrel(V) {
  var k = new U();
  k.add("metal", fe([[0, 0], [0, 15.3], [0.6, 15.9], [13.2, 15.9], [13.8, 15.3], [13.8, 0]], 0, 0, 72),
    gsxRagFluteGeo(13.8, V, V),
    fe([[V - 0.01, 9.2], [V, 8.6], [V, 7.9], [V + 15.6, 7.9], [V + 16, 7.5], [V + 16, 3.9]], 0, 0, 60));
  k.add("black", fe([[V + 16, 3.9], [V + 10, 3.9], [V + 10, 0]], 0, 0, 32));
  return k.build();
}
// Ruger's radial-port brake (placed at the barrel's shoulder): four rings of eight ports, alternate rings turned
// half a port, the bore through it
function gsxRagBrake() {
  var S = GSXS, Rb = 10.3, n = 8;
  var body = S.revolveX(gsxShape([[0, 7.95, 0], [0, 9.6, 0], [0.8, Rb, 0], [42.8, Rb, 0.8], [44, 9.1, 0.4], [44, 4.4, 0], [16, 4.4, 0], [16, 7.95, 0]], 0, 0.2), 0, 0);
  var holes = [6.3, 15.5, 25.3, 34.6].map(function (X0, j) {
    var off = j % 2 ? Math.PI / n : 0, rh = 1.9;
    return { f: function (x, y, z) {
      var rho = Math.hypot(y, z), th = Math.atan2(y, z) - off, k = Math.round(th / (2 * Math.PI / n)), d = th - k * 2 * Math.PI / n;
      var v1 = rho * Math.cos(d), v2 = rho * Math.sin(d);
      return Math.max(Math.hypot(x - X0, v2) - rh, 3.6 - v1, v1 - 12);
    }, b: [X0 - rh - 0.5, -12, -12, X0 + rh + 0.5, 12, 12] };
  });
  return gsxPart().sdf("metal", S.sub.apply(null, [body, 0.3].concat(holes)), 0.4, { lip: 1.0 }).out();
}
// the AI-style magazine: the body in the stock's well and its floorplate below the stock
function gsxRagMag() {
  var S = GSXS, m = GSX_RAG.mag, a = gsxRagP(m[0], m[2]), b = gsxRagP(m[1], m[3]);
  var body = S.box(a[0] + 0.5, b[0] - 0.5, a[1] - 0.2, -15, -11.3, 11.3, 1.2);
  var fp = S.box(a[0] - 0.4, b[0] + 0.4, b[1], a[1], -12.3, 12.3, 1.8);
  return gsxPart().sdf("black", S.blend(0.6, body, fp), 0.35, { lip: 1.0 }).out();
}
// the paddle release ahead of the guard, on its pin
function gsxRagRelease() {
  var S = GSXS, p = gsxRagP(GSX_RAG.relPin[0], GSX_RAG.relPin[1]);
  var pd = S.extrude(gsxRagSh(GSX_RAG.release, 0.2), 3.2, 0.8);
  var pin = S.cyl("z", -4.3, 4.3, p[0], p[1], 1.35, 0.3);
  return gsxPart().sdf("black", pd, 0.25, { lip: 1.0 }).sdf("steel", pin, 0.2, { lip: 1.0 }).out();
}
// the Marksman Adjustable trigger: the curved shoe with the black safety blade standing proud of its face, and the
// housing hidden in the stock
function gsxRagTrigger() {
  var S = GSXS, sh = gsxRagSh(GSX_RAG.trigger, 0.2);
  var shoe = S.extrude(sh, 3.6, 1.0);
  var bl = S.extrude(sh, 0.9, 0.3);
  var blade = { f: function (x, y, z) { return bl.f(x - 0.9, y, z); }, b: [bl.b[0] + 0.9, bl.b[1], bl.b[2], bl.b[3] + 0.9, bl.b[4], bl.b[5]] };
  var hs = S.box(-205, -152, -46, -16, -8, 8, 1);
  return gsxPart().sdf("stainless", shoe, 0.22, { lip: 1.0 }).sdf("black", S.union(blade, hs), 0.25, { lip: 1.0 }).out();
}
// ---------- stock: half width and edge round by place
function gsxRagStW(x, y) {
  var w = 20.5 - 3.5 * gsxSm((x + 420) / 90) + 3.0 * gsxSm((x + 200) / 40) - 2.7 * gsxSm((x - 20) / 220);
  if (x < -330) { w -= 2.6 * gsxSm((y + 28) / 12); w -= 1.4 * gsxSm((-118 - y) / 30); }
  var sw = GSX_RAG.swell, c = gsxRagP(sw[0], sw[1]), ex = (x - c[0]) / sw[2], ey = (y - c[1]) / sw[3];
  w += 1.5 * gsxSm((1 - ex * ex - ey * ey) / 0.7);
  if (x > -70) { var yr = (GSX_RAG.py0 - GSX_RAG.ridge) * GSX_RAG.k; w += 0.6 * gsxSm((yr + 0.6 - y) / 1.2) * gsxSm((x + 60) / 20); }
  var s0 = gsxRagP(GSX_RAG.seam[0][0], GSX_RAG.seam[0][1]), s1 = gsxRagP(GSX_RAG.seam[1][0], GSX_RAG.seam[1][1]);
  if (x < s0[0] + 6 && x > s1[0] - 16) { var ds = gsxRpcSeg([s0, s1], x, y); w -= 0.6 * Math.exp(-ds * ds / 0.2); }
  return w;
}
function gsxRagStR(x, y) {
  var r = x < -330 ? 9 : (x < -150 ? 8 : 7.5);
  if (x > -455 && x < -312 && y > -38) r = 1.8;
  if (x > -165 && x < 250 && y > -14) r = 2.8 + 3 * gsxSm((x - 80) / 60);
  if (x < -488) r = gsxLerp(r, 3, gsxSm((-488 - x) / 6));
  return r;
}
function gsxRagStock() {
  var S = GSXS;
  var guard = S.extrude(gsxRagSh(GSX_RAG.guard, 0.25), 4.2, 1.6);
  var st = S.blend(1.6, S.extrude(gsxRagSh(GSX_RAG.stock, 0.35), gsxRagStW, gsxRagStR), guard);
  var ch = S.revolveX(gsxShape([[-2, 0, 0], [-2, 17.4, 0], [13.8, 17.4, 4], [29, 16.4, 20], [67, 14.9, 30], [105, 12.6, 30], [144, 11.1, 30], [182, 10.7, 10], [262, 10.7, 0], [262, 0, 0]], 0, 0.3), 0, 0);
  var cuts = [
    ch,
    S.cyl("x", -160, 0.5, 0, 0, 16.15, 0),
    S.cyl("x", -196, -155, 0, 0, 13.6, 0),
    S.box(-119.4, -37.6, -75, -14, -11.6, 11.6, 0.5),
    gsxZPrism(gsxRagSh(GSX_RAG.guardIn, 0.2), -30, 30),
    S.box(-177, -157, -56, -38, -4.6, 4.6, 0.5),
    S.box(-128.6, -118.4, -58, -40, -4.4, 4.4, 0.4)
  ];
  st = S.sub.apply(null, [st, 0.5].concat(cuts));
  return gsxRagSolid(gsxPart().sdf("furniture", st, 0.6, { lip: 1.25 }).out());
}
// the low comb Ruger fits: black, rounded on top, set in the stock's pocket
function gsxRagComb() {
  var c = GSXS.extrude(gsxRagSh(GSX_RAG.comb, 0.25), 16.4, 6.0);
  return gsxRagSolid(gsxPart().sdf("polymer", c, 0.45, { lip: 1.1 }).out());
}
// the recoil pad: soft rubber with a big round heel, its sides open in a zigzag lattice that lets it collapse
function gsxRagPad() {
  var S = GSXS, W = GSX_RAG.padWin, a = gsxRagP(W[0], W[1]), b = gsxRagP(W[2], W[3]);
  var pad = S.extrude(gsxRagSh(GSX_RAG.pad, 0.25), 20.6, 4.0);
  var reg = gsxShape([[a[0], b[1], 2.5], [b[0], b[1], 2.5], [b[0], a[1], 2.5], [a[0], a[1], 2.5]], 0, 0.2);
  var zz = gsxRagPts(GSX_RAG.padZig).map(function (p) { return [p[0], p[1]]; });
  var win = { f: function (x, y, z) { return Math.max(reg.d(x, y), 1.1 - gsxRpcSeg(zz, x, y), 14.6 - Math.abs(z)); }, b: [a[0] - 1, b[1] - 1, -22, b[0] + 1, a[1] + 1, 22] };
  return gsxRagSolid(gsxPart().sdf("rubber", S.sub(pad, 0.4, win), 0.55, { lip: 1.2 }).out());
}
function gsxRagStud(i) { var s = i ? GSX_RAG.studR : GSX_RAG.studF; return gsxRagP(s[0], s[1]); }
// the sling between the two studs, as the base hangs it on the bolt rifles
function gsxRagSling(t) { var f = gsxRagStud(0), r = gsxRagStud(1); return gsxSlingBolt(t, [f[0], f[1] - 9.6, 0], [r[0], r[1] - 9.6, 0]); }

// ---------- the parts list (called from gsxBoltAssemble, after the bolt rifle's assembler): the Gen II's own
// drawing swapped in, its pieces moved to its layout, the scope dropped to its lower rail
function gsxRagPost(res, t) {
  if (!res || !res.parts || !gsxRagOn(t) || !gsxRagFac(t, "stock")) return;
  var P = res.parts, F = res.anchors || {}, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var put = function (k, geo, blurb) { var p = by(k); if (p && geo) { p.geo = geo; if (blurb) p.blurb = blurb; } return p; };
  var cache = function (k, fn) { return H("bolt/rag2/" + k, function () { return gsxRagTry(k, fn); }); };
  var V = null, mz = by("muzzle") || by("thread-protector"); if (mz && mz.at) V = mz.at[0];
  for (var i = P.length - 1; i >= 0; i--) if (P[i] && P[i].key === "recoil-lug") P.splice(i, 1);
  put("receiver", cache("receiver", gsxRagReceiver));
  if (gsxRagFac(t, "barrel") && V != null) put("barrel", cache("barrel/" + V, function () { return gsxRagBarrel(V); }), "Free-floated 20-inch barrel, cold hammer-forged, with deep spiral flutes: they take weight off the muzzle end so the rifle balances better, without making it less stiff.");
  if (gsxRagFac(t, "muzzle")) put("muzzle", cache("brake", gsxRagBrake));
  put("scope-base", cache("rail", gsxRagRail));
  put("bolt-body", cache("bolt", gsxRagBolt), "One-piece stainless bolt with three locking lugs: it opens with a 70-degree lift, which leaves room for the hand under a low scope.");
  put("bolt-handle", cache("handle", gsxRagHandle), "Oversized handle, Cerakoted like the barrel. The knob screws onto a 5/16-24 thread, so it can be swapped for another.");
  var kp = by("bolt-knob");
  if (kp) {
    if (gsxRagFac(t, "boltKnob")) kp.geo = cache("knob", gsxRagKnob);
    else { var kc = gsxRagKnobC(), m0 = typeof MT !== "undefined" ? MT : [-219, -13, 44]; kp.at = [kc[0] - m0[0], kc[1] - m0[1], kc[2] - m0[2]]; }
  }
  put("bolt-shroud", cache("shroud", gsxRagShroud));
  ["firing-pin", "firing-pin-spring"].forEach(function (k) { var p = by(k); if (p) p.at = [53, 0, 0]; });
  var fas = by("front-action-screw"); if (fas) fas.at = [0, 7.3, 0];   // its head flush with the shallower forend
  if (gsxRagFac(t, "trigger")) put("trigger", cache("trigger", gsxRagTrigger), "Ruger's Marksman Adjustable trigger: the thin blade in the middle of the shoe has to be pressed in before the trigger can move, and the pull adjusts from 3 to 5 lb.");
  var bm = by("bottom-metal"), bmc = Xi(t, "bottomMetal");
  if (bm && (!bmc || bmc.id === "ba-bm-factory")) { bm.geo = cache("release", gsxRagRelease); bm.name = "Magazine release"; bm.blurb = "Paddle just ahead of the moulded trigger guard: it holds the AI-style magazine in its well and lets it drop out."; }
  if (gsxRagFac(t, "magazine")) put("magazine", cache("mag", gsxRagMag));
  var sp = put("stock", cache("stock", gsxRagStock), "Ruger's Gen II stock, with the trigger guard moulded in. A 1.75-inch spacer at the butt comes out to take the length of pull from 13.75 to 12 inches; Ruger sells others for a finer fit.");
  if (sp) sp.name = "Stock";
  put("recoil-pad", cache("pad", gsxRagPad), "Soft rubber pad with a big round heel that slides into the shoulder easily; the open lattice in its sides collapses under recoil to soften the kick.");
  var f = gsxRagStud(0), r = gsxRagStud(1), fs = by("front-stud"), rs = by("rear-stud");
  if (fs) fs.at = [f[0], f[1] + 0.4, 0];
  if (rs) rs.at = [r[0], r[1] + 0.4, 0];
  var sl = by("sling"), slc = Xi(t, "sling");
  if (sl && slc) { var sty = slc.p && slc.p.style; sl.geo = H("bolt/rag2/sling/" + sty, function () { return gsxRagSling(sty); }); }
  // a bipod clamps to the front stud (a rail adapter on it)
  var bpr = by("bipod-rail"), bp = by("bipod");
  if (bpr && bpr.at) {
    var dx = f[0] - bpr.at[0], dy = f[1] + 0.4 - bpr.at[1];
    bpr.at = [bpr.at[0] + dx, bpr.at[1] + dy, bpr.at[2]];
    if (bp && bp.at) bp.at = [bp.at[0] + dx, bp.at[1] + dy, bp.at[2]];
  }
  var grpS = sp ? sp.group : undefined, grpT = (by("trigger") || {}).group;
  if (!Xi(t, "cheek")) P.push({ key: "comb", name: "Low comb", group: grpS, blurb: "The low comb Ruger fits at the factory: it lifts the cheek so the eye lines up with a scope, and comes off for low-mounted sights.", geo: cache("comb", gsxRagComb), explode: [-40, -95, 0], at: [0, 0, 0] });
  P.push({ key: "tang-safety", name: "Tang safety", group: grpT, blurb: "Three positions on the tang, under the thumb: fire, safe with the bolt free to load or unload, and safe with the bolt locked shut.", geo: cache("safety", gsxRagSafety), explode: [-60, 70, 0], at: [0, 0, 0] });
  // the scope and its rings, or a red dot, on the lower and shorter rail
  var Rl = GSX_RAG.rail, dT = Rl.top - co.RAIL_TOP, sc = by("scope"), rr = by("rear-ring"), fr = by("front-ring"), od = by("optic");
  if (sc && rr && fr) {
    var off = (t.offsets && t.offsets.optic) || 0, tv = sc.travel || { min: 0, max: 0 }, o0 = Math.max(tv.min, Math.min(tv.max, off));
    var gap = fr.at[0] - rr.at[0], r0 = rr.at[0] - o0 * 10;
    var lo = Math.ceil((Rl.x0 + 11 - r0) / 10), hi = Math.floor((Rl.x1 - 11 - (r0 + gap)) / 10);
    if (lo > hi) { lo = hi = Math.round((lo + hi) / 2); }
    var a0 = Math.min(0, lo), a1 = Math.max(0, hi), o1 = Math.max(lo, Math.min(hi, off)), ddx = (o1 - o0) * 10;
    [sc, rr, fr].forEach(function (p) { p.at = [p.at[0] + ddx, p.at[1] + dT, p.at[2]]; });
    sc.travel = { min: a0, max: a1 };
    if (F.optic) F.optic = [F.optic[0] + ddx, F.optic[1] + dT, F.optic[2]];
    if (F.rings) F.rings = [F.rings[0] + ddx, F.rings[1] + dT, F.rings[2]];
  } else if (od && od.at) {
    od.at = [Math.max(Rl.x0 + 30, Math.min(Rl.x1 - 30, od.at[0])), od.at[1] + dT, od.at[2]];
    if (F.optic) F.optic = [od.at[0], F.optic[1] + dT, F.optic[2]];
  }
  F.stock = [-360, -60, 22]; F.cheek = [-385, 8, 0]; F.scopeBase = [-120, Rl.top - 4, 12];
  F.magazine = [-78, -56, 14]; F.bottomMetal = [-123, -68, 5]; F.trigger = [-168, -64, 5];
  var kc2 = gsxRagKnobC(); F.boltKnob = [kc2[0], kc2[1], kc2[2] + 11]; F.bolt = [-100, 6, 12];
  F.bipod = [f[0], f[1] - (bp ? 60 : 14), 0]; F.sling = [(f[0] + r[0]) / 2, Math.min(f[1], r[1]) - (slc ? 100 : 30), 0];
}
