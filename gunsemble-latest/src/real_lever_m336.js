// ---------- Marlin 336 Dark Series (70902) drawn after Marlin's own photo (2026-12-24) ----------
// Shape and proportions only, no markings. Marlin's right-side product photo (marlinfirearms.com/prodimages/70902/1.jpg,
// captured at 1568 x 544): the receiver rail's teeth stand at 16.365 px, so 0.611 mm a pixel for their 10 mm pitch,
// and the rifle then measures 1477 px = 35.5 in, as Marlin lists it. x runs from the receiver's front, as the lever
// platform's does; y is read from the photo's bore line, which sits 0.7 mm under the model's (every piece is drawn in
// the photo's numbers and moved up 0.7 at the end). Model x = (px - 835) * 0.611, photo y = (194.4 - py) * 0.611.
// The lever platform draws a long 1895-type action with a wood or plain synthetic stock. The Dark Series is laid out
// differently: its receiver ends 66 mm sooner, with the hammer standing in the open V behind it; the receiver has the
// 336's pill-shaped port with the bolt behind it, a stadium-shaped loading gate and socket-head screws; the mid-size
// lever has a long flared loop whose tail runs up along the grip; the polymer stock has a removable cheek riser and a
// nose over the wrist, a framed grip with two stippled panels, a recessed panel on the butt with a QD flush cup and
// three M-LOK slots right through it, and a skeletonised pad; the aluminium handguard runs to 344 with six M-LOK
// slots a side, a QD cup at its front and slots in its lower chamfers; the rail carries the ghost ring at its rear;
// the front post has a fibre in it; the radial brake has four rings of ports. Marlin's spec (70902): Graphite Black
// Cerakote, nitrided bolt and lever, anodized aluminum handguard, flush cups for QD swivels at the butt and the front
// of the handguard. Drawn only on the Dark Series with its own stock on (the receiver and stock are one layout);
// the lever, handguard, sights, rail and brake each only while that slot holds the factory part.
var GSX_M36 = {
  id: "marlin-model-336-dark-series",
  dy: 0.7,
  hw: 14,
  // the optic's footing on the rail (model numbers: the teeth top at 19.1 + 0.7)
  optic: { x0: -98.4, x1: 165, top: 19.8 },
  rcv: [[-1.0, 12.3, 1.5], [-120, 12.3, 0], [-126, 12.2, 3.0], [-131.5, 9.6, 0], [-135.7, 4.4, 0], [-138.6, -1.5, 0], [-142.9, -12.7, 0],
    [-145.5, -20, 0], [-147, -28, 0], [-146, -37, 0], [-142.5, -44, 1.5], [-139, -46.4, 1.0], [-128.6, -44.2, 0], [-92, -41.3, 0],
    [-43.6, -37.6, 0], [-7.1, -35.2, 2.5], [-1.0, -33.0, 1.5]],
  port: [[-91.2, -7.8], [-15.6, -7.8], [-15.6, 7.4], [-91.2, 7.4]],
  gate: [[-66, -27.9], [-25.3, -27.9], [-25.3, -12.7], [-66, -12.7]],
  // socket-head screws on the receiver: [x, y, head radius]
  screws: [[-128.6, -16.7, 2.7], [-101.2, -20.3, 1.8], [-138.6, -18.4, 4.0], [-134.6, -32.1, 3.3]],
  hammer: [[-160.4, 11.4, 0.6], [-152.5, 8.3, 0], [-146.2, 5.7, 0], [-141.6, 5.4, 1.4], [-139.5, 3.4, 0.6], [-139.2, -0.4, 0], [-139.6, -6, 0],
    [-138, -13, 3], [-141, -22, 3], [-145, -16, 2], [-145.9, -6, 0], [-146.2, 1.8, 0.5], [-152.6, 5.2, 0], [-160.7, 9.3, 0.6]],
  trigger: [[-133.4, -44, 0], [-133.4, -49, 0], [-130, -54.5, 0], [-126.5, -59.5, 0], [-123.5, -63.5, 0], [-122, -66.3, 0.8], [-123.8, -67.6, 0.8],
    [-126, -65.8, 0], [-129.8, -61, 0], [-133.5, -55.5, 0], [-136.6, -49, 0], [-137, -44, 0]],
  lever: [[-45.4, -35.5, 0], [-92, -39.3, 0], [-128.6, -42.2, 0], [-137.5, -44.6, 1], [-141.5, -49.6, 1.5], [-150, -54.5, 0], [-156.5, -58, 0],
    [-162, -60.5, 0], [-173.5, -66, 0], [-187.5, -74, 0], [-197.5, -82, 0], [-203, -86.5, 0], [-206.5, -90, 0], [-209.6, -95, 2], [-211, -100, 0],
    [-211.3, -104, 0], [-210.2, -108.5, 3], [-206.5, -113.5, 3], [-201, -116.5, 2], [-189, -116.9, 0], [-175, -112.8, 0], [-162, -105.8, 0],
    [-150, -98.7, 0], [-143, -93, 0], [-139, -88, 2], [-134.8, -83, 2], [-121.2, -82.2, 0], [-107.7, -79.5, 3], [-98.2, -73.3, 0], [-92.8, -66.6, 0],
    [-87.4, -59.8, 0], [-80.6, -55.7, 2], [-73.8, -56.4, 0], [-67.1, -57.9, 2], [-61.7, -56.5, 2], [-58.9, -51.7, 0], [-56.2, -44.9, 0],
    [-50.8, -40.2, 2], [-45.4, -37.4, 0]],
  loopBig: [[-145, -64.5, 2], [-150, -62.8, 0], [-158, -63.2, 0], [-165, -65.5, 0], [-175, -70, 0], [-181, -73.8, 0], [-189, -80, 0], [-201, -90, 0],
    [-205.5, -96, 2], [-207.3, -101, 0], [-206.8, -105.5, 2], [-203.5, -110.3, 2.5], [-198, -113, 2], [-189, -113.7, 0], [-179, -110.2, 0],
    [-165, -104, 0], [-156, -98, 0], [-150, -93.5, 0], [-145.5, -89.5, 2], [-141.7, -83.5, 2.5], [-141, -76, 2.5], [-142.5, -69, 2]],
  loopFinger: [[-136.2, -46.2, 1.5], [-105, -46.2, 3], [-100.6, -50.5, 0], [-99.6, -57.1, 0], [-101.5, -65, 0], [-105, -70.6, 0], [-112, -74, 0],
    [-118.5, -74.7, 0], [-126, -73, 0], [-132, -69.3, 0], [-136.2, -64, 0], [-138.5, -57.1, 0], [-139.2, -50.5, 1.5]],
  pivot: [-67.4, -50.9, 3.4],
  stock: [[-457.0, -24.0, 1.0], [-444, -23.4, 0], [-402, -22.1, 0], [-354, -20.8, 0], [-300, -19.1, 0], [-282, -18.5, 0], [-277.2, -18.6, 2.2],
    [-273, -20.4, 0], [-270, -24.4, 0], [-264, -30.0, 0], [-258, -34.3, 0], [-252, -37.3, 0], [-246, -38.6, 0], [-240, -39.2, 0], [-234, -39.2, 0],
    [-228, -38.6, 0], [-222, -36.7, 0], [-216, -34.9, 0], [-210, -32.4, 0], [-204, -30.0, 0], [-198, -27.6, 0], [-192, -25.1, 0], [-186, -22.7, 0],
    [-180, -20.8, 0], [-174, -18.4, 0], [-168.4, -16.2, 0], [-164.4, -14.2, 0], [-160.5, -9.4, 0], [-155.9, -4.8, 0], [-150.7, -0.9, 0],
    [-146.5, 0.3, 1.0], [-143.5, -1.6, 0], [-141.3, -5.4, 0], [-143.2, -12.7, 0], [-145.8, -20, 0], [-147.3, -28, 0], [-146.3, -37, 0],
    [-142.8, -44.2, 1.0], [-139.6, -46.8, 0.6], [-143, -50.0, 0], [-150, -53.0, 0], [-162, -57.5, 0], [-175, -63.7, 0], [-189, -72.7, 0],
    [-196, -78, 0], [-203, -83.7, 0], [-208, -88.2, 0], [-212, -92.5, 0], [-215.5, -96, 0], [-217, -100, 0], [-219, -104, 0], [-222, -110, 0],
    [-225, -115, 0], [-228.5, -119.8, 2.5], [-234, -118.6, 0], [-240, -116.8, 0], [-246, -114.9, 0], [-252, -112.5, 0], [-258, -110.7, 0],
    [-264, -108.8, 0], [-270, -107, 0], [-276, -104.5, 0], [-282, -103.3, 0], [-288, -102.1, 0], [-294, -101.6, 3], [-300, -102.1, 0],
    [-312, -105.2, 0], [-336, -112.5, 0], [-360, -119.8, 0], [-384, -127.1, 0], [-408, -133.6, 0], [-432, -141.8, 0], [-446.4, -145.7, 1.0]],
  // the butt's recessed panel (convex, counter-clockwise), its QD cup and button, the three M-LOK slots through it
  panel: [[-438, -124.4], [-428.9, -128.1], [-264, -86], [-257.5, -76], [-257.5, -58], [-266, -46], [-282, -44.2], [-300, -45.2], [-420, -52.6], [-438, -56]],
  qd: [-421.6, -61], btn: [-409.6, -118.9],
  slots: [[-403.3, -97.05], [-364.35, -86.9], [-325.8, -76.55]], slotAng: 12.4,
  // the cheek riser's joint line, the grip's frame line and its two stippled panels (convex, counter-clockwise)
  riser: [[-456, -40], [-300, -38.8], [-283, -38.4], [-272, -36], [-262.5, -31.4]],
  frame: [[-167, -29.8], [-161.6, -30.6], [-157.6, -36], [-156.9, -44], [-158.6, -51.2], [-180, -64.5], [-200, -78], [-214.7, -92.6], [-225.7, -106],
    [-231.8, -109.1], [-240, -107.5], [-263, -92], [-263.6, -89.5], [-247.6, -68.2], [-231.8, -57.9], [-217.1, -51.8], [-202.5, -43.9],
    [-186.6, -35.3], [-175, -31.2], [-167, -29.8]],
  p1: [[-207.6, -67.6], [-205.6, -71], [-162.2, -48.8], [-161.8, -37.5], [-165, -35.6], [-200.5, -48.4]],
  p2: [[-247.5, -94.5], [-246.5, -101.5], [-235.5, -102.5], [-231.5, -99.5], [-213.4, -64.5], [-211.2, -56.5], [-214.2, -55.2]],
  gripScrew: [-208.6, -63.4, 3.0],
  pad: [[-457.2, -23.9, 0], [-476.5, -24.8, 5.5], [-478.6, -40, 0], [-477.6, -100, 0], [-474.5, -140, 0], [-471, -149.5, 5], [-462, -150.2, 0], [-446.2, -145.6, 0]],
  padWin: [[[-469.0, -42, 1], [-463.8, -42, 1], [-463.8, -67, 1], [-469.0, -74, 1]], [[-467.8, -80, 1], [-458.0, -93, 1], [-467.8, -106, 1]],
    [[-466.5, -112, 1], [-460.5, -118, 1], [-457.0, -140, 1], [-463.0, -140, 1]]],
  // handguard (section in z, y; slots by their rear x)
  hg: { x0: 0.4, x1: 343.8, top: -0.3, bot: -35.6, hw: 19.6, wall: 3.2, sy0: -21.0, sy1: -14.3, slot: [14.5, 54.6, 94.8, 135, 175.2, 215.4, 302.8],
    short: [282.4, 294.1], qd: [269.4, -17.9], low: [[261, 273], [281, 313], [321.6, 333.8]], screws: [[6.2, -14.3, 1.5], [255.7, -12.8, 1.6]] },
  tube: { y: -17.4, r: 7.3, cap: [344.7, 374], capR: 7.1 },
  brake: { x0: 377.2, x1: 422.3, r: 8.2, cols: [395, 402.5, 409, 416] },
  front: { base: [324.9, 367], post: [341.9, 361.1], fib: [345.2, 356.9] },
  ghost: { x0: -118.6, x1: -99.4, top: 21.5, ring: [-114.4, -111.4, 25.8, 4.5, 2.3], knob: [-107.3, 17.3, 3.2] },
  rail: { x0: -99.4, x1: 166, top: 19.1 }
};
function gsxM36On(t) { return !!t && t.firearmId === GSX_M36.id; }
function gsxM36Fac(t, slot) { var c = t && t.picks && typeof Di === "function" ? Di(t, slot) : null; return !!(c && c.p && c.p.gsxOnlyFa === GSX_M36.id); }
// every piece is drawn in the photo's numbers: lift it to the model's bore line
function gsxM36Out(list, solid) {
  (list || []).forEach(function (o) { if (o && o.geo) { o.geo.translate(0, GSX_M36.dy, 0); if (solid && o.geo.userData) o.geo.userData.gsxSolid = true; } });
  return list;
}
function gsxM36Sh(pts, cs) { return gsxShape(pts, 0, cs || 0.3); }
// x prism of a section given in (z, y)
function gsxM36XPrism(sec, x0, x1) {
  return { f: function (x, y, z) { return Math.max(sec.d(z, y), x0 - x, x - x1); }, b: [x0, sec.b[1], sec.b[0], x1, sec.b[3], sec.b[2]] };
}
// a socket-head screw on a face at z = zf (side +1 right, -1 left): a low dome with a hex socket
function gsxM36Screw(x, y, r, zf, side) {
  var S = GSXS, z0 = side > 0 ? zf - 0.6 : zf - 0.5, z1 = side > 0 ? zf + 0.5 : zf + 0.6;
  var head = S.cyl("z", z0, z1, x, y, r, Math.min(0.45, r * 0.3)), hx = [];
  for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3 + 0.3; hx.push([x + Math.cos(a) * r * 0.44, y + Math.sin(a) * r * 0.44]); }
  var sk = side > 0 ? gsxZPrism(gsxM36Sh(hx, 0.2), zf - 0.2, zf + 3) : gsxZPrism(gsxM36Sh(hx, 0.2), zf - 3, zf + 0.2);
  return S.sub(head, 0, sk);
}
// a rounded slot of length L and height H about (cx, cy), turned ang degrees
function gsxM36Slot(cx, cy, L, H, ang, rr) {
  var a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), u = L / 2, v = H / 2;
  var P = [[-u, -v], [u, -v], [u, v], [-u, v]].map(function (p) { return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c, rr]; });
  return gsxM36Sh(P, 0.2);
}

// ---------- receiver: flat sides, a rounded top under the rail, the rear curved round the hammer's V; the port with
// a machined bevel, the loading gate's recess with the cartridge mouth at its front, four socket-head screws a side
function gsxM36Receiver() {
  var S = GSXS, M = GSX_M36, hw = M.hw;
  var rr = function (x, y) { var r = gsxLerp(1.2, 3.0, gsxSm((y - 8.5) / 2)); return gsxLerp(r, 2.6, gsxSm((-127 - x) / 4)); };
  var body = S.extrude(gsxM36Sh(M.rcv), hw, rr);
  var cuts = [
    gsxZPrism(gsxLvPill(M.port, 0), 5.2, 30),
    gsxZPrism(gsxLvPill(M.gate, 0), hw - 1.6, 30),
    gsxZPrism(gsxLvPill([[-34, -26.6], [-26.4, -26.6], [-26.4, -14], [-34, -14]], 0), 9.0, 30)
  ];
  var bev = [gsxZPrism(gsxLvPill(M.port, 0.8), hw - 0.65, 30), gsxZPrism(gsxLvPill(M.gate, 0.6), hw - 0.5, 30)];
  var rcv = S.sub.apply(null, [S.sub.apply(null, [body, 0.35].concat(cuts)), 0.3].concat(bev));
  var sc = [];
  M.screws.forEach(function (q) { sc.push(gsxM36Screw(q[0], q[1], q[2], hw, 1), gsxM36Screw(q[0], q[1], q[2], -hw, -1)); });
  return gsxM36Out(gsxPart().sdf("metal", rcv, 0.4, { lip: 1.0 }).sdf("steel", S.union.apply(null, sc), 0.2, { lip: 1.0 }).out());
}
// bolt: seen through the port, its long groove and the extractor at the front (Marlin nitrides it; the photo shows
// it as bright, worn steel against the Cerakote, so it is drawn in steel)
function gsxM36Bolt() {
  var S = GSXS;
  var b = S.box(-138, -13.5, -7.0, 7.0, -6.2, 6.2, 1.2);
  b = S.sub(b, 0.2, S.box(-95, -50, 1.5, 2.3, 5.5, 8, 0.2));
  var ex = S.sub(S.box(-47, -19, 0.4, 3.4, 5.3, 6.7, 0.4), 0.1, S.box(-45, -21, 1.5, 2.2, 6.3, 8, 0.1));
  return gsxM36Out(gsxPart().sdf("steel", b, 0.3, { lip: 1.0 }).sdf("steelBright", ex, 0.2, { lip: 1.0 }).out());
}
// loading gate: the spring door in its recess, the cartridge mouth open ahead of it
function gsxM36Gate() {
  var S = GSXS, M = GSX_M36, hw = M.hw;
  var g = gsxZPrism(gsxM36Sh([[-65.4, -27.3, 6.5], [-34.6, -27.3, 2.0], [-34.6, -13.3, 2.0], [-65.4, -13.3, 6.5]], 0.2), hw - 1.7, hw - 0.55);
  return gsxM36Out(gsxPart().sdf("metal", g, 0.25, { lip: 1.0 }).out());
}
// hammer: the spur reaching back over the wrist, the body in the receiver's V
function gsxM36Hammer() {
  var S = GSXS;
  var h = S.extrude(gsxM36Sh(GSX_M36.hammer, 0.2), 3.6, 0.7);
  // four shallow grooves across the spur's top
  var gr = [];
  for (var k = 0; k < 4; k++) { var x = -158.2 + k * 2.6, yt = 11.4 - 0.4 * (x + 160.4); gr.push(S.box(x - 0.45, x + 0.45, yt - 0.55, yt + 3, -5, 5, 0)); }
  h = S.sub.apply(null, [h, 0.15].concat(gr));
  return gsxM36Out(gsxPart().sdf("metal", h, 0.22, { lip: 1.0 }).out());
}
// trigger: curved, set in the rear of the finger loop
function gsxM36Trigger() {
  return gsxM36Out(gsxPart().sdf("metal", GSXS.extrude(gsxM36Sh(GSX_M36.trigger, 0.2), 2.5, 0.8), 0.22, { lip: 1.0 }).out());
}
// lever (nitrided): the long flared loop with its tail up the grip, the finger loop, the lobe in front
function gsxM36Lever() {
  var S = GSXS, M = GSX_M36;
  var lv = S.extrude(gsxM36Sh(M.lever), 3.8, 1.4);
  lv = S.sub(lv, 0.3, gsxZPrism(gsxM36Sh(M.loopBig), -10, 10), gsxZPrism(gsxM36Sh(M.loopFinger), -10, 10));
  return gsxM36Out(gsxPart().sdf("gsxNitride", lv, 0.38, { lip: 1.0 }).out());
}
function gsxM36Pivot() {
  var p = GSX_M36.pivot;
  return gsxM36Out(gsxPart().sdf("steel", GSXS.union(gsxM36Screw(p[0], p[1], p[2], 3.8, 1), gsxM36Screw(p[0], p[1], p[2], -3.8, -1)), 0.2, { lip: 1.0 }).out());
}

// ---------- stock: one moulding (nylon-reinforced polymer) from the pad to the receiver, its sides by (x, y)
function gsxM36StW(x, y) {
  var M = GSX_M36;
  var w = 14.6 + 2.4 * gsxSm((-152 - x) / 22) + 3.6 * gsxSm((-255 - x) / 45);
  if (x < -250 && y < -40 && y > -132) {
    var qd = gsxSm((9.8 - Math.hypot(x - M.qd[0], y - M.qd[1])) / 1.2);
    var pin = gsxRpcIn(M.panel, x, y, 1.2), gd = gsxRpcSeg(M.panel.concat([M.panel[0]]), x, y);
    w -= (0.8 * pin + 0.42 * Math.exp(-gd * gd / 0.3)) * (1 - qd);
    var bx = (x - M.btn[0]) / 3.6, by = (y - M.btn[1]) / 3.2;
    w += 1.5 * gsxSm((1 - bx * bx - by * by) / 0.5);
  }
  if (y > -46 && x < -258) { var gr = gsxRpcSeg(M.riser, x, y); w -= 0.4 * Math.exp(-gr * gr / 0.25); }
  if (x > -268 && x < -150 && y < -26 && y > -114) {
    var gf = gsxRpcSeg(M.frame, x, y);
    w -= 0.5 * Math.exp(-gf * gf / 0.35);
    w -= 0.45 * Math.max(gsxRpcIn(M.p1, x, y, 1.0), gsxRpcIn(M.p2, x, y, 1.0));
  }
  return w;
}
function gsxM36StR(x, y) {
  var r = 2.0 + 5.0 * gsxSm((-150 - x) / 30);
  return gsxLerp(r, 2.5, gsxSm((-445 - x) / 8));
}
function gsxM36Stock() {
  var S = GSXS, M = GSX_M36;
  var st = S.extrude(gsxM36Sh(M.stock, 0.4), gsxM36StW, gsxM36StR);
  var cuts = M.slots.map(function (c) { return gsxZPrism(gsxM36Slot(c[0], c[1], 32.3, 7.3, M.slotAng, 1.5), -40, 40); });
  cuts.push(S.cyl("z", 17.4, 40, M.qd[0], M.qd[1], 7.3, 0), S.cyl("z", -40, -17.4, M.qd[0], M.qd[1], 7.3, 0));
  st = S.sub.apply(null, [st, 0.4].concat(cuts));
  // the QD flush cups (steel), one a side
  var cup = function (sd) {
    var z0 = sd > 0 ? 17.5 : -20.3, z1 = sd > 0 ? 20.3 : -17.5, zf = sd > 0 ? 19.8 : -19.8;
    return S.sub(S.cyl("z", z0, z1, M.qd[0], M.qd[1], 7.2, 0.5), 0.2,
      S.cyl("z", sd > 0 ? 18.2 : -40, sd > 0 ? 40 : -18.2, M.qd[0], M.qd[1], 3.3, 0),
      S.cyl("z", sd > 0 ? zf : -40, sd > 0 ? 40 : zf, M.qd[0], M.qd[1], 5.6, 0));
  };
  var steel = S.union(cup(1), cup(-1), gsxM36Screw(M.gripScrew[0], M.gripScrew[1], M.gripScrew[2], gsxM36StW(M.gripScrew[0], M.gripScrew[1]), 1),
    gsxM36Screw(M.gripScrew[0], M.gripScrew[1], M.gripScrew[2], -gsxM36StW(M.gripScrew[0], M.gripScrew[1]), -1));
  var tex = function (x, y, zz, nx, ny, nz) {
    if (Math.abs(nz) < 0.55 || x > -158 || x < -250 || y > -33 || y < -105) return null;
    var f = Math.max(gsxRpcIn(M.p1, x, y, 1.0), gsxRpcIn(M.p2, x, y, 1.0));
    return f > 0.02 ? [1, 0, 0.85, f] : null;
  };
  return gsxM36Out(gsxPart().sdf("furniture", st, 0.6, { lip: 1.25, tex: tex }).sdf("steel", steel, 0.22, { lip: 1.0 }).out(), true);
}
// recoil pad: rubber, its sides open in three windows between slanting struts
function gsxM36Pad() {
  var S = GSXS, M = GSX_M36;
  var pad = S.extrude(gsxM36Sh(M.pad), 20.6, 4.5);
  var win = [];
  M.padWin.forEach(function (w) { win.push(gsxZPrism(gsxM36Sh(w, 0.2), 18.4, 30), gsxZPrism(gsxM36Sh(w, 0.2), -30, -18.4)); });
  pad = S.sub.apply(null, [pad, 0.5].concat(win));
  return gsxM36Out(gsxPart().sdf("rubber", pad, 0.5, { lip: 1.2 }).out(), true);
}

// ---------- handguard: anodized aluminium, a U open at the top (the barrel's upper half shows above it), six M-LOK
// slots a side and two more at the front, three in each lower chamfer there, a QD flush cup at the front
function gsxM36Handguard() {
  var S = GSXS, H = GSX_M36.hg, o = H.hw, i = H.hw - H.wall, t = H.top, b = H.bot, ib = b + H.wall;
  var sec = gsxShape([[o, t, 0.8], [o, -27, 0], [12.6, b, 1.5], [-12.6, b, 1.5], [-o, -27, 0], [-o, t, 0.8], [-i, t, 0.6], [-i, -26, 1.0],
    [-11.3, ib, 1.0], [11.3, ib, 1.0], [i, -26, 1.0], [i, t, 0.6]], 0, 0.25);
  var hg = gsxM36XPrism(sec, H.x0, H.x1);
  var cuts = [];
  H.slot.forEach(function (x) { cuts.push(gsxZPrism(gsxM36Sh([[x, H.sy0, 1.2], [x + 31.8, H.sy0, 1.2], [x + 31.8, H.sy1, 1.2], [x, H.sy1, 1.2]], 0.2), -30, 30)); });
  cuts.push(gsxZPrism(gsxM36Sh([[H.short[0], H.sy0, 1.2], [H.short[1], H.sy0, 1.2], [H.short[1], H.sy1, 1.2], [H.short[0], H.sy1, 1.2]], 0.2), -30, 30));
  H.low.forEach(function (q) { cuts.push(S.box(q[0], q[1], -33.9, -29.4, 10, 30, 0.8), S.box(q[0], q[1], -33.9, -29.4, -30, -10, 0.8)); });
  cuts.push(S.cyl("z", o - 1.0, 30, H.qd[0], H.qd[1], 6.2, 0), S.cyl("z", -30, -o + 1.0, H.qd[0], H.qd[1], 6.2, 0));
  hg = S.sub.apply(null, [hg, 0.3].concat(cuts));
  // the QD cup's raised ring, one a side, and the cups themselves
  var ring = S.union(S.sub(S.cyl("z", o - 0.5, o + 0.7, H.qd[0], H.qd[1], 8.3, 0.5), 0, S.cyl("z", o - 2, o + 3, H.qd[0], H.qd[1], 6.2, 0)),
    S.sub(S.cyl("z", -o - 0.7, -o + 0.5, H.qd[0], H.qd[1], 8.3, 0.5), 0, S.cyl("z", -o - 3, -o + 2, H.qd[0], H.qd[1], 6.2, 0)));
  var cups = S.union(
    S.sub(S.cyl("z", i, o + 0.2, H.qd[0], H.qd[1], 6.1, 0.4), 0.2, S.cyl("z", i - 1, o + 2, H.qd[0], H.qd[1], 3.3, 0), S.cyl("z", o - 0.4, o + 2, H.qd[0], H.qd[1], 4.9, 0)),
    S.sub(S.cyl("z", -o - 0.2, -i, H.qd[0], H.qd[1], 6.1, 0.4), 0.2, S.cyl("z", -o - 2, -i + 1, H.qd[0], H.qd[1], 3.3, 0), S.cyl("z", -o - 2, -o + 0.4, H.qd[0], H.qd[1], 4.9, 0)));
  var sc = [];
  H.screws.forEach(function (q) { sc.push(gsxM36Screw(q[0], q[1], q[2], o, 1), gsxM36Screw(q[0], q[1], q[2], -o, -1)); });
  return gsxM36Out(gsxPart().sdf("black", S.union(hg, ring), 0.55, { lip: 1.0 }).sdf("steel", S.union.apply(null, [cups].concat(sc)), 0.2, { lip: 1.0 }).out());
}
// magazine tube under the barrel and its end cap, hung from the barrel by a lug
function gsxM36Tube() {
  var S = GSXS, T = GSX_M36.tube;
  var tube = S.revolveX(gsxM36Sh([[-20, 0, 0], [-14, T.r, 0], [T.cap[0] + 0.5, T.r, 0], [T.cap[0] + 0.5, 0, 0]], 0.2), T.y, 0);
  var cap = S.revolveX(gsxM36Sh([[T.cap[0], 0, 0], [T.cap[0], T.capR, 0.5], [T.cap[1] - 1.2, T.capR, 1.2], [T.cap[1], T.capR - 2.2, 0.8], [T.cap[1], 0, 0]], 0.2), T.y, 0);
  cap = S.sub(cap, 0.2, S.sub(S.cyl("x", T.cap[0] + 2.2, T.cap[0] + 3.0, T.y, 0, 9, 0), 0, S.cyl("x", T.cap[0] + 1, T.cap[0] + 4, T.y, 0, T.capR - 0.5, 0)));
  var lug = S.sub(S.box(362, T.cap[1] - 0.5, -12, -5, -3, 3, 0.6), 0, S.cyl("x", 350, 390, -0.7, 0, 8.4, 0));
  return gsxM36Out(gsxPart().sdf("metal", S.union(tube, cap, lug), 0.3, { lip: 1.0 }).out());
}
// barrel: one diameter from the receiver to the brake's shoulder (its rear coned inside the receiver), the thread
// tenon ahead of it; with no muzzle device on, the thread protector
function gsxM36Barrel(B, prot) {
  var S = GSXS, R = 8.5, sh = GSX_M36.brake.x0;
  var br = S.revolveX(gsxM36Sh([[-30, 0, 0], [-24, R, 0], [sh, R, 0.3], [sh, 7.9, 0], [B, 7.9, 0.3], [B, 3.9, 0], [B - 12, 3.9, 0], [B - 12, 0, 0]], 0.2), -0.7, 0);
  var P = gsxPart().sdf("metal", br, 0.3, { lip: 1.0 });
  if (prot) {
    var cp = S.revolveX(gsxM36Sh([[sh, 0, 0], [sh, R, 0.5], [B + 8, R, 1.2], [B + 8, 0, 0]], 0.2), -0.7, 0), kn = [];
    for (var a = 0; a < 360; a += 15) {
      var c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      kn.push(S.box(sh + 2, B + 6, -0.7 + c * R - 0.45, -0.7 + c * R + 0.45, s * R - 0.45, s * R + 0.45, 0));
    }
    P.sdf("black", S.sub.apply(null, [cp, 0.2].concat(kn)), 0.22, { lip: 1.0 });
  }
  return gsxM36Out(P.out());
}
// radial brake (relative to the barrel's end, where the muzzle device is placed): four rings of nine ports
function gsxM36Brake(B) {
  var S = GSXS, K = GSX_M36.brake, x0 = K.x0 - B, x1 = K.x1 - B, R = K.r, cy = -0.7;
  var body = S.revolveX(gsxM36Sh([[x0, 0, 0], [x0, R - 0.6, 0], [x0 + 0.6, R, 0], [x1 - 1.2, R, 1.2], [x1, R - 1.7, 0.6], [x1, 4.4, 0], [x1 - 8, 4.4, 0], [x1 - 8, 0, 0]], 0.2), cy, 0);
  var holes = K.cols.map(function (xc, j) {
    var X0 = xc - B, rh = 2.3, n = 9, off = j % 2 ? Math.PI / 9 : 0;
    return { f: function (x, y, z) {
      var dy = y - cy, rho = Math.hypot(dy, z), th = Math.atan2(z, dy) - off, k = Math.round(th / (2 * Math.PI / n)), d = th - k * 2 * Math.PI / n;
      var v1 = rho * Math.cos(d), v2 = rho * Math.sin(d);
      return Math.max(Math.hypot(x - X0, v2) - rh, 3.2 - v1, v1 - 10);
    }, b: [X0 - rh - 0.5, cy - 10, -10, X0 + rh + 0.5, cy + 10, 10] };
  });
  return gsxM36Out(gsxPart().sdf("metal", S.sub.apply(null, [body, 0.25].concat(holes)), 0.38, { lip: 1.0 }).out());
}
// front sight: a ramped base clamped on the barrel, the post with its two ears and the fibre between them
function gsxM36Front() {
  var S = GSXS, F = GSX_M36.front;
  var base = S.extrude(gsxM36Sh([[F.base[0], 2, 0], [F.base[0], 9.8, 1.0], [331.6, 14, 0.8], [F.base[1] - 0.6, 14, 0.8], [F.base[1], 13, 0.5], [F.base[1], 2, 0]], 0.2), 5.0, 0.6);
  base = S.sub(base, 0, S.cyl("x", 300, 400, -0.7, 0, 8.4, 0));
  var post = S.extrude(gsxM36Sh([[F.post[0], 13.5, 0], [F.post[0], 26, 0.5], [F.fib[0], 26, 0.5], [F.fib[0], 22.3, 0], [F.fib[1], 22.3, 0], [F.fib[1], 26, 0.5], [F.post[1], 26, 0.5], [F.post[1], 13.5, 0]], 0.2), 2.0, 0.5);
  var fib = S.cyl("x", F.fib[0] - 0.2, F.fib[1] + 0.2, 24.0, 0, 1.5, 0.3);
  return gsxM36Out(gsxPart().sdf("black", S.union(base, post), 0.22, { lip: 1.0 }).sdf("green", fib, 0.18, { lip: 1.0 }).out());
}
// ghost ring at the rail's rear: its base (its own short footing when the rail is off), the ring, the windage knob
function gsxM36Ghost() {
  var S = GSXS, G = GSX_M36.ghost, rg = G.ring;
  var base = S.box(G.x0, G.x1 + 0.2, 12.0, G.top, -10.6, 10.6, 0.8);
  var ring = S.revolveX(gsxM36Sh([[rg[0], rg[4], 0.4], [rg[1], rg[4], 0.4], [rg[1], rg[3], 0.6], [rg[0], rg[3], 0.6]], 0.2), rg[2], 0);
  var knob = S.cyl("z", 10.2, 11.8, G.knob[0], G.knob[1], G.knob[2], 0.5);
  return gsxM36Out(gsxPart().sdf("black", S.union(base, ring), 0.25, { lip: 1.0 }).sdf("steel", knob, 0.2, { lip: 1.0 }).out());
}
// Picatinny rail from the ghost ring forward over the barrel, sitting on the receiver's top and dropping to the
// barrel's line ahead of it
function gsxM36Rail() {
  var R = GSX_M36.rail, k = new U();
  k.add("black", Gr(R.x0, R.x1, R.top, { phase: lr.RAIL_PHASE, neck: 6.9 }), z(-0.5, R.x1 - 1.5, 9.6, 12.6, -7.8, 7.8, 0.6));
  return gsxM36Out(k.build());
}
function gsxM36Try(name, fn) { return gsxPs90Try("m336-" + name, fn); }
// sling: from the handguard's QD cup to the butt's, on the left side, with QD swivels in the cups (as the carbines'
// slings hang); the strap bows out past the grip. Nylon, leather with a brass buckle, or padded
function gsxM36Sling(t) {
  var H = GSX_M36.hg, M = GSX_M36, dy = M.dy;
  var a = [H.qd[0], H.qd[1] + dy, -(H.hw + 5)], b = [M.qd[0], M.qd[1] + dy, -(20.6 + 5)], c = t === "padded" ? 120 : 132;
  var fn = function (m) { return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m - 4 * c * m * (1 - m), a[2] + (b[2] - a[2]) * m - 18 * Math.sin(Math.PI * m)]; };
  var o = { adj: 0.2, hw: "polymer" };
  if (t === "leather") { o.b = 1.7; o.mat = "leather"; o.buckle = "brass"; o.edge = true; }
  else if (t === "padded") { o.pad = [0.3, 0.7]; o.padHalf = 25.4; o.padB = 4; o.padMat = "rubber"; }
  return gsxSlBuild(fn, [0, 0, 1], o);
}
