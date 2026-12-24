// Gunsemble realism, Browning Citori 725 Feather (2026-12-24). Drawn after Browning's own product photos on browning.com
// (shape only, no markings): the right side of the 20 gauge Feather (item 0182096005) for the stock, grip and forearm
// outlines, read at 0.4726 mm per pixel of its 2400-pixel picture (its 43 3/4 in overall length, and its stock drops of
// 1 5/8 in at the comb and 2 1/2 in at the heel below the rib, as Browning's spec sheet gives them), and the 12 gauge's
// engraving close-up (018209300 D2) for the forearm's height on the barrels, its checkering panel and the stock head.
// The base drew the 725 on the 686-pattern action: a straight stock with too little drop (2 in at the heel), no comb
// nose, a short low forearm with a small oval panel, the trigger under the action, and an action 28 mm longer at the
// rear than Browning's. Here: the action's rear and its top lever, safety and tang move 28 mm forward (GSX_BAR.dx); the
// stock is one solid of walnut from Browning's outline, with the comb nose, the close-radius grip and the pointed grip
// panels of 20-line checkering; the Inflex 2 pad follows the butt; the Schnabel forearm reaches up to the barrels'
// joint with its stepped checkering panel; the trigger sits at the back of the guard under the wrist, as on the 725.
// Only the 725 Feather with its factory stock (gsxC7On).
var GSX_C7 = {
  id: "browning-citori-725-feather", s: 0.4726, dx: 28,
  // the stock in the photo's pixels: x = (px - 975) * s + 4, y = 43 - (py - 42) * s (breech face 975 px, rib top 42 px)
  top: [[60, 175], [73, 172.6], [84, 172], [113, 169.6], [284, 150], [351, 144], [461, 130], [519, 124.2], [539, 124.4, 3],
    [551, 128.2, 4], [563, 136, 5], [575, 145, 6], [590, 149.2, 6], [600, 149, 5], [630, 142]],
  // the wrist's top from the comb nose to the head (photo), raised toward the action (GSX_C7 raise) and joined to the tang
  wrist: [[630, 142], [725, 106], [808, 80]],
  bottom: [[72, 441], [85, 444.6], [99.5, 445.6, 1.5], [105, 443.6, 2], [120, 435], [314, 362], [330, 356], [468, 301],
    [507, 289.4, 6], [532, 289.4, 4], [560, 298], [588, 306.8, 3], [606, 310.8, 2], [622, 310.6, 2.5]],
  // the grip's front from its bottom to the guard (photo), lowered toward the action (GSX_C7 drop)
  gripFront: [[622, 310.6], [635, 271], [641, 265], [648, 253], [653, 244], [676, 223], [684, 217], [711, 199],
    [730, 191], [759, 183], [779, 182], [808, 179]],
  // the 12 gauge action's head is deeper and higher than the 20's: the wrist meets it 9.5 mm lower at the belly and
  // 4.4 mm higher at the tang, eased out by the grip and the comb nose
  drop: -9.5, raise: 4.4,
  // the inside of the Inflex 2 pad's outline (photo): its top, back face and bottom, from the wood at the heel round
  // to the wood at the toe
  pad: [[84, 171], [73, 171], [60, 173], [48, 179, 3], [38, 189, 4], [33, 198], [30, 213], [30, 228], [36, 274], [40, 330],
    [41, 381], [44, 406], [48, 421, 3], [55, 434, 4], [61, 440, 3], [69, 444], [77, 446], [99.5, 446]],
  joint: [[83.5, 171], [99.5, 446]],
  // the grip's checkering panel (photo): the rear edge, the long upper arm to its point, the V, the lower arm along the
  // grip's front and back under the grip cap. k: 1 = follows the top (raise), -1 = follows the bottom (drop)
  grip: [[538, 274, -1], [553, 224, 0], [573, 193, 0], [597, 174, 1], [615, 158, 1], [650, 141, 1], [700, 126, 1],
    [752.5, 115, 1], [722, 138, 1], [690, 160, 0], [730, 167, -1], [769, 173.5, -1], [745, 181, -1], [715, 190, -1],
    [690, 202, -1], [673, 215, -1], [652.5, 244, -1], [636, 277, -1], [627, 300, -1], [611, 304.6, -1], [573, 289, -1]],
  // the forearm (photo of the 20 gauge, x from the action's front at 1092 px, y scaled from the barrels' joint, 13 mm,
  // to the action's belly): the Schnabel front, the bottom; and its checkering panel with the step at its rear
  fs: 0.4353, front: [[1597, 71.5], [1608, 76, 3], [1617, 87], [1630, 105], [1640, 127], [1645.5, 147], [1648, 162, 2],
    [1647, 170.5, 2], [1640, 173.6], [1600, 174], [1533, 176], [1300, 176.5], [1150, 174.5], [1100, 172.5]],
  panel: [[1103, 88.4, 1.5], [1103, 105], [1118, 112], [1122, 118], [1122, 150.4, 1.5], [1350, 152.4], [1581, 154.4, 2],
    [1573.8, 137], [1554.6, 113.8], [1527.7, 96.5], [1497, 90.2, 3]],
  // the barrels' outside radius along them (the base barrels' taper), for the forearm's channel and its lip
  br: [[60, 15.3], [64, 15.0], [75, 13.4], [100, 12.9], [130, 12.3], [170, 11.7], [220, 11.1], [280, 10.6], [340, 10.5], [400, 10.4]],
  // tangLive: the moved guard's rear tang (its top edge, gsxC7TangLine), set before the stock is drawn
  tangLive: null
};
function gsxC7On(build) { return !!(build && build.firearmId === GSX_C7.id && build.picks && build.picks.stock === "ff-725f-stock"); }
function gsxC7S(px, py) { var K = GSX_C7; return [(px - 975) * K.s + 4, 43 - (py - 42) * K.s]; }
function gsxC7F(px, py) { var K = GSX_C7; return [75 + (px - 1092) * K.s, 13 - (py - 71.5) * K.fs]; }
function gsxC7Pts(L, f) { return L.map(function (p) { var q = f(p[0], p[1]); return [q[0], q[1], p[2] || 0]; }); }
function gsxC7Lin(P, x) {
  if (x <= P[0][0]) return P[0][1];
  for (var i = 1; i < P.length; i++) if (x <= P[i][0]) return gsxLerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return P[P.length - 1][1];
}
// how far the wrist's top rises and its belly drops toward the 12 gauge's head (0 behind the grip)
function gsxC7Raise(x) { return GSX_C7.raise * gsxSm((x + 159) / 64); }
function gsxC7Drop(x) { return GSX_C7.drop * (1 - gsxSm((-80 - x) / 70)); }
// the top of the tang (moved with the action) and the wood's top along it, kept under the top lever's paddle
function gsxC7TangTop(x) { return 37.908 + 0.2917 * (x + 46); }
// the stock's side outline in model millimetres, from the pad's inside round the top, the head and back under the grip
function gsxC7StockPts() {
  var K = GSX_C7, S = gsxC7S, out = gsxC7Pts(K.top, S);
  // the wrist from the comb nose to the tang: the photo's line, raised toward the head
  var W = gsxC7Pts(K.wrist, S), wl = W.map(function (p) { return [p[0], p[1]]; });
  for (var x = W[0][0] + 3; x < -95; x += 3) out.push([x, gsxC7Lin(wl, x) + gsxC7Raise(x), 0]);
  // along the tang to the top strap's slanted back, then through the strap (hidden in it) to the pocket's top corner
  for (x = -95; x <= -47; x += 4) out.push([x, Math.min(gsxC7TangTop(x) - 0.25, 37.2), 0]);
  out.push([-39.2, 37.2, 0], [-33.2, 32.6, 0]);
  // the front: the action's concave arc, which the head fills (gsxBaJointArc with GSX_BAR.dx set)
  var arc = gsxBaJointArc(24);
  arc.forEach(function (p, i) { if (i > 0 && i < arc.length - 1) out.push([p[0] + 0.1, p[1], 0]); });
  // under the belly strap (hidden in it), then along the trigger plate, inlet flush with its underside
  out.push([-43.4, -22.6, 0], [-46.6, -32.2, 0], [-80, -32.2, 2]);
  // the grip's front: the photo's line, dropped toward the head and kept over the guard's rear tang
  var G = gsxC7Pts(K.gripFront, S), gl = G.map(function (p) { return [p[0], p[1]]; }), tl = K.tangLive || [];
  for (x = -84; x > G[0][0] + 1; x -= 3) {
    var y = gsxC7Lin(gl, x) + gsxC7Drop(x);
    if (tl.length > 1 && x >= tl[0][0] - 1 && x <= tl[tl.length - 1][0]) y = Math.min(y, gsxC7Lin(tl, x) - 0.6);
    out.push([x, y, 0]);
  }
  out.push([G[1][0], G[1][1], 1.5]);
  // under the grip and along the butt's bottom to the toe and into the pad
  var B = gsxC7Pts(K.bottom, S).reverse();
  B.forEach(function (p) { out.push(p); });
  return out;
}
// the stock's half width: the action's own sides at the head, a slim wrist, fuller toward the butt; the comb narrower
function gsxC7W(x, y) {
  var head = 18.15 + 0.6 * gsxSm((x + 46) / 44);
  var w = x > -46 ? head : gsxC7Lin([[-440, 21.0], [-400, 21.0], [-320, 20.0], [-230, 18.4], [-175, 17.3], [-125, 17.0], [-95, 17.2], [-60, 17.95], [-46, 18.15]], x);
  if (x < -190) { var yt = gsxC7Lin(GSX_C7.topMm, x); w -= 2.6 * (1 - gsxSm((yt - y) / 30)) * gsxSm((-190 - x) / 40); }
  return w;
}
// edge rounds: crisp where the head meets the action, a wood stock's full rounds behind it
function gsxC7R(x, y) {
  var rw = Math.min(0.6 * gsxC7W(x, y), 12.2);
  return 0.8 + (rw - 0.8) * gsxSm((-48 - x) / 48);
}
// checkering on a solid's side faces inside an outline: the sculpt pass's zone attribute (type 2, 20 lines an inch)
function gsxC7Check(list, P, ang) {
  (list || []).forEach(function (o) {
    var g = o && o.geo; if (!g || !g.attributes || !g.attributes.position || o.mat !== "furniture") return;
    var Ps = g.attributes.position, Nm = g.attributes.normal, n = Ps.count, T = new Float32Array(n * 4), any = false;
    for (var i = 0; i < n; i++) {
      var side = Math.min(1, Math.max(0, (Math.abs(Nm.getZ(i)) - 0.42) / 0.26)), w = 0;
      if (side > 0) w = Math.min(1, Math.max(0, -P.d(Ps.getX(i), Ps.getY(i)) / 1.0)) * side;
      if (w > 0) any = true;
      T[i * 4] = w; T[i * 4 + 1] = 2; T[i * 4 + 2] = ang; T[i * 4 + 3] = 1.3;
    }
    if (any) g.setAttribute("gsxTx", new pt.Float32BufferAttribute(T, 4));
  });
  return list;
}
function gsxC7GripPanel() {
  var S = gsxC7S;
  return gsxShape(GSX_C7.grip.map(function (p) {
    var q = S(p[0], p[1]); return [q[0], q[1] + (p[2] > 0 ? gsxC7Raise(q[0]) : p[2] < 0 ? gsxC7Drop(q[0]) : 0.5 * (gsxC7Raise(q[0]) + gsxC7Drop(q[0]))), 0];
  }), 0, 0.3);
}
function gsxC7Stock() {
  var K = GSX_C7, S = GSXS;
  K.topMm = gsxC7Pts(K.top, gsxC7S).map(function (p) { return [p[0], p[1]]; });
  var st = S.extrude(gsxShape(gsxC7StockPts(), 0, 0.35), gsxC7W, gsxC7R);
  var out = gsxRagSolid(gsxPart().sdf("furniture", st, 0.6, { lip: 1.25 }).out());
  return gsxC7Check(out, gsxC7GripPanel(), 1.05);
}
// the Inflex 2 pad: the butt's own section where it meets the wood (cut square there), rounding off to its back face
function gsxC7Pad() {
  var K = GSX_C7, S = GSXS, sp = gsxShape(gsxC7StockPts(), 0, 0.35), pp = gsxShape(gsxC7Pts(K.pad, gsxC7S), 0, 0.3);
  var j0 = gsxC7S(K.joint[0][0], K.joint[0][1]), j1 = gsxC7S(K.joint[1][0], K.joint[1][1]);
  // the pad's own outline joined to the butt's, 0.25 mm outside the wood where they overlap; the shape's raster (for
  // the width and round functions) is the pad's, clamped beyond it, where both are constant
  var two = { d: function (x, y) { return Math.min(pp.d(x, y), sp.d(x, y) - 0.25); }, b: [pp.b[0] - 1, pp.b[1] - 1, j0[0] + 20, pp.b[3] + 1],
    x0: pp.x0, y0: pp.y0, nx: pp.nx, ny: pp.ny, cs: pp.cs };
  var xb = -443, rf = function (x, y) { return 6 + (gsxC7R(x, y) + 0.25 - 6) * gsxSm((x - xb) / 14); };
  var body = S.extrude(two, function (x, y) { return gsxC7W(x, y) + 0.25; }, rf);
  // the joint with the wood: a plane through the photo's joint line, the pad behind it
  var nx = j1[1] - j0[1], ny = j0[0] - j1[0], L = Math.hypot(nx, ny); nx /= L; ny /= L;
  if (nx < 0) { nx = -nx; ny = -ny; }   // pointing forward: the plane keeps what lies behind the joint
  var pad = S.inter(body, S.plane(nx, ny, 0, nx * j0[0] + ny * j0[1]), 0);
  return gsxRagSolid(gsxPart().sdf("rubber", pad, 0.6, { lip: 1.2 }).out());
}
// the forearm: Browning's outline on the action's front, its walls up to the barrels' joint, the channel the barrels
// lie in, the stepped checkering panel on each side
function gsxC7Br(x) { return gsxC7Lin(GSX_C7.br, x); }
function gsxC7Forend() {
  var K = GSX_C7, S = GSXS, F = gsxC7F, gap = 0.3;
  // the rear: round the action's hinge knuckle (radius 30 about the pin) and up the cheeks' front to the top edge
  var pts = [];
  for (var a = -20; a <= 68; a += 4) { var t = a * Math.PI / 180; pts.push([58 + (30 + gap) * Math.cos(t), -21 + (30 + gap) * Math.sin(t), 0]); }
  pts.push([67.6 + gap, 13, 0.6]);
  var fr = gsxC7Pts(K.front, F); fr[0][1] = 13;
  pts.push([fr[0][0], 13, 2]);
  fr.forEach(function (p, i) { if (i > 0) pts.push(p); });
  var sh = gsxShape(pts, 0, 0.3);
  var wf = function (x, y) {
    var mid = 19.6 - 1.6 * gsxSm((x - 75) / 265), top = gsxC7Br(x) + 3.8;
    return mid + (top - mid) * gsxSm((y + 5) / 18);
  };
  var rf = function (x, y) {
    var r = 1.4 + (8.5 - 1.4) * gsxSm((5 - y) / 20);
    return gsxLerp(0.8, r, gsxSm((x - 76) / 16));
  };
  var body = S.extrude(sh, wf, rf);
  // the channel: both barrels and the space between them, 0.35 mm clear
  var prof = function (dy) { return gsxShape([[40, 0, 0]].concat(K.br.map(function (p) { return [p[0], p[1] + 0.35, 0]; }), [[400, 0, 0]]), 0, 0.3); };
  var ch = S.union(S.revolveX(prof(), 0, 0), S.revolveX(prof(), 24, 0),
    S.extrude(gsxShape([[40, 0, 0], [400, 0, 0], [400, 24, 0], [40, 24, 0]], 0, 0.3), function (x) { return gsxC7Br(x) + 0.35; }, 0));
  var fe = S.sub(body, 0.6, ch);
  var out = gsxRagSolid(gsxPart().sdf("furniture", fe, 0.55, { lip: 1.2 }).out());
  return gsxC7Check(out, gsxShape(gsxC7Pts(K.panel, F), 0, 0.3), 0);
}
// the base guard moved 8 mm back and tipped 2.5 degrees about its front, so its bow sits under the wrist and its rear
// tang follows the 725's grip (a copy: the base's geometry is shared with other builds)
function gsxC7Guard(list) {
  var M = new ut().makeTranslation(-24, -28, 0).multiply(new ut().makeRotationZ(-3.5 * Math.PI / 180)).multiply(new ut().makeTranslation(24 - 9, 28, 0));
  return (list || []).map(function (o) { return { geo: o.geo.clone().applyMatrix4(M), mat: o.mat }; });
}
// the top edge of the moved guard's rear tang along the middle (|z| < 3), for the wood to come down over it
function gsxC7TangLine(list) {
  var B = {};
  (list || []).forEach(function (o) {
    var a = o.geo.attributes.position.array;
    for (var i = 0; i < a.length; i += 3) { if (Math.abs(a[i + 2]) > 3 || a[i] > -90) continue; var b = Math.round(a[i] / 2); B[b] = Math.max(B[b] == null ? -1e9 : B[b], a[i + 1]); }
  });
  return Object.keys(B).map(Number).sort(function (p, q) { return p - q; }).map(function (b) { return [b * 2, B[b]]; });
}
function gsxC7Post(res, build) {
  if (!res || !res.parts || !gsxC7On(build)) return;
  var K = GSX_C7, P = res.parts, by = function (k) { for (var i = 0; i < P.length; i++) if (P[i] && P[i].key === k) return P[i]; return null; };
  var cache = function (k, fn) { return H("ba/c725/" + k, function () { GSX_BAR.dx = K.dx; try { return gsxPs90Try("c725-" + k, fn); } finally { GSX_BAR.dx = 0; } }); };
  var put = function (k, geo) { var p = by(k); if (p && geo && geo.length) p.geo = geo; return p; };
  put("receiver", cache("receiver", function () { return gsxBaRcv("ou"); }));
  ["top-lever", "safety"].forEach(function (k) { var p = by(k); if (p) p.at = [K.dx, 0, 0]; });
  var gd = by("trigger-guard"), gk = "";
  if (gd && gd.geo && gd.geo.length) { var src = gd.geo; gk = src.map(function (o) { return o.geo.uuid; }).join(","); gd.geo = H("ba/c725/guard/" + gk, function () { return gsxC7Guard(src); }); }
  K.tangLive = gd ? gsxC7TangLine(gd.geo) : [];
  put("stock", cache("stock/" + gk, gsxC7Stock));
  put("recoil-pad", cache("pad/" + gk, gsxC7Pad));
  if (build.picks.forend === "ff-725f-forend") put("forend", cache("forend", gsxC7Forend));
  var tg = by("trigger"); if (tg) tg.at = [-22, 0, 0];
  if (res.anchors && res.anchors.trigger) res.anchors.trigger = [res.anchors.trigger[0] - 22, res.anchors.trigger[1], res.anchors.trigger[2]];
}
