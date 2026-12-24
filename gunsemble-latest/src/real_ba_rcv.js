// Gunsemble realism, break-action (over/under) receiver (2026-12-23). Drawn after Beretta's own product photos of
// the 686 Silver Pigeon I (beretta.com, FA0195_1, _2 and _5; shape only, no markings). The original drew the action
// as a slab with a small bevel and laid three raised plates on each side (a rectangular frame, a panel and an oval);
// the real action is one rounded steel body, its edges well rounded (more so along the belly), the scroll engraving
// running over the whole flat of each side with a narrow polished border and no frame, and the sides ending in a
// concave arc that the stock head fills (the head's flat sides flush with the action, as on the 686). Same outline,
// cheeks and monobloc opening as the original, so every other part still fits; the side-by-side is real_ba_sxs.js.
var GSX_BAR = { edgeTop: 2.4, edgeBelly: 4.6, border: 1.2, cheek: 15.6, dx: 0,
  // the stock head's front: an arc from under the top strap, forward to its deepest point and back down onto the
  // belly strap (side view, mm); the corners where it meets the straps rounded
  joint: { top: [-61, 32], deep: [-45, 3], bot: [-71, -22], corner: 3, rear: -76 } };

// points of the joint arc from its top to its bottom end, through the deepest point (circle through the three)
function gsxBaJointArc(n) {
  // GSX_BAR.dx moves the action's rear (and so this arc) forward, for an action shorter behind the breech (the 725)
  var J = GSX_BAR.joint, dd = GSX_BAR.dx || 0, A = [J.top[0] + dd, J.top[1]], B = [J.deep[0] + dd, J.deep[1]], C = [J.bot[0] + dd, J.bot[1]];
  var d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  var ux = ((A[0] * A[0] + A[1] * A[1]) * (B[1] - C[1]) + (B[0] * B[0] + B[1] * B[1]) * (C[1] - A[1]) + (C[0] * C[0] + C[1] * C[1]) * (A[1] - B[1])) / d;
  var uy = ((A[0] * A[0] + A[1] * A[1]) * (C[0] - B[0]) + (B[0] * B[0] + B[1] * B[1]) * (A[0] - C[0]) + (C[0] * C[0] + C[1] * C[1]) * (B[0] - A[0])) / d;
  var R = Math.hypot(A[0] - ux, A[1] - uy), aA = Math.atan2(A[1] - uy, A[0] - ux), aB = Math.atan2(B[1] - uy, B[0] - ux), aC = Math.atan2(C[1] - uy, C[0] - ux);
  var span = function (a0, a1) { var x = a1 - a0; while (x <= -Math.PI) x += 2 * Math.PI; while (x > Math.PI) x -= 2 * Math.PI; return x; };
  var d1 = span(aA, aB), d2 = span(aB, aC), out = [];
  for (var i = 0; i <= n; i++) { var t = i / n, a = t < 0.5 ? aA + d1 * t * 2 : aB + d2 * (t - 0.5) * 2; out.push([ux + R * Math.cos(a), uy + R * Math.sin(a)]); }
  // the deepest point sits at t = 0.5 only if both halves are equal; close enough for a smooth arc through all three
  return out;
}
// the stock head's side outline: from the rear (inside the stock) along the top strap, round the arc, back under
function gsxBaHeadShape(rear) {
  var J = GSX_BAR.joint, arc = gsxBaJointArc(24).map(function (p, i, L) { return [p[0], p[1], i === 0 || i === L.length - 1 ? J.corner : 0]; });
  return GSXS.shape([GSXS.fillet([[rear, J.top[1], 0]].concat(arc, [[rear, J.bot[1], 0]]))], 0.25);
}

function gsxBaArc(cx, cy, R, a0, a1, n) {
  var out = [];
  for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a), 0]); }
  return out;
}

function gsxBaRcv(t) {
  var e = Ns[t];
  if (!e) return null;
  if (e.sxs) return gsxBaRcvSxs(e);
  var r = e.pin[0], n = e.pin[1], K = GSX_BAR, dx = K.dx || 0;
  // the belly reaches down to the trigger plate's underside (0.2 mm short), flush with the stock's bottom and the
  // plate inlet into it, as on the 686 (the original stopped 4 mm higher, the plate showing as a ledge beneath)
  var rb = e.plateBot + 0.2;
  var k0 = Math.asin(Math.max(-1, Math.min(1, (rb - n) / e.noseR))) * 180 / Math.PI;
  // the side outline: belly, the hinge end round the pin, the cheeks' front, the top and the rear (into the stock)
  var pts = [[-76 + dx, rb, 3]].concat(gsxBaArc(r, n, e.noseR, k0, 68, 14),
    [[63, 31, 8], [52, e.recTop, 6], [-62 + dx, e.recTop, 8], [-78 + dx, 31, 6], [-84 + dx, 8, 16], [-80 + dx, -16, 8]]);
  var S2 = GSXS.shape([GSXS.fillet(pts)], 0.25);
  // the sides close in a little toward the stock, as the original
  var M = -30 + dx, D0 = _d + dx, tap = function (x) { if (x >= M) return 1; var q = Math.min(1, (M - x) / (M - D0)); return 1 + (e.rearHalf / e.half - 1) * q; };
  var wf = function (x) { return e.half * tap(x); };
  var rf = function (x, y) { return K.edgeTop + (K.edgeBelly - K.edgeTop) * gsxSm((-4 - y) / 16); };
  var body = GSXS.extrude(S2, function (x, y) { return wf(x); }, rf);
  // the opening between the cheeks where the barrels' monobloc sits, down to the floor and round the hinge knuckle
  var T = Math.sqrt(e.knuckle * e.knuckle - (-17 - n) * (-17 - n));
  var kn = gsxBaArc(r, n, e.knuckle, 180 - Math.asin((-17 - n) / e.knuckle) * 180 / Math.PI, -90, 16);
  kn[0] = [r - T, -17, 0];
  var cpts = [[0, 70, 0], [0, -17, 1.2]].concat(kn, [[r, -45, 0], [120, -45, 0], [120, 70, 0]]);
  var cut = GSXS.extrude(GSXS.shape([GSXS.fillet(cpts)], 0.25), K.cheek, 0);
  // the pocket the stock head fills: the sides end in a concave arc, the top and belly straps run on behind it
  var PS = gsxBaHeadShape(-130), pocket = GSXS.extrude(PS, 40, 0);
  var solid = GSXS.sub(body, 0.7, cut, pocket);
  // engraving on the flat of each side, a polished border along every rounded edge: a plate 0.12 proud of each flat
  // (its edge reads as the border cut) whose outline is the side outline drawn in by the edge round and the border.
  // (Splitting the body's own mesh by material does not work here: the mesher lays the flats as a few large
  // triangles, so a curved zone border cannot be cut through them.)
  var loop = gsxBaContour(function (x, y) { return Math.max(S2.d(x, y) + rf(x, y) + K.border, K.border + 0.7 - PS.d(x, y)); }, S2.b, 0.5);
  var P = gsxPart().sdf("receiver", solid, 0.45, { lip: 1.0 });
  if (loop && loop.length > 20) {
    // in two pieces either side of x = -30, where the sides start closing in: a cap triangle spanning the bend
    // would sink into the body there (its inside follows a straight line, the side does not). The pieces overlap
    // by 2 mm, so the edge of one lies under the flat of the other and no seam shows.
    [gsxBaClip(loop, M - 1, 1), gsxBaClip(loop, M + 1, -1)].forEach(function (L) {
      if (!L || L.length < 3) return;
      var sh = N(L);
      [1, -1].forEach(function (sd) {
        var g = q(sh, sd * (e.half - 0.3), sd * (e.half + 0.12), 0.1, 1);
        iLe(g, tap);
        P.kit("receiverEngr", g);
      });
    });
  }
  // kept from the original: the top tang along the wrist with its screw (its front end 7 mm further back, so it
  // lies under the top lever's bend instead of standing above the strap; real_ba_ctl.js) and the raised fences at
  // the breech
  var tang = Tr(N([[-67, -7.5], [-108, -6.2], [-120, -3.6, 3], [-123, 0, 3], [-120, 3.6, 3], [-108, 6.2], [-67, 7.5]], 1), 0, 2.6, .8, 2);
  tang.applyMatrix4(coe(e));
  var screw = de(2.6, 2.2, 3.1, -114, 0, 14);
  screw.applyMatrix4(coe(e));
  if (dx) { tang.translate(dx, 0, 0); screw.translate(dx, 0, 0); }
  var fk = function (x, d) { return { x: x, top: e.recTop + d, bot: e.recTop - 9, w: e.half + d, n: 5 }; };
  P.kit("receiver", tang, Zu([fk(-15, -1.2), fk(-10, .6), fk(-3, 1.1), fk(-.7, .9), fk(0, .2)], 36)).kit("steel", screw);
  return P.out();
}

// the zero line of g(x, y) over bounds b = [x0, y0, x1, y1] on a grid of cell cs (marching squares), as the longest
// closed loop of [x, y] points, one point about every millimetre
function gsxBaContour(g, b, cs) {
  var x0 = b[0], y0 = b[1], nx = Math.ceil((b[2] - b[0]) / cs) + 1, ny = Math.ceil((b[3] - b[1]) / cs) + 1, G = new Float32Array(nx * ny);
  for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) G[j * nx + i] = g(x0 + i * cs, y0 + j * cs);
  var key = function (i, j, e) { return (j * nx + i) * 2 + e; };   // e: 0 = edge to (i+1, j), 1 = edge to (i, j+1)
  var pt = function (i, j, e) {
    var a = G[j * nx + i], c = e ? G[(j + 1) * nx + i] : G[j * nx + i + 1], t = a / (a - c);
    return e ? [x0 + i * cs, y0 + (j + t) * cs] : [x0 + (i + t) * cs, y0 + j * cs];
  };
  var adj = new Map(), add = function (a, c) { (adj.get(a) || adj.set(a, []).get(a)).push(c); };
  for (var j2 = 0; j2 < ny - 1; j2++) for (var i2 = 0; i2 < nx - 1; i2++) {
    var v0 = G[j2 * nx + i2] < 0, v1 = G[j2 * nx + i2 + 1] < 0, v2 = G[(j2 + 1) * nx + i2 + 1] < 0, v3 = G[(j2 + 1) * nx + i2] < 0;
    // cell edges: bottom (i,j,0), right (i+1,j,1), top (i,j+1,0), left (i,j,1); crossing where the corners differ
    var E = [];
    if (v0 !== v1) E.push(key(i2, j2, 0));
    if (v1 !== v2) E.push(key(i2 + 1, j2, 1));
    if (v2 !== v3) E.push(key(i2, j2 + 1, 0));
    if (v3 !== v0) E.push(key(i2, j2, 1));
    // each cell joins its two crossings (a saddle, four crossings, is taken as two separate joins)
    for (var ei = 0; ei + 1 < E.length; ei += 2) { add(E[ei], E[ei + 1]); add(E[ei + 1], E[ei]); }
  }
  // chain the crossings into loops: walk from each unused crossing to an unused neighbour
  var used = new Set(), best = null;
  adj.forEach(function (_, s0) {
    if (used.has(s0)) return;
    var L = [], cur = s0, prev = -1;
    while (cur !== undefined && !used.has(cur)) {
      used.add(cur); L.push(cur);
      var nb = adj.get(cur) || [], nn;
      for (var q2 = 0; q2 < nb.length; q2++) if (nb[q2] !== prev && !used.has(nb[q2])) { nn = nb[q2]; break; }
      prev = cur; cur = nn;
    }
    if (!best || L.length > best.length) best = L;
  });
  if (!best) return null;
  var out = [];
  for (var k = 0; k < best.length; k += 2) {
    var kk = best[k], e = kk % 2, c2 = (kk - e) / 2, i3 = c2 % nx, j3 = (c2 - i3) / nx;
    out.push(pt(i3, j3, e));
  }
  return out;
}

// the part of polygon L on one side of the line x = x0 (side 1: x >= x0, -1: x <= x0), Sutherland-Hodgman
function gsxBaClip(L, x0, side) {
  var out = [], n = L.length, ins = function (p) { return side > 0 ? p[0] >= x0 : p[0] <= x0; };
  for (var i = 0; i < n; i++) {
    var a = L[i], b = L[(i + 1) % n], ia = ins(a), ib = ins(b);
    if (ia) out.push(a);
    if (ia !== ib) { var t = (x0 - a[0]) / (b[0] - a[0]); out.push([x0, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

// the stock head's front (hookpost on the break-action stock): the wood filling the action's concave arc, its
// sides flush with the action and following the stock's taper behind it (the stock's own front is the flat at x -74)
function gsxBaHead(res, t, e, r) {
  var ns = Ns[t];
  if (!ns || !Array.isArray(res)) return null;
  if (ns.sxs) return null;   // the side-by-side's head is part of the stock's loft (real_ba_sxs.js gsxBaStockSec)
  var M = -30, tap = function (x) { if (x >= M) return 1; var q2 = Math.min(1, (M - x) / (M - _d)); return 1 + (ns.rearHalf / ns.half - 1) * q2; };
  var sw0 = ns.rearHalf - 0.25;
  var w = function (x) { var st = x >= _d ? 1e9 : sw0 - 2.4 * Math.min(1, (_d - x) / 24); return Math.min(ns.half * tap(x) - 0.3, st); };
  var head = GSXS.extrude(gsxBaHeadShape(GSX_BAR.joint.rear), function (x) { return w(x); }, 1.0);
  var out = gsxPart().sdf(r, head, 0.5, { lip: 1.0 }).out();
  if (!out.length) return null;
  // joined to the stock's own wood once the stock is sculpted (real_sculpt.js gsxScPost), so both are cut from one
  // blank and the grain runs on into the head. (Merged before, the stock's slices would overlap the head's and the
  // even-odd fill would open a slot between them.)
  out.forEach(function (o) { o.geo.userData.gsxJoin = 1; });
  return res.concat(out);
}
