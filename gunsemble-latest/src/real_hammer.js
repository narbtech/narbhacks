// Gunsemble realism pass, hammer-fired pistol (2026-12-07): the trigger guard was a round 6 mm tube, which read as
// bent wire. Service DA/SA pistols (P226 / CZ 75 / 92 pattern) have a flat band guard, about 6 mm deep and 10 mm
// wide, that flows into the dust cover with a fillet. Same centreline as before, so the trigger, the checkered
// front of the competition frame and the explode all stay where they were.
function gsxHammerGuard(steel) {
  var e = fn.GUARD_FRONT;
  var r = steel ? [[e - 2.6, -28], [e - 1, -40], [e + .2, -52], [e + .4, -59], [e - 1.6, -62.6], [e - 8, -63.6], [92, -63.8], [72, -63.6], [58, -63], [49.5, -62.4]]
    : [[e - 2.6, -28], [e - 1.8, -38], [e - 2, -48], [e - 4.4, -56.4], [e - 10.5, -61.6], [96, -63], [80, -63.2], [66, -63], [56, -62.6], [49.5, -62.2]];
  var cur = new pt.CatmullRomCurve3(r.map(function (p) { return new pt.Vector3(p[0], p[1], 0); }), false, "centripetal");
  var pts = [];
  for (var k = 0; k <= 64; k++) { var p = cur.getPoint(k / 64); pts.push([p.x, p.y]); }
  var ext = function (a, b, d) { var dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1; return [a[0] + dx / L * d, a[1] + dy / L * d]; };
  pts.unshift(ext(pts[0], pts[1], 3.5));
  pts.push(ext(pts[pts.length - 1], pts[pts.length - 2], 3));
  var guard = gsxStrapShape(pts, steel ? 3.1 : 2.9, steel ? 5.4 : 5.1, 2.1, 0.2);
  // fillet into the underside of the dust cover: blend with a block kept just inside the frame's surface
  var seat = GSXS.box(e - 16, e + 6, -29.2, -21, -7.4, 7.4, 1);
  var s = GSXS.blend(4.5, guard, seat);
  // keep the block itself out of the mesh: clip to below the frame's underside
  s = GSXS.inter(s, GSXS.plane(0, 1, 0, -28.6), 0);
  return gsxGeo(s, 0.42);
}
