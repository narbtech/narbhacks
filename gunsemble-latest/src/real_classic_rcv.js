// ---------- classic (M1A / M14 pattern): the receiver as one machined forging (2026-12-23) ----------
// Shape only, no markings, after Springfield Armory's own photos of the M1A Standard Issue (right side, MA9106; right
// front from above, MA9102_11). The base built the receiver from five bevelled extrusions (channel, bridge, heel,
// ring, op-rod rail) that met in hard seams, so it read as boxes pushed together. Same outline, size and places
// (ft.*), drawn as one solid the way the forging is: the parts meet in small fillets, every outside edge is broken
// to about 0.6 mm, the heel's back is the flat slope of the real receiver instead of a big round, the ring has
// chamfered ends and stands proud of the walls, the op-rod rail and the boss on the left grow out of the side.
var GSX_CLR = { edge: 0.6, fil: 1.1, heelTop: [-229.5, 1.6], heelFoot: [-236, -5, 2.2] };

// a 2D section in (z, y) pushed along x from x0 to x1, the edges at the two ends rounded by r
function gsxClPrismX(S, x0, x1, r) {
  var mid = (x0 + x1) / 2, hh = Math.abs(x1 - x0) / 2;
  return { f: function (x, y, z) {
      var qx = S.d(z, y) + r, qy = Math.abs(x - mid) - hh + r, ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
      return Math.min(Math.max(qx, qy), 0) + Math.sqrt(ox * ox + oy * oy) - r;
    }, b: [Math.min(x0, x1), S.b[1], S.b[0], Math.max(x0, x1), S.b[3], S.b[2]] };
}

function gsxClRcv() {
  var S = GSXS, C = GSX_CLR, H = ft.REC_HALF, B = ft.REC_BOTTOM, E = C.edge;
  // channel from the bridge to the ring: right wall to y 5.25, left wall to y 10, the bolt's raceway r 10.5 between
  var ch = [[-H, B, 2], [H, B, 2], [H, 5.25, E]];
  for (var k = 0; k <= 18; k++) {
    var a = (30 - 240 * k / 18) * Math.PI / 180;
    ch.push([10.5 * Math.cos(a), 10.5 * Math.sin(a), k === 0 || k === 18 ? E : 0]);
  }
  ch.push([-9.09, 10, E], [-H, 10, 1.2]);
  var chan = gsxClPrismX(gsxShape(ch, 0, 0.25), ft.BRIDGE_X1 - 1, -1, E);
  // bridge: flat sides, the low arched top, the bolt's hole through it
  var bo = [[-H, B, 2], [H, B, 2], [H, 9, 0]], hole = [];
  for (var j = 1; j < 24; j++) { var t = j / 24 * Math.PI; bo.push([H * Math.cos(t), 9 + 7.5 * Math.sin(t), 0]); }
  bo.push([-H, 9, 0]);
  for (var m = 0; m < 40; m++) { var u = m / 40 * 2 * Math.PI; hole.push([10.5 * Math.cos(u), 10.5 * Math.sin(u)]); }
  var bridge = gsxClPrismX(S.shape([S.fillet(bo), hole], 0.25), ft.BRIDGE_X0, ft.BRIDGE_X1, E);
  // heel: flat top for the rear sight, the back a flat slope from the top down to the stock's line
  var heel = S.extrude(gsxShape([[ft.RX0, B, 2], [ft.BRIDGE_X0 + 0.6, B, 0], [ft.BRIDGE_X0 + 0.6, ft.HEEL_TOP, 0],
    [C.heelTop[0], ft.HEEL_TOP, C.heelTop[1]], [C.heelFoot[0], C.heelFoot[1], C.heelFoot[2]]], 0, 0.25), H, E);
  // ring with chamfered ends, and the flat under it that sits in the stock
  var ring = S.revolveX(gsxShape([[ft.RING_X0, 13.4, 0], [ft.RING_X0, ft.RING_R - 0.8, 0.4], [ft.RING_X0 + 0.8, ft.RING_R, 0.4],
    [-0.8, ft.RING_R, 0.4], [0, ft.RING_R - 0.8, 0.4], [0, 13.4, 0]], 0, 0.2), 0, 0);
  var ringBot = S.box(ft.RING_X0, 0, B, -8, -H, H, 1.2);
  // the op rod's rail on the right side, back along the bridge as the rod is (the fillet where it meets the wall
  // stands in for the base's thin lip)
  var rail = S.box(ft.BRIDGE_X0 + 2, -16, -6.5, -3, H - 0.5, 20.5, E);
  // boss on the left side of the heel and the lug under its back
  var boss = S.cyl("z", -H - 2.6, -H + 0.5, BW, 4, 5, 0.6);
  var leg = S.box(-232, -214, B - 6, B + 1, -8, 8, 1.0);
  var solid = S.blend(C.fil, chan, bridge, heel, ring, ringBot, rail, boss, leg);
  return gsxPart().sdf("metal", solid, 0.4, { lip: 1.0 }).kit("steel", [Q(2.6, -H - 3.1, -H - 2.4, BW, 4, 20)]).out();
}
// the bolt: the base drew it in polished bright steel, which in the studio read as a white tube; Springfield's photos
// show a satin steel bolt, lighter than the parkerized receiver but grey, with soft highlights
function gsxClBolt(o) {
  if (!Array.isArray(o)) return null;
  return o.map(function (it) { return { geo: it.geo, mat: it.mat === "steelBright" ? "gsxSatin" : it.mat }; });
}
// the stock's inletting for the receiver started 0.3 mm behind the receiver's back at its full width and depth (base
// o2t), so the loft jumped from the full wrist section to the channel section in 0.6 mm and the sculpted stock
// (real_sculpt.js) tore there: a spike and a ragged crease in the wood just behind the heel. The channel now opens
// over the first 14 mm (width and depth from nothing to the base's), all of it inside the heel, so the wood's outside
// and the sculpted outline run on without a step.
var GSX_CLI = { ramp: 14 };
function gsxClInlet(t, e, r) {
  if (t < ft.RX0 - 0.3 || t > e + 1 || t >= ft.RX0 + GSX_CLI.ramp) return null;
  var s = gsxSm((t - ft.RX0) / GSX_CLI.ramp), fl = ft.REC_BOTTOM - 1.5;
  if (s <= 0.001) return { cw: 0, floor: 1e9, p: 2 };
  return { cw: 15.6 * s, floor: r - (r - fl) * s, p: 7 };
}
